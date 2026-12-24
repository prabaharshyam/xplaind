import { describe, expect, it } from "vitest";
import { ACCOUNT_OPENS } from "./account-opens";
import { TRIAL_QUESTIONS } from "./ai/voice-interview";
import { FREE_DAILY_KINDS, TIER_LIMITS } from "./billing/plans";

describe("what a free account opens (AQ-11, VC-2)", () => {
  it("promises exactly what the plans give", () => {
    expect(ACCOUNT_OPENS).toContain(`A free ${TRIAL_QUESTIONS}-question AI mock interview and a full report`);
    expect(FREE_DAILY_KINDS).toContain("tutor");
    expect(ACCOUNT_OPENS).toContain(`${TIER_LIMITS.free.tutor} AI tutor questions a day`);
  });
});
