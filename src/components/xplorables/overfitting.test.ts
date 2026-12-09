import { describe, expect, it } from "vitest";
import { DATA, ERRORS, fit, mse, predict, seeded } from "./overfitting";

describe("overfitting", () => {
  it("the seeded data never changes", () => {
    expect(seeded(1)()).toBe(seeded(1)());
    expect(DATA.train).toHaveLength(11);
    expect(DATA.test).toHaveLength(12);
  });
  it("recovers an exact line", () => {
    const pts = [-1, -0.5, 0, 0.5, 1].map((x) => ({ x, y: 2 * x + 1 }));
    const c = fit(pts, 1);
    expect(predict(c, 0.3)).toBeCloseTo(1.6, 4);
    expect(mse(c, pts)).toBeLessThan(1e-8);
  });
  it("training error falls with degree while test error turns up", () => {
    for (let i = 1; i < ERRORS.length; i++) expect(ERRORS[i].train).toBeLessThanOrEqual(ERRORS[i - 1].train + 1e-9);
    const best = Math.min(...ERRORS.map((e) => e.test));
    expect(ERRORS[9].test).toBeGreaterThan(2 * best);
    expect(ERRORS[0].test).toBeGreaterThan(best);
    expect(ERRORS[9].train).toBeLessThan(1e-4);
  });
});
