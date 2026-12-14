import { describe, expect, it } from "vitest";
import { LONG_PROMPT, monthlyCost } from "./token-cost";

const base = { perDay: 1000, inTokens: 1500, outTokens: 300, days: 30, inPrice: 2, outPrice: 10 };

describe("monthlyCost", () => {
  it("multiplies requests, tokens and price, in US dollars (GL-1)", () => {
    const c = monthlyCost(base);
    expect(c.requests).toBe(30000);
    expect(c.input).toBeCloseTo(90); // 45 million input tokens × $2
    expect(c.output).toBeCloseTo(90); // 9 million output tokens × $10
    expect(c.perRequest).toBeCloseTo(0.006);
  });

  it("charges a long system prompt on every request", () => {
    const extra = monthlyCost({ ...base, inTokens: base.inTokens + LONG_PROMPT }).total - monthlyCost(base).total;
    expect(extra).toBeCloseTo(((30000 * LONG_PROMPT) / 1e6) * 2);
  });

  it("costs nothing with no requests", () => {
    expect(monthlyCost({ ...base, perDay: 0 })).toMatchObject({ total: 0, perRequest: 0 });
  });
});
