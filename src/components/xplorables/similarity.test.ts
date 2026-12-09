import { describe, expect, it } from "vitest";
import { angleBetween, cosine, dot, toVec, verdict } from "./similarity";

describe("cosine similarity", () => {
  it("scores 1, 0 and -1 for same, right-angle and opposite directions", () => {
    expect(cosine(toVec(30, 1), toVec(30, 2))).toBeCloseTo(1);
    expect(cosine(toVec(0, 1), toVec(90, 3))).toBeCloseTo(0);
    expect(cosine(toVec(10, 2), toVec(190, 1))).toBeCloseTo(-1);
  });
  it("ignores length but the dot product does not", () => {
    expect(cosine(toVec(20, 0.5), toVec(80, 1))).toBeCloseTo(cosine(toVec(20, 3), toVec(80, 1)));
    expect(dot(toVec(20, 3), toVec(80, 1))).toBeCloseTo(6 * dot(toVec(20, 0.5), toVec(80, 1)));
  });
  it("measures the smaller angle and gives plain verdicts", () => {
    expect(angleBetween(350, 10)).toBe(20);
    expect(verdict(0.95)).toBe("very similar");
    expect(verdict(0)).toBe("unrelated");
    expect(verdict(-0.95)).toBe("opposite");
  });
});
