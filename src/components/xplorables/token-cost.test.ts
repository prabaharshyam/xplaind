import { describe, expect, it } from "vitest";
import { LONG_PROMPT, monthlyCost } from "./token-cost";

const base = { perDay: 1000, inTokens: 1500, outTokens: 300, days: 30, inPrice: 2, outPrice: 10, rate: 94 };

describe("monthlyCost", () => {
  it("multiplies requests, tokens, price and rupee rate", () => {
    const c = monthlyCost(base);
    expect(c.requests).toBe(30000);
    expect(c.input).toBeCloseTo(8460); // 45 million input tokens × $2 × ₹94
    expect(c.output).toBeCloseTo(8460); // 9 million output tokens × $10 × ₹94
    expect(c.perRequest).toBeCloseTo(0.564);
  });

  it("charges a long system prompt on every request", () => {
    const extra = monthlyCost({ ...base, inTokens: base.inTokens + LONG_PROMPT }).total - monthlyCost(base).total;
    expect(extra).toBeCloseTo(((30000 * LONG_PROMPT) / 1e6) * 2 * 94);
  });

  it("costs nothing with no requests", () => {
    expect(monthlyCost({ ...base, perDay: 0 })).toMatchObject({ total: 0, perRequest: 0 });
  });
});
