// PAY-23: small notes this device keeps about the Pro pass. They only decide what shows while the server checks (a
// placeholder or the pass card); the server alone decides what opens. Every access is wrapped: storage can be blocked.
import { APP_HINT } from "@/lib/app-frame";

const PASS = "xp-pro";
const LESSON = "xp:pro-lesson";
/** The browser holds a session (Supabase's cookie, whole or in pieces), so a check will run. Not the cookie of a sign-in still under way. */
const SESSION = /(?:^|; )sb-[^=;]+-auth-token(?:\.\d+)?=/;
const LESSON_PATH = /^\/stop\/[a-z0-9-]+(\/[a-z]+)?$/;

/** What the last check on this device said: a pass is running, there is none, not asked yet by a signed-in learner, or nothing is known. */
export type PassHint = "pro" | "free" | "ask" | null;

export function passHint(): PassHint {
  try {
    const v = window.localStorage.getItem(PASS);
    return v === "1" ? "pro" : v === "0" ? "free" : window.localStorage.getItem(APP_HINT) === "1" || SESSION.test(document.cookie) ? "ask" : null;
  } catch {
    return null;
  }
}
/**
 * PAY-30: runs in <head> before paint. It marks the page when passHint() would say "pro" or "ask", so a Pro lesson's
 * first paint already shows the placeholder (globals.css, .xp-pass-check) and no pass card is taken from under a finger.
 */
export const PASS_SCRIPT = `(function(){try{var s=localStorage,v=s.getItem(${JSON.stringify(PASS)});if(v==="1"||v!=="0"&&(s.getItem(${JSON.stringify(APP_HINT)})==="1"||${SESSION}.test(document.cookie)))document.documentElement.dataset.pass="check"}catch(e){}})()`;

export function rememberPass(hint: "pro" | "free"): void {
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
