// PG-8 (2026-12-06, owner: "many of the codes are not running and shows the output as 'No output'"). Each Python
// block in a lesson that the browser could run is sorted by what it does when run on its own, by
// `npm run code:lessons` (which runs every block with python3 and writes lesson-code.json):
//  - "runs": prints something or shows a value.
//  - "silent": runs without error but only defines functions or values, so nothing appears.
//  - "excerpt": part of a larger program (a name, file or setting it needs is not in the block), so it fails alone.
// Pure: no DOM, no network.
import kinds from "./lesson-code.json";

export type CodeKind = "runs" | "silent" | "excerpt";

/** A short, stable key for a block of code (FNV-1a over the trimmed text). */
export function codeKey(code: string): string {
  let h = 0x811c9dc5;
  for (const ch of code.trim()) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, "0");
}

const KINDS = kinds as Record<string, CodeKind>;

/** What a lesson's code block does on its own. Blocks not yet sorted count as "runs". */
export const lessonCodeKind = (code: string): CodeKind => KINDS[codeKey(code)] ?? "runs";

/** Top-level functions and classes a block defines, in order, for the "call one" hint. */
export const definedNames = (code: string): string[] => [...code.matchAll(/^(?:async\s+)?(?:def|class)\s+([A-Za-z_]\w*)/gm)].map((m) => m[1]);
