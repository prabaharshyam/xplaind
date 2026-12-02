import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { getStops } from "@/lib/content";
import { checkProgram, readCheck } from "./code-task";
import { runsInBrowser } from "./runs-in-browser";

const python = (() => {
  try {
    execFileSync("python3", ["--version"]);
    return true;
  } catch {
    return false;
  }
})();
const runPy = (program: string): { out: string; error?: string } => {
  try {
    return { out: execFileSync("python3", ["-I", "-c", program], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 15_000, env: { ...process.env, OMP_NUM_THREADS: "1" } }) };
  } catch (e) {
    const err = e as { stdout?: string; stderr?: string };
    return { out: err.stdout ?? "", error: err.stderr || "failed" };
  }
};

describe("code tasks (PG-7)", () => {
  it("passes when every assert holds and hides the markers from the output", () => {
    const r = readCheck("x\n__xplaind_pass__\n");
    expect(r).toEqual({ status: "pass", output: "x" });
  });

  it("turns a failed assert into its hint", () => {
    expect(readCheck("370\n__xplaind_fail__total should be 770\n")).toEqual({ status: "fail", hint: "total should be 770", output: "370" });
    expect(readCheck("__xplaind_fail__\n")).toMatchObject({ status: "fail", hint: expect.stringContaining("Not quite") });
  });

  it("reports a crash in the learner's code as an error", () => {
    expect(readCheck("", "ValueError: could not convert")).toMatchObject({ status: "error", error: "ValueError: could not convert" });
  });

  it("runs the check after the code, indented inside a function", () => {
    const p = checkProgram("x = 1\n", 'assert x == 2, "x should be 2"');
    expect(p).toContain('def __xplaind_check():\n    assert x == 2, "x should be 2"');
    expect(p.indexOf("x = 1")).toBeLessThan(p.indexOf("def __xplaind_check"));
  });

  const tasks = getStops().flatMap((s) => (s.code_task ? [{ id: s.id, ...s.code_task }] : []));

  it("pilots on the AI Engineer roadmap's Python lessons", () => {
    expect(tasks.length).toBeGreaterThanOrEqual(5);
  });

  it.each(tasks)("$id: uses only what runs in the browser", (t) => {
    for (const code of [t.starter, t.solution, t.check]) expect(runsInBrowser(code)).toBe(true);
  });

  // CI installs numpy, pandas and scikit-learn at Pyodide's versions; on a laptop without them, those tasks are skipped.
  it.skipIf(!python).each(tasks)("$id: the solution passes and the starter does not", (t) => {
    const good = runPy(checkProgram(t.solution, t.check));
    if (!process.env.CI && /ModuleNotFoundError/.test(good.error ?? "")) return;
    expect(readCheck(good.out, good.error).status).toBe("pass");
    const start = runPy(checkProgram(t.starter, t.check));
    expect(readCheck(start.out, start.error).status).not.toBe("pass");
  }, 40_000); // scikit-learn takes about a second to import, twice per task
});
