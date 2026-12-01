import { describe, expect, it } from "vitest";
import { roughly, switchPlan } from "./switch";

describe("a plan into AI from the current field (SW-1)", () => {
  const lessons = {
    mlops: [
      { id: "linux", hours: 2 },
      { id: "python", hours: 4 },
      { id: "docker", hours: 3 },
    ],
  };
  it("skips what the field knows and estimates weeks at the learner's hours", () => {
    const [p] = switchPlan([{ pathId: "mlops", why: "fits" }], ["linux"], lessons, 5);
    expect(p).toEqual({ pathId: "mlops", why: "fits", lessons: 3, skipped: 1, hours: 7, weeks: 2 });
  });
  it("leaves out roles with no roadmap and never divides by zero", () => {
    expect(switchPlan([{ pathId: "missing", why: "" }], [], lessons, 5)).toEqual([]);
    expect(switchPlan([{ pathId: "mlops", why: "" }], [], lessons, 0)[0].weeks).toBe(9);
  });
  it("says the time in plain words", () => {
    expect(roughly(1)).toBe("about a week");
    expect(roughly(6)).toBe("about 6 weeks");
    expect(roughly(26)).toBe("about 6 months");
  });
});
