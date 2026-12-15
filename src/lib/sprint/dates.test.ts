import { describe, expect, it } from "vitest";
import { canJoin, firstMonday, joinableSprint, sprintLabel, sprintPhase } from "./dates";

describe("Proof Sprint dates (SP-1)", () => {
  it("finds the first Monday of a month", () => {
    expect(firstMonday(2027, 1)).toBe("2027-01-04");
    expect(firstMonday(2027, 2)).toBe("2027-02-01");
    expect(firstMonday(2026, 6)).toBe("2026-06-01");
    expect(firstMonday(2027, 3)).toBe("2027-03-01");
  });

  it("joins the next sprint, or the current one in its first week", () => {
    expect(joinableSprint("2026-12-15")).toBe("2027-01-04");
    expect(joinableSprint("2027-01-04")).toBe("2027-01-04");
    expect(joinableSprint("2027-01-10")).toBe("2027-01-04");
    expect(joinableSprint("2027-01-11")).toBe("2027-02-01");
    expect(joinableSprint("2027-01-02")).toBe("2027-01-04");
    expect(canJoin("2027-01-04", "2027-01-10")).toBe(true);
    expect(canJoin("2027-01-04", "2027-01-11")).toBe(false);
    expect(canJoin("2027-02-01", "2026-12-15")).toBe(false);
  });

  it("says where a sprint stands", () => {
    expect(sprintPhase("2027-01-04", "2026-12-15")).toEqual({ kind: "before", daysToStart: 20 });
    expect(sprintPhase("2027-01-04", "2027-01-04")).toEqual({ kind: "build", week: 1, day: 1 });
    expect(sprintPhase("2027-01-04", "2027-01-11")).toEqual({ kind: "build", week: 2, day: 8 });
    expect(sprintPhase("2027-01-04", "2027-01-31")).toEqual({ kind: "build", week: 4, day: 28 });
    expect(sprintPhase("2027-01-04", "2027-02-01")).toEqual({ kind: "defend", daysLeft: 14 });
    expect(sprintPhase("2027-01-04", "2027-02-15")).toEqual({ kind: "over" });
  });

  it("reads the date aloud", () => {
    expect(sprintLabel("2027-01-04")).toBe("Monday 4 January 2027");
  });
});
