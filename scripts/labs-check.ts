// EX-3: proves every lab's numbers. The starter must score the lab's baseline and the solution must reach
// three stars. Runs each program with the machine's python3 (the browser runs the same program with
// Pyodide). Usage: npm run labs:check
import { execFileSync } from "node:child_process";
import path from "node:path";
import { loadContent } from "@/lib/content/load";
import { labProgram, labStars, parseScore } from "@/lib/practice/lab";

const { bundle } = loadContent(path.resolve("content"));
let failed = 0;
const score = (program: string) => parseScore(execFileSync("python3", ["-I", "-c", program], { encoding: "utf8", timeout: 60_000 }));
for (const { file, data: lab } of bundle.labs) {
  const base = score(labProgram(lab, lab.starter));
  const best = score(labProgram(lab, lab.solution));
  const problems = [
    base === null || Math.abs(base - lab.metric.baseline) > 0.001 ? `starter scores ${base}, the file says ${lab.metric.baseline}` : "",
    labStars(lab, base) !== 0 ? "the starter already wins a star" : "",
    labStars(lab, best) !== 3 ? `the solution scores ${best}, short of three stars (${lab.metric.targets[2]})` : "",
  ].filter(Boolean);
  failed += problems.length ? 1 : 0;
  console.log(`${problems.length ? "FAIL" : "PASS"} ${file}: starter ${base}, solution ${best}${problems.length ? `\n  ${problems.join("\n  ")}` : ""}`);
}
process.exit(failed ? 1 : 0);
