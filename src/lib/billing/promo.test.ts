import { describe, expect, it } from "vitest";
import { ON_SALE_PLAN_IDS, PLANS, rupees } from "./plans";
import { checkPromo, discountedPaise, normaliseCode } from "./promo";

describe("promo codes (PAY-9)", () => {
  it("accepts a code in any case and spacing, and refuses anything that cannot be a code", () => {
    expect(normaliseCode("  XP50off ")).toBe("xp50off");
    expect(normaliseCode("x")).toBeNull();
    expect(normaliseCode("drop table;")).toBeNull();
    expect(normaliseCode(42)).toBeNull();
  });

  it("prices 100, 50, 25 and 10 percent off the ₹249 pass in whole paise", () => {
    expect(discountedPaise(24_900, 100)).toBe(0);
    expect(discountedPaise(24_900, 50)).toBe(12_450);
    expect(discountedPaise(24_900, 25)).toBe(18_675);
    expect(discountedPaise(24_900, 10)).toBe(22_410);
    expect(discountedPaise(24_900, 0)).toBe(24_900);
    expect([12_450, 18_675, 22_410, 149_900].map(rupees)).toEqual(["₹124.50", "₹186.75", "₹224.10", "₹1,499"]);
  });
});

/** A fake service client: the code row and whether this account already used it. */
function admin(promo: Record<string, unknown> | null, used = false, passUntil: string | null = null) {
  const table = (name: string) => {
    const chain = { select: () => chain, eq: () => chain, maybeSingle: async () => ({ data: name === "promo_codes" ? promo : name === "entitlements" ? (passUntil ? { valid_until: passUntil } : null) : used ? { code: "x" } : null }) };
    return chain;
  };
  return { from: table } as never;
}

describe("checkPromo (PAY-9)", () => {
  const row = { code: "xp50off", percent_off: 50, plan_ids: ["pass_month"], active: true, expires_at: null };
  const U = "user-1";

  it("allows an active code on the 30-day pass for an account that has not used it", async () => {
    expect(await checkPromo(admin(row), "XP50OFF", "pass_month", U)).toEqual({ ok: true, code: "xp50off", percentOff: 50, planId: "pass_month" });
  });

  it("PAY-34: a beta code starts the free 3-day beta pass, once, and never over a running pass", async () => {
    const beta = { code: "testbeta", percent_off: 100, plan_ids: ["pass_beta"], active: true, expires_at: null };
    const now = new Date("2026-12-29T10:00:00Z");
    expect(await checkPromo(admin(beta), "TESTBETA", "pass_month", U, now)).toEqual({ ok: true, code: "testbeta", percentOff: 100, planId: "pass_beta" });
    expect((await checkPromo(admin(beta, false, "2026-12-01T00:00:00Z"), "testbeta", "pass_month", U, now)).ok).toBe(true);
    expect(await checkPromo(admin(beta, false, "2027-02-01T00:00:00Z"), "testbeta", "pass_month", U, now)).toMatchObject({ ok: false, reason: /already have Pro/ });
    expect(await checkPromo(admin(beta, true), "testbeta", "pass_month", U, now)).toMatchObject({ ok: false, reason: /already used/ });
    expect((await checkPromo(admin(beta), "testbeta", "pass_year", U, now)).ok).toBe(false);
    expect((await checkPromo(admin({ ...beta, active: false }), "testbeta", "pass_month", U, now)).ok).toBe(false);
    expect(PLANS.pass_beta.days).toBe(3);
    expect(ON_SALE_PLAN_IDS).not.toContain("pass_beta");
  });

  it("refuses unknown, switched-off, expired, used, or other-pass codes", async () => {
    expect((await checkPromo(admin(null), "nope", "pass_month", U)).ok).toBe(false);
    expect((await checkPromo(admin({ ...row, active: false }), "xp50off", "pass_month", U)).ok).toBe(false);
    expect(await checkPromo(admin({ ...row, expires_at: "2026-01-01T00:00:00Z" }), "xp50off", "pass_month", U, new Date("2026-11-13"))).toMatchObject({ ok: false, reason: /expired/ });
    expect(await checkPromo(admin(row, true), "xp50off", "pass_month", U)).toMatchObject({ ok: false, reason: /already used/ });
    expect(await checkPromo(admin(row), "xp50off", "pass_year", U)).toMatchObject({ ok: false, reason: /Kickstart pass/ });
    // A code for another pass names that pass, not the 30-day one.
    expect(await checkPromo(admin({ ...row, plan_ids: ["pass_6month"] }), "xp50off", "pass_month", U)).toMatchObject({ ok: false, reason: "That promo code works only on the Level Up pass, 6 months." });
  });
});
