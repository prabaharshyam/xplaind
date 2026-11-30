// npm run test:accent -- <folder>
// VS-4: the accent test for speech-to-text. Put recordings of people from different regions reading a
// known answer in one folder: name.webm (or .mp3, .wav, .m4a, .ogg) next to name.txt holding exactly what
// they read. Each recording goes to Sarvam speech-to-text, the same model the AI interviewer uses, and this
// prints the word error rate per file and overall. Needs SARVAM_API_KEY. Recordings need the speaker's
// consent; nothing is kept. Not part of `npm run check`: it costs money.
import fs from "node:fs";
import path from "node:path";
import { audioType, transcribe } from "@/lib/ai/stt";
import { ttsSettings } from "@/lib/ai/tts";
import { wer } from "@/lib/interview/wer";

const dir = process.argv[2];
const settings = ttsSettings();
if (!dir || !settings) {
  console.error("Usage: SARVAM_API_KEY=... npm run test:accent -- <folder of recordings and .txt files>");
  process.exit(2);
}
const TYPES: Record<string, string> = { ".webm": "audio/webm", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/x-m4a", ".ogg": "audio/ogg" };
const files = fs.readdirSync(dir).filter((f) => TYPES[path.extname(f)]);
let total = 0;
let words = 0;
for (const f of files) {
  const base = path.join(dir, path.basename(f, path.extname(f)));
  if (!fs.existsSync(`${base}.txt`)) {
    console.log(`${f}: skipped, no ${path.basename(base)}.txt`);
    continue;
  }
  const reference = fs.readFileSync(`${base}.txt`, "utf8");
  const type = audioType(TYPES[path.extname(f)]) ?? TYPES[path.extname(f)];
  const heard = await transcribe(new Blob([fs.readFileSync(path.join(dir, f))], { type }), type, [], settings);
  const n = reference.split(/\s+/).filter(Boolean).length;
  const e = heard === null ? 1 : wer(reference, heard);
  total += e * n;
  words += n;
  console.log(`${f}: ${(e * 100).toFixed(1)}% word error rate${heard === null ? " (Sarvam could not read it)" : ""}`);
  if (heard) console.log(`  heard: ${heard}`);
}
if (words) console.log(`\nOverall: ${((total / words) * 100).toFixed(1)}% across ${files.length} recordings. Record the result in docs/review/interview-quality-check.md.`);
