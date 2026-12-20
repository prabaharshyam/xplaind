// CO-6 (2026-12-20, owner: "make the time-budget fix"): every model call fits inside its route's own time limit.
// Before, each call could wait 110 s and retry once, so on a route Vercel stops at 15 or 60 s the call was cut off
// mid-answer: the learner saw a generic failure and any tokens already generated were still billed. Now the call
// gets the time that is really left. Pure, no imports.

/** The longest a model call may take on any route (the SDK timeout before CO-6). */
export const MODEL_TIMEOUT_MS = 110_000;
/** Kept back from the route's limit to record the tokens and send the answer. */
export const REPLY_MARGIN_MS = 4_000;
/** With less than this left, a model call cannot finish; answer at once instead of starting one. */
export const MIN_CALL_MS = 3_000;

/** When the route must have answered: its start plus its maxDuration (seconds). */
export const routeDeadline = (maxDurationSeconds: number, now: number = Date.now()): number => now + maxDurationSeconds * 1000;

/**
 * How long the model call may take, in ms: the time left before the route's deadline less the reply margin, never more
 * than MODEL_TIMEOUT_MS. No deadline keeps the old default. null means too little is left to start a call.
 */
export function modelTimeout(deadline: number | undefined, now: number): number | null {
  if (deadline === undefined) return MODEL_TIMEOUT_MS;
  const left = deadline - now - REPLY_MARGIN_MS;
  return left < MIN_CALL_MS ? null : Math.min(MODEL_TIMEOUT_MS, left);
}
