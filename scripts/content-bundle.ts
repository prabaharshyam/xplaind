// PAY-23: the checked content as one JSON file, written before `next build` and shipped with the server code. A new
// server instance reads it in a fraction of a second; parsing and checking about 3,500 files took 8 to 10 seconds, which
// a learner opening a Pro lesson would have waited for. `next build` itself still reads and validates content/.
import fs from "node:fs";
import path from "node:path";
import { getContent } from "../src/lib/content/index";
import { CONTENT_BUNDLE, TRANSLATIONS_BUNDLE } from "../src/lib/content/bundle-file";

const { translations, ...rest } = getContent();
for (const [name, data] of [[CONTENT_BUNDLE, rest], [TRANSLATIONS_BUNDLE, translations]] as const) {
  const file = path.join(process.cwd(), name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data));
  console.log(`${name}: ${(fs.statSync(file).size / 1e6).toFixed(1)} MB`);
}
