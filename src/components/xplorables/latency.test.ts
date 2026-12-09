import { describe, expect, it } from "vitest";
import { timings, wordsShown } from "./latency";

describe("latency", () => {
  it("streaming shows the first word much sooner but finishes at the same time", () => {
    const t = timings(80, 20, 1);
    expect(t.tokens).toBe(104);
    expect(t.done).toBeCloseTo(1 + 104 / 20);
    expect(t.wholeFirst).toBe(t.done);
    expect(t.streamFirst).toBeCloseTo(1.065);
  });

  it("reveals words over time", () => {
    expect(wordsShown(0.5, 80, 20, 1)).toBe(0);
    expect(wordsShown(timings(80, 20, 1).streamFirst, 80, 20, 1)).toBe(1);
    expect(wordsShown(100, 80, 20, 1)).toBe(80);
  });
});
