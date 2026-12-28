import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FREE_TRIES, LANGUAGES, productFacts } from "./product-facts";
import { LESSON_LANGS } from "./content/schema";

const files = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.tsx?$/.test(e.name) && !/\.test\./.test(e.name) ? [join(dir, e.name)] : []));
/** Source without comments, so notes about old prices do not count. */
const code = (f: string) => readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");

describe("PF-3 product facts", () => {
  it("counts free and Pro lessons that add up, and every price is a real plan", () => {
    const f = productFacts();
    expect(f.counts.freeLessons + f.counts.proLessons).toBe(f.counts.lessons);
    expect(f.prices.map((p) => [p.length, p.price, p.fullPrice])).toEqual([
      ["30 days", "₹399", null],
      ["6 months", "₹1,747", "₹2,394"],
      ["12 months", "₹2,027", "₹4,788"],
    ]);
    expect(FREE_TRIES).toBe("5 AI tutor questions a day, three resume reviews, one 2-question AI mock interview and two tries of each other AI tool");
  });

  it("names every language lessons are written in", () => {
    expect(LANGUAGES.map((l) => l.code)).toEqual(["en", ...LESSON_LANGS.map((l) => l.htmlLang)]);
  });

  it("no page writes a pass price, the old domain or 'nothing is locked' by hand", () => {
    const bad = [...files("src/app"), ...files("src/components")].filter((f) => /₹\s?(99|249|399|1,197|1,747|1,899|2,027|2,394|3,591|4,788)\b|https?:\/\/(www\.)?xplaind\.in|nothing is locked/i.test(code(f)));
    expect(bad).toEqual([]);
  });
});
