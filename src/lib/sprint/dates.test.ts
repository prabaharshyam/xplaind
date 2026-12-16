import { describe, expect, it } from "vitest";
import { addDays, isActive, sprintEnd, sprintLabel, sprintPhase } from "./dates";

describe("Proof Sprint dates (SP-1)", () => {
  it("ends the build weeks 28 days after the start, across month and year ends", () => {
    expect(sprintEnd("2026-12-16")).toBe("2027-01-12");
    expect(sprintEnd("2027-02-01")).toBe("2027-02-28");
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
  });

  it("says where a sprint stands, counting from the day the learner joined", () => {
    expect(sprintPhase("2026-12-16", "2026-12-16")).toEqual({ kind: "build", week: 1, day: 1 });
    expect(sprintPhase("2026-12-16", "2026-12-23")).toEqual({ kind: "build", week: 2, day: 8 });
    expect(sprintPhase("2026-12-16", "2027-01-12")).toEqual({ kind: "build", week: 4, day: 28 });
    expect(sprintPhase("2026-12-16", "2027-01-13")).toEqual({ kind: "defend", daysLeft: 14 });
    expect(sprintPhase("2026-12-16", "2027-01-27")).toEqual({ kind: "over" });
    expect(sprintPhase("2026-12-17", "2026-12-16")).toEqual({ kind: "build", week: 1, day: 1 });
  });

  it("knows when a learner may start another sprint", () => {
    expect(isActive("2026-12-16", "2027-01-26")).toBe(true);
    expect(isActive("2026-12-16", "2027-01-27")).toBe(false);
  });

  it("reads a date aloud", () => {
    expect(sprintLabel("2027-01-04")).toBe("Monday 4 January 2027");
  });
});
