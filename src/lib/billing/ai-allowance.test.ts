import { describe, expect, it } from "vitest";
import { AI_ALLOWANCE_FLOOR_INR, aiAllowanceInr, netRupees } from "./ai-allowance";
import { PLANS } from "./plans";

describe("the Pro AI allowance keeps every pass profitable (PAY-13)", () => {
  it("takes GST and gateway fees out of the price", () => {
    expect(Math.round(netRupees(24_900))).toBe(205);
  });

  it("gives each pass 60% of what it earns per 30 days, never under the floor", () => {
    expect(aiAllowanceInr(PLANS.pass_week.paise, "pass_week")).toBe(AI_ALLOWANCE_FLOOR_INR); // ₹49 share, floor ₹60
    expect(aiAllowanceInr(PLANS.pass_month.paise, "pass_month")).toBe(197);
    expect(aiAllowanceInr(PLANS.pass_6month.paise, "pass_6month")).toBe(195);
    expect(aiAllowanceInr(PLANS.pass_year.paise, "pass_year")).toBe(195);
  });

  it("uses what was actually paid, so a promo code lowers the allowance, and a ₹0 or missing payment gets the floor", () => {
    expect(aiAllowanceInr(74_900, "pass_6month")).toBe(61); // PRODUCTHUNT: 25% off the 6-month pass
    expect(aiAllowanceInr(119_700, "pass_6month")).toBe(98); // PAY-20: the holiday half price
    expect(aiAllowanceInr(0, "pass_month")).toBe(AI_ALLOWANCE_FLOOR_INR);
    expect(aiAllowanceInr(null, null)).toBe(AI_ALLOWANCE_FLOOR_INR);
  });

  it("never lets a full pass's AI cost more than the pass earns", () => {
    // PAY-34: the free beta pass earns nothing on purpose; its cost is capped at the floor.
    expect(aiAllowanceInr(PLANS.pass_beta.paise, "pass_beta")).toBe(AI_ALLOWANCE_FLOOR_INR);
    for (const p of Object.values(PLANS).filter((p) => p.id !== "pass_beta")) {
      const months = Math.max(1, p.days / 30);
      expect(aiAllowanceInr(p.paise, p.id) * months, p.id).toBeLessThanOrEqual(netRupees(p.paise));
    }
  });
});

describe("AI allowance for dollar passes (GL-2)", () => {
  it("values a dollar payment by what it earns in rupees, so a $12 pass gets more than the floor", async () => {
    const { aiAllowanceInr, AI_ALLOWANCE_FLOOR_INR } = await import("./ai-allowance");
    const usd = aiAllowanceInr(1_200, "pass_month", "USD");
    expect(usd).toBeGreaterThan(AI_ALLOWANCE_FLOOR_INR);
    // 1,200 read as paise would be ₹12, under the floor: the currency must be passed.
    expect(aiAllowanceInr(1_200, "pass_month")).toBe(AI_ALLOWANCE_FLOOR_INR);
  });
});
