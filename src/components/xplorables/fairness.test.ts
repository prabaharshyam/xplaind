import { describe, expect, it } from "vitest";
import { flagged, selectionRatio } from "./fairness";

describe("fairness", () => {
  it("divides the lower rate by the higher", () => {
    expect(selectionRatio(0.72, 0.51)).toBeCloseTo(0.708, 3);
    expect(selectionRatio(0.51, 0.72)).toBeCloseTo(0.708, 3);
    expect(selectionRatio(0, 0)).toBe(1);
  });
  it("flags below four-fifths only", () => {
    expect(flagged(0.79)).toBe(true);
    expect(flagged(0.8)).toBe(false);
  });
});
