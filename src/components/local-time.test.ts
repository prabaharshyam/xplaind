import { describe, expect, it } from "vitest";
import { localTimeOf } from "./local-time";

describe("localTimeOf (GL-1)", () => {
  it("shows a fixed UTC time of day in the learner's own zone", () => {
    expect(localTimeOf("18:30", "en-US", "Asia/Kolkata")).toBe("12:00 AM"); // the daily reset is midnight India time
    expect(localTimeOf("18:30", "en-US", "America/New_York")).toBe("1:30 PM");
    expect(localTimeOf("02:00", "en-GB", "Europe/London")).toBe("2:00");
    expect(localTimeOf("02:00", "en-US", "Asia/Kolkata")).toBe("7:30 AM"); // the prep email
  });
});
