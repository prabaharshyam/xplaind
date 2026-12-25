// VID-1: narrate an explainer script with OpenAI's text-to-speech (voice "Marin", gpt-4o-mini-tts, owner's pick on
// 9 Dec 2026), one WAV per part; hear back when each word was spoken (whisper-1) so captions and stage cues land on
// their words; and write the timing file the video reads.
//   npm run video:voice -- what-is-ai [embeddings ...]
// Needs OPENAI_API_KEY (in cloud sessions the network proxy adds the real key; any placeholder value works there).
// Output (not in git): video/public/audio/<id>/<n>.wav and video/public/explainers/<id>.json.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadContent } from "../src/lib/content/load";
import { alignWords, cueIndexes, endWasSpoken, type Heard, scriptWords } from "../src/lib/video/align";
import { makeSounds } from "./video-sound";

const ROOT = path.resolve(__dirname, "..");
const VOICE = "marin";
/**
 * VOICE_ENGINE=kokoro: the free narrator (scripts/video-voice-free.py: Kokoro-82M, Apache-2.0, and faster-whisper, MIT),
 * for when the OpenAI credit has run out (owner, 24 Dec 2026). FREE_VOICE_PYTHON is the Python that has it installed.
 * Every lesson voiced this way is listed in docs/plans/explainer-videos/progress.md, so its voice can be swapped later.
 */
const FREE = process.env.VOICE_ENGINE === "kokoro";
const FREE_PY = process.env.FREE_VOICE_PYTHON ?? "python3";
const free = (...args: string[]) =>
  execFileSync(FREE_PY, [path.join(__dirname, "video-voice-free.py"), ...args], { maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).toString();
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

async function speak(text: string, direction?: string): Promise<Buffer> {
  if (FREE) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "voice-"));
    fs.writeFileSync(path.join(dir, "say.txt"), text);
    free("speak", path.join(dir, "say.wav"), path.join(dir, "say.txt"));
    return fs.readFileSync(path.join(dir, "say.wav"));
  }
  for (let attempt = 1; ; attempt++) {
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY ?? ""}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, voice: VOICE, input: text, instructions: direction ? `${INSTRUCTIONS} For this part: ${direction}` : INSTRUCTIONS, response_format: "wav" }),
    });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
    if (attempt >= 4 || (res.status < 500 && res.status !== 429)) throw new Error(`text-to-speech failed: ${res.status} ${await res.text()}`);
    await new Promise((r) => setTimeout(r, attempt * 4000));
  }
}

/** When each word was spoken, from OpenAI's speech-to-text (whisper-1 word timestamps). */
async function hear(file: string): Promise<Heard[]> {
  if (FREE) return JSON.parse(free("hear", file)) as Heard[];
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
  // AQ-8: the display face is the site's heading font (BR-14), self-hosted in src/fonts.
  fs.copyFileSync(path.join(ROOT, "src/fonts/cabinet-grotesk-800.woff2"), path.join(dir, "cabinet-grotesk-800.woff2"));
  fs.copyFileSync(path.join(nm, "@fontsource-variable/onest/files/onest-latin-wght-normal.woff2"), path.join(dir, "onest.woff2"));
  fs.copyFileSync(path.join(nm, "geist/dist/fonts/geist-mono/GeistMono-Regular.woff2"), path.join(dir, "geist-mono.woff2"));
  fs.copyFileSync(path.join(ROOT, "public/brand/xplaind-wordmark.png"), path.join(dir, "..", "wordmark.png"));
}

/**
 * The YouTube end card's spoken call to action, the same for every video (platform videos end without it). Claims
 * only what is true on the site today: 10 role roadmaps, over 200 lessons, labs, mock interviews. No prices (RM-6).
 */
const CTA =
  "If this helped, there's a lot more where it came from. Xplaind is a free, step by step path into AI: roadmaps for ten AI roles, over two hundred short lessons like this one with hands-on labs, and realistic mock interviews when you're ready for the job. Start free at xplaind dot in.";

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Narrate one text into file (re-using it while the text is unchanged) and return its length and word times. */
async function voiced(text: string, file: string, direction?: string, shared = false) {
  const stamp = `${file}.txt`;
  // The free voice gets its own stamp, so switching engines re-voices the whole lesson in one voice.
  const key = (FREE && !shared ? "# voice: kokoro af_heart\n" : "") + (direction ? `${text}\n# ${direction}` : text);
  if (!(fs.existsSync(file) && fs.existsSync(stamp) && fs.readFileSync(stamp, "utf8") === key)) {
    fs.writeFileSync(file, await speak(text, direction));
    fs.writeFileSync(stamp, key);
  }
  const heardFile = `${file}.words.json`;
  if (!fs.existsSync(heardFile) || fs.statSync(heardFile).mtimeMs < fs.statSync(file).mtimeMs) fs.writeFileSync(heardFile, JSON.stringify(await hear(file)));
  // The voice model sometimes stops before a short closing sentence: hear it back and re-record until the end is said.
  for (let attempt = 1; !endWasSpoken(text, JSON.parse(fs.readFileSync(heardFile, "utf8"))); attempt++) {
    if (attempt > 4) throw new Error(`${path.basename(file)}: the narration keeps skipping its ending; reword the last sentence`);
    console.log(`${path.basename(file)}: ending not spoken, re-recording (try ${attempt})`);
    fs.writeFileSync(file, await speak(text, `${direction ?? ""} Read every word through to the very last sentence; do not stop early.`.trim()));
    fs.writeFileSync(heardFile, JSON.stringify(await hear(file)));
  }
  const seconds = wavSeconds(fs.readFileSync(file));
  const times = alignWords(text, JSON.parse(fs.readFileSync(heardFile, "utf8")), seconds);
  return { seconds: r2(seconds), times, words: scriptWords(text).map((w, k) => ({ w, t: r2(times[k]) })) };
}

async function main() {
  copyFonts();
  makeSounds();
  const ids = process.argv.slice(2);
  if (!ids.length) throw new Error("name at least one explainer, e.g. npm run video:voice -- what-is-ai");
  const { bundle } = loadContent(path.join(ROOT, "content"));
  fs.mkdirSync(path.join(ROOT, "video/public/audio"), { recursive: true });
  // The shared end-card clip stays in the usual narrator's voice, whichever engine voices the lessons.
  const ctaClip = await voiced(CTA, path.join(ROOT, "video/public/audio/cta.wav"), undefined, true);
  const cta = { audio: "audio/cta.wav", seconds: ctaClip.seconds, words: ctaClip.words };
  for (const id of ids) {
    const entry = bundle.explainers.find((e) => e.data.id === id);
    if (!entry) throw new Error(`no content/explainers/${id}.yaml`);
    const e = entry.data;
    const lesson = bundle.stops.find((s) => s.data.id === id)?.data;
    const audioDir = path.join(ROOT, "video/public/audio", id);
    fs.mkdirSync(audioDir, { recursive: true });
    // Each lottie the script uses must be listed (and fetched by scripts/video-lottie.py); its data goes in the timeline.
    const sources = JSON.parse(fs.readFileSync(path.join(ROOT, "video/lottie-sources.json"), "utf8"));
    const lotties: Record<string, unknown> = {};
    for (const op of e.scenes.flatMap((sc) => sc.beats.flatMap((b) => b.do)))
      if ("show" in op && op.show.type === "lottie") {
        const name = op.show.name;
        if (!sources[name]) throw new Error(`${id}: lottie "${name}" is not in video/lottie-sources.json`);
        const file = path.join(ROOT, "video/public/lottie", `${name}.json`);
        if (!fs.existsSync(file)) throw new Error(`${id}: run python3 scripts/video-lottie.py first (missing ${name})`);
        lotties[name] = JSON.parse(fs.readFileSync(file, "utf8"));
      }
    const scenes = [];
    for (const [i, scene] of e.scenes.entries()) {
      const { seconds, times, words } = await voiced(scene.say, path.join(audioDir, `${i + 1}.wav`), scene.voice);
      const cues = cueIndexes(scene.say, scene.beats.map((x) => x.at));
      const beats = scene.beats.map((b, k) => ({ ...b, t: r2(times[cues[k]] ?? 0) }));
      scenes.push({ ...scene, beats, words, audio: `audio/${id}/${i + 1}.wav`, seconds });
      console.log(`${id} part ${i + 1}: ${seconds.toFixed(1)} s`);
    }
    const out = { id, title: e.title, lesson: lesson?.title ?? id, level: lesson?.tier === "expert" ? "expert" : (lesson?.level ?? ""), scenes, cta, lotties };
    fs.mkdirSync(path.join(ROOT, "video/public/explainers"), { recursive: true });
    fs.writeFileSync(path.join(ROOT, "video/public/explainers", `${id}.json`), JSON.stringify(out, null, 1));
    console.log(`${id}: ${scenes.reduce((n, s) => n + s.seconds, 0).toFixed(1)} s in total`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
