// AQ-8 (2026-12-19): guard rails for the design system (docs/brand.md). Every .tsx file under src is scanned for:
//   1. a hex colour inside a className string, or an arbitrary colour class such as bg-[#071a1d] (use a token from
//      the @theme blocks in src/app/globals.css instead);
//   2. a text size under 12 px written as text-[Npx] (12 px is the smallest step on the scale);
//   3. an arbitrary radius, rounded-[...] (the three sizes are rounded-full, rounded-2xl and rounded-3xl).
//
// Exceptions, where literals stay on purpose:
//   - SVG art and figure components: src/components/art/, src/components/figure/, src/components/celebrate.tsx
//     (the pass badge), src/components/page-loader.tsx (the loading X), src/components/home/showcase.tsx (the
//     drawn roadmap), the Google logo in src/components/account/signin-form.tsx, and Zarina's orb
//     (src/components/interview/zarina.tsx), whose inner lights are ellipses (rounded-[50%]);
//   - Open Graph images (opengraph-image.tsx and src/lib/og-card.tsx): Satori needs literal colours;
//   - the three.js scenes (src/components/three/);
//   - the inline splash script and global-error.tsx, which render before or without the stylesheet;
//   - colours that are data rather than classes, such as topic hues passed to style={{ background }}.
// The colour rule only reads className strings and arbitrary classes, so data and style objects pass.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(process.cwd(), "src");

const EXEMPT_DIRS = ["components/art/", "components/figure/", "components/three/"];
const EXEMPT_FILES = [
  "components/celebrate.tsx",
  "components/page-loader.tsx",
  "components/home/showcase.tsx",
  "components/account/signin-form.tsx",
  "components/interview/zarina.tsx",
  "app/global-error.tsx",
  "lib/og-card.tsx",
];

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return tsxFiles(p);
    return name.endsWith(".tsx") ? [p] : [];
  });
}

function exempt(rel: string) {
  return rel.endsWith("opengraph-image.tsx") || EXEMPT_FILES.includes(rel) || EXEMPT_DIRS.some((d) => rel.startsWith(d));
}

/** The line number of a character offset. */
const lineAt = (text: string, at: number) => text.slice(0, at).split("\n").length;

const HEX = /#[0-9a-fA-F]{3,8}\b/;
// className="...", className={"..."} and className={`...`} (template strings may run over several lines).
const CLASS_ATTR = /className=(?:"([^"]*)"|\{"([^"]*)"\}|\{`([^`]*)`\})/g;
const ARBITRARY_COLOUR = /\b[\w:/-]*(?:bg|text|border|from|via|to|ring|fill|stroke|outline|shadow|decoration|divide|accent|caret|placeholder)-\[#[0-9a-fA-F]{3,8}\]/g;
const TINY_TEXT = /\btext-\[(\d+(?:\.\d+)?)px\]/g;
const ARBITRARY_RADIUS = /\brounded(?:-[a-z]{1,2})?-\[[^\]]+\]/g;

type Failure = string;

function scan(): { colour: Failure[]; type: Failure[]; radius: Failure[] } {
  const colour: Failure[] = [];
  const type: Failure[] = [];
  const radius: Failure[] = [];
  for (const file of tsxFiles(ROOT)) {
    const rel = relative(ROOT, file).split(sep).join("/");
    if (exempt(rel)) continue;
    const text = readFileSync(file, "utf8");
    for (const m of text.matchAll(CLASS_ATTR)) {
      const value = m[1] ?? m[2] ?? m[3] ?? "";
      const hex = value.match(HEX);
      if (hex) colour.push(`src/${rel}:${lineAt(text, m.index + m[0].indexOf(hex[0]))} hex colour ${hex[0]} in a className`);
    }
    for (const m of text.matchAll(ARBITRARY_COLOUR)) colour.push(`src/${rel}:${lineAt(text, m.index)} arbitrary colour class ${m[0]}`);
    for (const m of text.matchAll(TINY_TEXT)) if (Number(m[1]) < 12) type.push(`src/${rel}:${lineAt(text, m.index)} ${m[0]} is under 12 px`);
    for (const m of text.matchAll(ARBITRARY_RADIUS)) radius.push(`src/${rel}:${lineAt(text, m.index)} arbitrary radius ${m[0]}`);
  }
  return { colour, type, radius };
}

describe("design tokens (AQ-8)", () => {
  const found = scan();

  it("uses colour tokens, never a literal colour in a class", () => {
    expect(found.colour, `Use a token from src/app/globals.css instead:\n${found.colour.join("\n")}`).toEqual([]);
  });

  it("keeps text at 12 px or more", () => {
    expect(found.type, `Use text-xs (12 px) or larger:\n${found.type.join("\n")}`).toEqual([]);
  });

  it("keeps to the three corner sizes", () => {
    expect(found.radius, `Use rounded-full, rounded-2xl or rounded-3xl:\n${found.radius.join("\n")}`).toEqual([]);
  });

  it("catches what it is meant to catch", () => {
    // The patterns themselves, so a broken regex cannot pass silently.
    expect('className="bg-white text-[#0e4a50]"'.match(ARBITRARY_COLOUR)).not.toBeNull();
    expect([...'className="text-[11px]"'.matchAll(TINY_TEXT)].length).toBe(1);
    expect('className="rounded-[1.5rem]"'.match(ARBITRARY_RADIUS)).not.toBeNull();
    expect([...'className={`p-2 ${x} border-#fff`}'.matchAll(CLASS_ATTR)].length).toBe(1);
  });
});
