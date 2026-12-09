// VID-1: narrate an explainer script with OpenAI's text-to-speech (voice "Marin", gpt-4o-mini-tts, owner's pick on
// 9 Dec 2026), one WAV per part; hear back when each word was spoken (whisper-1) so captions and stage cues land on
// their words; and write the timing file the video reads.
//   npm run video:voice -- what-is-ai [embeddings ...]
// Needs OPENAI_API_KEY (in cloud sessions the network proxy adds the real key; any placeholder value works there).
// Output (not in git): video/public/audio/<id>/<n>.wav and video/public/explainers/<id>.json.
import fs from "node:fs";
import path from "node:path";
import { loadContent } from "../src/lib/content/load";
import { alignWords, cueIndexes, type Heard, scriptWords } from "../src/lib/video/align";

const ROOT = path.resolve(__dirname, "..");
const VOICE = "marin";
const MODEL = "gpt-4o-mini-tts";
/** How the narrator should sound: a person teaching, not an announcer. */
const INSTRUCTIONS =
  "You are the narrator of a short educational video about AI. Speak like a warm, curious teacher explaining something fascinating to one smart friend: natural and conversational, unhurried, with real emphasis on the surprising ideas and short natural pauses between sentences. Sound like a real person, never like an announcer or a robot.";

/** Seconds of audio in a 16-bit PCM WAV, from its header. */
export function wavSeconds(buf: Buffer): number {
  const rate = buf.readUInt32LE(24);
  const channels = buf.readUInt16LE(22);
  const bits = buf.readUInt16LE(34);
  let off = 12;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "data") return Math.min(size, buf.length - off - 8) / (rate * channels * (bits / 8));
    off += 8 + size;
  }
  throw new Error("no data chunk in WAV");
}

async function speak(text: string): Promise<Buffer> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, voice: VOICE, input: text, instructions: INSTRUCTIONS, response_format: "wav" }),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (attempt >= 4 || (res.status < 500 && res.status !== 429)) throw new Error(`text-to-speech failed: ${res.status} ${await res.text()}`);
    await new Promise((r) => setTimeout(r, attempt * 4000));
  }
}

/** When each word was spoken, from OpenAI's speech-to-text (whisper-1 word timestamps). */
async function hear(file: string): Promise<Heard[]> {
  for (let attempt = 1; ; attempt++) {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(fs.readFileSync(file))], { type: "audio/wav" }), path.basename(file));
    form.append("model", "whisper-1");
    form.append("response_format", "verbose_json");
    form.append("timestamp_granularities[]", "word");
    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}` },
      body: form,
    });
    if (res.ok) return ((await res.json()) as { words: Heard[] }).words;
    if (attempt >= 4 || (res.status < 500 && res.status !== 429)) throw new Error(`speech-to-text failed: ${res.status} ${await res.text()}`);
    await new Promise((r) => setTimeout(r, attempt * 4000));
  }
}

/** The brand fonts and wordmark, copied from the site so the video uses the same type and logo. */
function copyFonts() {
  const dir = path.join(ROOT, "video/public/fonts");
  fs.mkdirSync(dir, { recursive: true });
  const nm = path.join(ROOT, "node_modules");
  fs.copyFileSync(path.join(nm, "@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2"), path.join(dir, "unbounded.woff2"));
  fs.copyFileSync(path.join(nm, "@fontsource-variable/onest/files/onest-latin-wght-normal.woff2"), path.join(dir, "onest.woff2"));
  fs.copyFileSync(path.join(nm, "geist/dist/fonts/geist-mono/GeistMono-Regular.woff2"), path.join(dir, "geist-mono.woff2"));
  fs.copyFileSync(path.join(ROOT, "public/brand/xplaind-wordmark.png"), path.join(dir, "..", "wordmark.png"));
}

async function main() {
  copyFonts();
  const ids = process.argv.slice(2);
  if (!ids.length) throw new Error("name at least one explainer, e.g. npm run video:voice -- what-is-ai");
  const { bundle } = loadContent(path.join(ROOT, "content"));
  for (const id of ids) {
    const entry = bundle.explainers.find((e) => e.data.id === id);
    if (!entry) throw new Error(`no content/explainers/${id}.yaml`);
    const e = entry.data;
    const lesson = bundle.stops.find((s) => s.data.id === id)?.data;
    const audioDir = path.join(ROOT, "video/public/audio", id);
    fs.mkdirSync(audioDir, { recursive: true });
    const scenes = [];
    for (const [i, scene] of e.scenes.entries()) {
      const file = path.join(audioDir, `${i + 1}.wav`);
      // Re-use a clip when its text has not changed since it was made.
      const stamp = `${file}.txt`;
      if (!(fs.existsSync(file) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === scene.say)) {
        fs.writeFileSync(file, await speak(scene.say));
        fs.writeFileSync(stamp, scene.say);
      }
      const heardFile = `${file}.words.json`;
      if (!fs.existsSync(heardFile) || fs.statSync(heardFile).mtimeMs < fs.statSync(file).mtimeMs) fs.writeFileSync(heardFile, JSON.stringify(await hear(file)));
      const seconds = wavSeconds(fs.readFileSync(file));
      const times = alignWords(scene.say, JSON.parse(fs.readFileSync(heardFile, "utf8")), seconds);
      const r = (n: number) => Math.round(n * 100) / 100;
      const words = scriptWords(scene.say).map((w, k) => ({ w, t: r(times[k]) }));
      const beats = scene.beats.map((b, k) => ({ ...b, t: r(times[cueIndexes(scene.say, scene.beats.map((x) => x.at))[k]] ?? 0) }));
      scenes.push({ ...scene, beats, words, audio: `audio/${id}/${i + 1}.wav`, seconds: r(seconds) });
      console.log(`${id} scene ${i + 1}: ${seconds.toFixed(1)} s`);
    }
    const out = { id, title: e.title, lesson: lesson?.title ?? id, level: lesson?.level ?? "", scenes };
    fs.mkdirSync(path.join(ROOT, "video/public/explainers"), { recursive: true });
    fs.writeFileSync(path.join(ROOT, "video/public/explainers", `${id}.json`), JSON.stringify(out, null, 1));
    console.log(`${id}: ${scenes.reduce((n, s) => n + s.seconds, 0).toFixed(1)} s in total`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
