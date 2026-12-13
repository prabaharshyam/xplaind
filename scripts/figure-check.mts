// FG-3: checks the ```figure blocks in the lesson files given (or every English lesson): each compiles as MDX the way
// the site renders it, sits at the top level of the text (a blank line before its fence), parses, and folds to its last
// step. Faster than content:validate for one batch, and it does not need the translations to be in step yet.
//   npx tsx scripts/figure-check.mts content/stops/I2/embeddings.mdx …
import { globSync, readFileSync } from "node:fs";
import { compile } from "@mdx-js/mdx";
import remarkGfm from "remark-gfm";
import { figureBlocks, parseFigure, stateAt } from "../src/lib/figure/figure";

const files = process.argv.slice(2).length ? process.argv.slice(2) : globSync("content/stops/*/*.mdx").sort();
async function main() {
let bad = 0;
let figures = 0;
for (const f of files) {
  const body = readFileSync(f, "utf8").replace(/^---\n[\s\S]*?\n---\n/, "");
  const problems: string[] = [];
  try {
    await compile(body, { remarkPlugins: [remarkGfm] });
  } catch (e) {
    problems.push(`MDX: ${(e as Error).message.split("\n")[0]}`);
  }
  const blocks = figureBlocks(body);
  for (const m of body.matchAll(/^```figure[^\S\n]*$/gm)) {
    const before = body.slice(0, m.index).split("\n").at(-2);
    if (before !== undefined && before.trim() !== "") problems.push("a ```figure fence needs a blank line before it");
  }
  blocks.forEach((src, i) => {
    try {
      const fig = parseFigure(src);
      stateAt(fig, fig.steps.length - 1);
    } catch (e) {
      problems.push(`figure ${i + 1}: ${(e as Error).message}`);
    }
  });
  figures += blocks.length;
  if (problems.length) {
    bad++;
    console.log(`FAIL ${f}\n  ${problems.join("\n  ")}`);
  } else console.log(`ok   ${f} (${blocks.length} figure${blocks.length === 1 ? "" : "s"})`);
}
console.log(`${files.length} files, ${figures} figures, ${bad} with problems`);
process.exit(bad ? 1 : 0);
}
void main();
