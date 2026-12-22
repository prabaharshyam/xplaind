// PAY-23: small notes this device keeps about the Pro pass. They only decide what shows while the server checks (a
// placeholder or the pass card); the server alone decides what opens. Every access is wrapped: storage can be blocked.
const PASS = "xp-pro";
const LESSON = "xp:pro-lesson";
const LESSON_PATH = /^\/stop\/[a-z0-9-]+(\/[a-z]+)?$/;

/** What the last check on this device said: a pass is running, there is none, or nothing is known yet. */
export type PassHint = "pro" | "free" | null;

export function passHint(): PassHint {
  try {
    const v = window.localStorage.getItem(PASS);
    return v === "1" ? "pro" : v === "0" ? "free" : null;
  } catch {
    return null;
  }
}
export function rememberPass(hint: Exclude<PassHint, null>): void {
  try {
    window.localStorage.setItem(PASS, hint === "pro" ? "1" : "0");
  } catch {}
}

/** The Pro lesson the learner was reading when they went to see the passes, so paying leads back to it. */
export function rememberLesson(path: string): void {
  try {
    if (LESSON_PATH.test(path)) window.sessionStorage.setItem(LESSON, path);
  } catch {}
}
export function lessonToOpen(): string | null {
  try {
    const p = window.sessionStorage.getItem(LESSON);
    return p && LESSON_PATH.test(p) ? p : null;
  } catch {
    return null;
  }
}
