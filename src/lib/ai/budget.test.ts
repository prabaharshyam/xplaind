import { describe, expect, it } from "vitest";
import { MIN_CALL_MS, MODEL_TIMEOUT_MS, REPLY_MARGIN_MS, modelTimeout, routeDeadline } from "./budget";

describe("the model call's time budget (CO-6)", () => {
  const start = 1_000_000;

  it("fits the call inside the route's limit, keeping a margin to record and reply", () => {
    // voice/end allows 15 s; 1 s went on sign-in checks, so the call gets 15 - 1 - 4 = 10 s.
    expect(modelTimeout(routeDeadline(15, start), start + 1_000)).toBe(15_000 - 1_000 - REPLY_MARGIN_MS);
    // tutor allows 60 s.
    expect(modelTimeout(routeDeadline(60, start), start)).toBe(56_000);
  });

  it("never gives more than the old 110 s, even on a 300 s route", () => {
    expect(modelTimeout(routeDeadline(300, start), start)).toBe(MODEL_TIMEOUT_MS);
  });

  it("keeps the old default when the caller sets no deadline", () => {
    expect(modelTimeout(undefined, start)).toBe(MODEL_TIMEOUT_MS);
  });

  it("refuses to start a call that cannot finish", () => {
    const deadline = routeDeadline(10, start);
    expect(modelTimeout(deadline, deadline - REPLY_MARGIN_MS - MIN_CALL_MS + 1)).toBeNull();
    expect(modelTimeout(deadline, deadline + 5_000)).toBeNull();
    expect(modelTimeout(deadline, deadline - REPLY_MARGIN_MS - MIN_CALL_MS)).toBe(MIN_CALL_MS);
  });
});
