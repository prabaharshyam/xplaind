import { describe, expect, it } from "vitest";
import { weeksAtPace } from "./estimate";

describe("time estimate", () => {
  it("rounds weeks up", () => {
    expect(weeksAtPace(213, 5)).toBe(43); // PRD: roughly 43 weeks at 5 hours a week
    expect(weeksAtPace(25, 10)).toBe(3);
    expect(weeksAtPace(20, 20)).toBe(1);
  });
  it("rejects a pace of zero", () => {
    expect(() => weeksAtPace(10, 0)).toThrow(RangeError);
  });
});
