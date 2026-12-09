import { describe, expect, it } from "vitest";
import { activate, lineInSquare, weightedSum } from "./neuron";

describe("neuron", () => {
  it("adds weighted inputs and bias", () => {
    expect(weightedSum(1, 0.5, 2, -2, 0.5)).toBeCloseTo(1.5);
  });
  it("applies each activation", () => {
    expect(activate(0.2, "step")).toBe(1);
    expect(activate(-0.2, "step")).toBe(0);
    expect(activate(0, "sigmoid")).toBeCloseTo(0.5);
    expect(activate(-1, "relu")).toBe(0);
    expect(activate(2, "relu")).toBe(2);
  });
  it("AND and OR presets work as gates with a step", () => {
    const gate = (b: number) => [[0, 0], [0, 1], [1, 0], [1, 1]].map(([a, c]) => activate(weightedSum(a, c, 2, 2, b), "step"));
    expect(gate(-3)).toEqual([0, 0, 0, 1]);
    expect(gate(-1)).toEqual([0, 1, 1, 1]);
  });
  it("finds where the decision line crosses the square", () => {
    const l = lineInSquare(1, 1, -1)!;
    expect(l).toHaveLength(2);
    for (const [a, c] of l) expect(a + c - 1).toBeCloseTo(0);
    expect(lineInSquare(1, 1, 5)).toBeNull();
    expect(lineInSquare(0, 0, 1)).toBeNull();
  });
});
