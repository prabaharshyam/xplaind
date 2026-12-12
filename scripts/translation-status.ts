// npm run translations:status [-- --lang hi] [-- --check <id> <lang>]
// CQ-5: which translations are missing or older than their English lesson, and a parity check for one file.
// "stale" means the parts a translation carries (title, outcome, answer, why_it_matters, flashcards,
// exercise, ask, explain_in_interview, body) changed in English after the translation's last commit;
// edits to English-only fields (code_task, reviewed_on, sources, level) do not count. `base` is that
// translation commit, so `git diff <base> HEAD -- <english file>` shows exactly what to carry over.
// --check compares one translation with its English: code blocks must be identical and every number in
// the English must appear in the translation. Exit code 1 when anything is missing.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parse as parseYaml } from "yaml";

const LANGS = ["hi", "ta", "hinglish", "tanglish"] as const;
const git = (...a: string[]) => execFileSync("git", a, { encoding: "utf8" }).trim();
const lastCommit = (file: string) => (fs.existsSync(file) ? git("log", "-1", "--format=%H", "--", file) : "");
const TRANSLATED = ["title", "outcome", "answer", "why_it_matters", "flashcards", "exercise", "ask", "explain_in_interview"];
// The English text a translation must follow: the translated front-matter fields plus the body.
function translatable(source: string) {
  const [, fm = "", ...rest] = source.split(/^---\n/m);
  const data = (parseYaml(fm) ?? {}) as Record<string, unknown>;
  return JSON.stringify([TRANSLATED.map((k) => data[k] ?? null), rest.join("---\n").trim()]);
}

const english = new Map<string, string>();
for (const level of fs.readdirSync("content/stops")) {
  for (const f of fs.readdirSync(path.join("content/stops", level))) {
    if (f.endsWith(".mdx")) english.set(f.slice(0, -4), path.join("content/stops", level, f));
  }
}

// Fences count only at the start of a line, so ``` inside a code string does not end a block (CQ-5).
const FENCE = /^```[^\n]*\n[\s\S]*?^```/gm;
const codeBlocks = (t: string) => t.match(FENCE)?.filter((b) => !b.startsWith("```flow") && !b.startsWith("```figure")) ?? [];
const numbers = (t: string) => new Set(t.replace(FENCE, "").match(/\d[\d,.]*\d|\d/g) ?? []);
const body = (file: string) => fs.readFileSync(file, "utf8").split(/\n---\n/).slice(1).join("\n---\n");

const args = process.argv.slice(2);
if (args[0] === "--check") {
  const [id, lang] = args.slice(1);
  const en = english.get(id);
  const tr = `content/translations/${lang}/${id}.mdx`;
  if (!en || !fs.existsSync(tr)) throw new Error(`no English lesson or no ${tr}`);
  const problems: string[] = [];
  const [eb, tb] = [codeBlocks(body(en)), codeBlocks(body(tr))];
  if (eb.length !== tb.length) problems.push(`code blocks: English ${eb.length}, translation ${tb.length}`);
  eb.forEach((b, i) => tb[i] !== undefined && b !== tb[i] && problems.push(`code block ${i + 1} differs from the English`));
  const tn = numbers(body(tr));
  const missing = [...numbers(body(en))].filter((n) => !tn.has(n));
  if (missing.length) problems.push(`numbers in the English body not found in the translation: ${missing.join(", ")}`);
  console.log(problems.length ? problems.join("\n") : `OK: ${tr} matches the English code and numbers`);
  process.exit(problems.length ? 1 : 0);
}

const only = args[0] === "--lang" ? [args[1]] : LANGS;
const rows: string[] = [];
const counts: Record<string, number> = { ok: 0, stale: 0, missing: 0 };
for (const [id, en] of [...english].sort()) {
  const now = translatable(fs.readFileSync(en, "utf8"));
  for (const lang of only) {
    const tr = `content/translations/${lang}/${id}.mdx`;
    const base = lastCommit(tr);
    let status = "missing";
    if (base) {
      let then = "";
      try { then = translatable(git("show", `${base}:${en}`)); } catch { /* the English file moved or was new */ }
      status = then === now ? "ok" : "stale";
    }
    counts[status]++;
    if (status !== "ok") rows.push(`${status}\t${lang}\t${id}\t${en}\t${status === "stale" ? base.slice(0, 10) : "-"}`);
  }
}
console.log(["status\tlang\tid\tenglish\tbase", ...rows].join("\n"));
console.log(`\n${counts.ok} up to date, ${counts.stale} stale, ${counts.missing} missing`);
