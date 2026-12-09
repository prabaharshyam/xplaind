import { describe, expect, it } from "vitest";
import { MODEL_S, cacheStats } from "./caching";

describe("caching", () => {
  it("saves nothing with the cache off or no repeats", () => {
    expect(cacheStats(1000, 0.5, 1, false).hits).toBe(0);
    expect(cacheStats(1000, 0, 1).avgWait).toBeCloseTo(MODEL_S);
  });
  it("saves repeat share times freshness of calls", () => {
    const s = cacheStats(10000, 0.4, 0.85);
    expect(s.hits).toBe(3400);
    expect(s.modelCalls).toBe(6600);
    expect(s.avgWait).toBeCloseTo(0.34 * 0.05 + 0.66 * 2.5);
    expect(s.waitSaved).toBeGreaterThan(0.3);
  });
});
