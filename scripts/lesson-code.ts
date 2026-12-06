// PG-8: run every browser-runnable Python block in the lessons (English and translations) with python3 and
// record what it does on its own in src/lib/playground/lesson-code.json. Run after adding or changing lesson code:
//   npm run code:lessons
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { loadContent } from "../src/lib/content/load";
import { type CodeKind, codeKey, lessonCodeBlocks } from "../src/lib/playground/lesson-code-blocks";

// Like the site's runner, the value of a final bare expression is shown.
const DRIVER = `
import ast, sys
src = sys.stdin.read()
tree = ast.parse(src)
last = tree.body.pop() if tree.body and isinstance(tree.body[-1], ast.Expr) else None
g = {"__name__": "__main__"}
exec(compile(tree, "<exec>", "exec"), g)
if last is not None:
    v = eval(compile(ast.Expression(last.value), "<exec>", "eval"), g)
    if v is not None: print(v)
`;

// Lesson code may write files (logs, small databases): run it in a scratch folder, never in the repository.
const scratch = mkdtempSync(path.join(tmpdir(), "lesson-code-"));

function kindOf(code: string): CodeKind {
  try {
    const out = execFileSync("python3", ["-I", "-c", DRIVER], { cwd: scratch, input: code, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"], timeout: 10_000, env: { ...process.env, OMP_NUM_THREADS: "1" } });
    return out.trim() ? "runs" : "silent";
  } catch (e) {
    const err = String((e as { stderr?: string }).stderr ?? "");
    // A package this machine lacks may still load in the browser (Pyodide): leave the block runnable.
    if (/ModuleNotFoundError/.test(err)) return "runs";
    // input() has no keyboard here; in the browser the learner types into it.
    if (/EOFError/.test(err)) return "runs";
    return "excerpt";
  }
}

const { bundle } = loadContent(path.resolve(__dirname, "../content"));
const out: Record<string, CodeKind> = {};
const blocks = lessonCodeBlocks([...bundle.stops.map((s) => s.data.body), ...bundle.translations.map((t) => t.data.body)]);
for (const code of blocks) out[codeKey(code)] ??= kindOf(code);
rmSync(scratch, { recursive: true, force: true });
const sorted = Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
writeFileSync(path.resolve(__dirname, "../src/lib/playground/lesson-code.json"), `${JSON.stringify(sorted, null, 1)}\n`);
const count = (k: CodeKind) => Object.values(out).filter((v) => v === k).length;
console.log(`${blocks.length} blocks: ${count("runs")} run, ${count("silent")} silent, ${count("excerpt")} excerpts.`);
