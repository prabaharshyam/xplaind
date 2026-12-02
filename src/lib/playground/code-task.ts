/**
 * PG-7: checks a lesson's "Write the code" task in the browser, with no server and no AI. The lesson's
 * check is Python with assert statements; it runs after the learner's code, and a failed assert's
 * message is the hint the learner sees. The markers below separate the verdict from the program's output.
 */

export const PASS_MARK = "__xplaind_pass__";
export const FAIL_MARK = "__xplaind_fail__";

/** The learner's code, then the check wrapped so a failed assert prints its hint instead of a traceback. */
export function checkProgram(code: string, check: string): string {
  const body = check
    .trimEnd()
    .split("\n")
    .map((l) => `    ${l}`)
    .join("\n");
  return [
    code.trimEnd(),
    "",
    "def __xplaind_check():",
    body,
    "try:",
    "    __xplaind_check()",
    `    print("${PASS_MARK}")`,
    "except AssertionError as __e:",
    `    print("${FAIL_MARK}" + str(__e))`,
    "",
  ].join("\n");
}

export type CheckResult =
  | { status: "pass"; output: string }
  | { status: "fail"; hint: string; output: string }
  | { status: "error"; error: string; output: string };

/** Reads what a checked run printed: the learner's own output, and pass, a hint, or the error. */
export function readCheck(stdout: string, error?: string): CheckResult {
  const lines = stdout.split("\n");
  const keep = lines.filter((l) => !l.startsWith(PASS_MARK) && !l.startsWith(FAIL_MARK));
  const output = keep.join("\n").trim();
  if (error) return { status: "error", error, output };
  if (lines.some((l) => l.startsWith(PASS_MARK))) return { status: "pass", output };
  const fail = lines.find((l) => l.startsWith(FAIL_MARK));
  const hint = fail?.slice(FAIL_MARK.length).trim();
  return { status: "fail", hint: hint || "Not quite yet. Read the task again and compare your result.", output };
}
