// VID-1: the text to paste into YouTube for each explainer: title, description with chapter times, and tags.
//   npm run video:youtube -- what-is-ai [embeddings ...]   (after npm run video:voice for the same ids)
// Writes video/out/<id>.youtube.txt (not in git).
import fs from "node:fs";
import path from "node:path";
import { loadContent } from "../src/lib/content/load";

const ROOT = path.resolve(__dirname, "..");
/** Must match video/src/data.ts: the intro card, and the pause after each scene. */
const INTRO = 2.6;
const GAP = 0.45;
const STOP = new Set(["same", "more", "that", "this", "with", "from", "your", "what", "when", "does", "really", "explained", "explain", "every", "costs", "question", "all", "different"]);
const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

const { bundle } = loadContent(path.join(ROOT, "content"));
for (const id of process.argv.slice(2)) {
  const e = bundle.explainers.find((x) => x.data.id === id)?.data;
  const timing = JSON.parse(fs.readFileSync(path.join(ROOT, "video/public/explainers", `${id}.json`), "utf8")) as { scenes: { seconds: number; chapter?: string }[] };
  if (!e) throw new Error(`no content/explainers/${id}.yaml`);
  // YouTube needs the first chapter at 0:00 and chapters at least 10 seconds apart.
  let at = INTRO;
  const chapters: string[] = [];
  let last = -Infinity;
  for (const s of timing.scenes) {
    const start = chapters.length ? at : 0;
    if (s.chapter && start - last >= 10) {
      chapters.push(`${time(start)} ${s.chapter}`);
      last = start;
    }
    at += s.seconds + GAP;
  }
  const text = [
    `TITLE\n${e.title}`,
    `DESCRIPTION\n${e.summary}\n\nRead the full lesson free, with diagrams and a quick check: https://xplaind.app/stop/${id}\n\nChapters\n${chapters.join("\n")}\n\nXplaind: learn AI step by step, from any job, free. https://xplaind.app\nNarration is an AI voice.`,
    `TAGS\n${["AI", "artificial intelligence", "learn AI", "AI for beginners", "Xplaind", ...e.title.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !STOP.has(w))].slice(0, 15).join(", ")}`,
  ].join("\n\n");
  fs.mkdirSync(path.join(ROOT, "video/out"), { recursive: true });
  fs.writeFileSync(path.join(ROOT, "video/out", `${id}.youtube.txt`), text + "\n");
  console.log(`video/out/${id}.youtube.txt`);
}
