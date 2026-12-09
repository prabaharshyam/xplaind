import { describe, expect, it } from "vitest";
import { batchStats } from "./batching";

describe("batchStats", () => {
  it("works out one step and one request", () => {
    const s = batchStats(1, 400);
    expect(s.stepMs).toBeCloseTo(20.6);
    expect(s.waitS).toBeCloseTo(8.24);
  });

  it("raises throughput and each user's wait as the batch grows", () => {
    for (let b = 2; b <= 64; b++) {
      expect(batchStats(b, 400).throughput).toBeGreaterThan(batchStats(b - 1, 400).throughput);
      expect(batchStats(b, 400).waitS).toBeGreaterThan(batchStats(b - 1, 400).waitS);
    }
  });
});
