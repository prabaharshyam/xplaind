// VID-1: put finished platform-cut explainer videos on our own video store (Vercel Blob, public, region bom1) and
// point each lesson at its video, so the lesson page plays it in our own player.
//   BLOB_READ_WRITE_TOKEN=… npx tsx scripts/video-upload.ts what-is-ai [embeddings ...]   (no ids: every finished one)
// Uploads the page-sized copy (python3 scripts/video-delivery.py makes it: H.264, about 20 MB) and a poster still,
// under names that change with the content, so a re-render never shows a stale cached copy. Then writes the `video`
// block (url, poster, seconds) into content/explainers/<id>.yaml.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(__dirname, "..");
const DELIVERY = path.join(ROOT, "video/out/delivery/videos");

async function put(pathname: string, body: Buffer, contentType: string): Promise<string> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://blob.vercel-storage.com/${pathname}`, {
      method: "PUT",
      headers: {
        authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN ?? ""}`,
        "x-api-version": "7",
        "x-content-type": contentType,
        "x-add-random-suffix": "0",
        "x-allow-overwrite": "1",
        "x-cache-control-max-age": "31536000",
      },
      body: new Uint8Array(body),
    });
    if (res.ok) return ((await res.json()) as { url: string }).url;
    if (attempt >= 3 || (res.status < 500 && res.status !== 429)) throw new Error(`upload ${pathname} failed: ${res.status} ${await res.text()}`);
    await new Promise((r) => setTimeout(r, attempt * 3000));
  }
}

/** Replace (or add, after reviewed_on) the `video:` block of an explainer YAML, keeping the rest of the file as written. */
function setVideo(id: string, url: string, poster: string, seconds: number) {
  const file = path.join(ROOT, "content/explainers", `${id}.yaml`);
  let text = fs.readFileSync(file, "utf8").replace(/^video:\n(?: {2}.*\n)+/m, "");
  const block = `video:\n  url: "${url}"\n  poster: "${poster}"\n  seconds: ${seconds}\n`;
  text = text.replace(/^(reviewed_on: .*\n)/m, `$1${block}`);
  fs.writeFileSync(file, text);
}

async function main() {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(DELIVERY).filter((f) => f.endsWith(".mp4")).map((f) => f.slice(0, -4));
  for (const id of ids) {
    const mp4 = path.join(DELIVERY, `${id}.mp4`);
    if (!fs.existsSync(mp4)) throw new Error(`${id}: no ${mp4}; run python3 scripts/video-delivery.py first`);
    const video = fs.readFileSync(mp4);
    const hash = createHash("sha256").update(video).digest("hex").slice(0, 10);
    // The poster: the title card, two and a half seconds in.
    const jpg = path.join(DELIVERY, `${id}.jpg`);
    execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-ss", "2.5", "-i", mp4, "-frames:v", "1", "-vf", "scale=1280:-2", "-q:v", "3", jpg]);
    const seconds = Math.round(Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp4]).toString()));
    const url = await put(`explainers/${id}-${hash}.mp4`, video, "video/mp4");
    const poster = await put(`explainers/${id}-${hash}.jpg`, fs.readFileSync(jpg), "image/jpeg");
    setVideo(id, url, poster, seconds);
    console.log(`${id}: ${url}`);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
