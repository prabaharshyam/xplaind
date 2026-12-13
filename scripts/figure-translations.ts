// FG-2, FG-3: until FG-4 translates them, a translation shows its English lesson's figures in English (owner, 12 Dec).
// For every English lesson whose figures differ from a translation's, this copies the English ```figure blocks into
// the translation: each goes at the end of the same section (before the translation's next "## " heading), because
// translated sections hold the same headings in the same order but different paragraphs.
// Skips a translation whose figures were already translated (they differ from the English but match in number) only
// when run with --keep-translated; by default it makes the translation's figures equal to the English ones.
//   npx tsx scripts/figure-translations.ts [--dry]
import { globSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { LESSON_LANGS } from "../src/lib/content/schema";

const FIG = /^```figure[^\S\n]*\n[\s\S]*?^```\n?/gm;
const dry = process.argv.includes("--dry");
const keep = process.argv.includes("--keep-translated");
const split = (t: string) => {
  const m = t.match(/^---\n[\s\S]*?\n---\n/);
  return m ? [m[0], t.slice(m[0].length)] : ["", t];
};
let changed = 0;
for (const en of globSync("content/stops/*/*.mdx").sort()) {
  const id = path.basename(en, ".mdx");
  const [, eBody] = split(readFileSync(en, "utf8"));
  // Each English figure with the number of "## " headings before it: the section it belongs to.
  const figs = [...eBody.matchAll(FIG)].map((m) => ({ text: m[0].endsWith("\n") ? m[0] : `${m[0]}\n`, section: (eBody.slice(0, m.index).match(/^## /gm) ?? []).length }));
  for (const lang of LESSON_LANGS.map((l) => l.id)) {
    const file = `content/translations/${lang}/${id}.mdx`;
    let raw: string;
    try {
      raw = readFileSync(file, "utf8");
    } catch {
      continue;
    }
    const [front, tBody] = split(raw);
    const current = [...tBody.matchAll(FIG)].map((m) => m[0].trim());
    if (current.join("\n") === figs.map((f) => f.text.trim()).join("\n")) continue;
    if (keep && current.length === figs.length) continue;
    // Remove only the old figure blocks (and the blank line after each); nothing else in the file changes.
    let body = tBody.replace(/^```figure[^\S\n]*\n[\s\S]*?^```\n?\n?/gm, "");
    // Insert from the last section backwards so earlier offsets stay right.
    for (const f of [...figs].reverse()) {
      const heads = [...body.matchAll(/^## /gm)].map((m) => m.index!);
      const at = f.section < heads.length ? heads[f.section] : body.length;
      const before = body.slice(0, at).replace(/\n*$/, "\n\n");
      body = `${before}${f.text}\n${body.slice(at)}`;
    }
    changed++;
    if (dry) console.log(`would update ${file}`);
    else writeFileSync(file, front + body);
  }
}
console.log(`${changed} translation files ${dry ? "would change" : "updated"}`);
