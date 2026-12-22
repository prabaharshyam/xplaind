import { describe, expect, it } from "vitest";
import { LATER_MS, type RenewalNote, endsAt, lastDay, reminderDue, reminderWords, shouldAsk } from "./renewal";

/** Local times, as a learner's device sees them. */
const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute).getTime();
const until = (day: number, hour: number, minute = 0) => new Date(at(day, hour, minute)).toISOString();
const END = until(25, 22, 15);

describe("the last three days of a pass (PAY-26)", () => {
  it("counts the learner's own days: third last, second last, last", () => {
    expect(lastDay(END, at(22, 23))).toBeNull();
    expect(lastDay(END, at(23, 0, 1))).toBe(3);
    expect(lastDay(END, at(24, 12))).toBe(2);
    expect(lastDay(END, at(25, 9))).toBe(1);
  });
  it("is over once the pass has ended, and never starts without one", () => {
    expect(lastDay(END, at(25, 22, 15))).toBeNull();
    expect(lastDay(null, at(25, 9))).toBeNull();
    expect(lastDay("not a date", at(25, 9))).toBeNull();
  });
  it("treats the evening before as the last day when a pass ends after midnight", () => {
    const early = until(25, 0, 30);
    expect(lastDay(early, at(22, 9))).toBe(3);
    expect(lastDay(early, at(24, 9))).toBe(1);
    expect(lastDay(early, at(25, 0, 10))).toBe(1);
    expect(endsAt(early, at(24, 9), "en-GB")).toBe("tomorrow, 0:30");
  });
  it("says today, tomorrow or the date, and never that a pass renews itself", () => {
    expect(endsAt(END, at(23, 9), "en-GB")).toBe("Friday 25 December, 22:15");
    expect(endsAt(END, at(24, 9), "en-GB")).toBe("tomorrow, 22:15");
    expect(endsAt(END, at(25, 9), "en-GB")).toBe("today, 22:15");
    const all = ([3, 2, 1] as const).map((d) => reminderWords(d, END, at(26 - d, 9), "en-GB"));
    expect(new Set(all.map((w) => w.title)).size).toBe(3);
    for (const w of all) {
      expect(w.text).toContain("22:15");
      expect(w.text).not.toMatch(/hurry|last chance|don't miss|expire|lose access|!/i);
    }
  });
});

describe("when the reminder shows (PAY-26)", () => {
  const note = (shown?: RenewalNote["shown"], end = END): RenewalNote => ({ until: end, asked: at(24, 8), shown });
  it("shows once on each day", () => {
    expect(reminderDue(note(), at(24, 9))).toBe(2);
    expect(reminderDue(note({ until: END, day: 2, again: null }), at(24, 20))).toBeNull();
    expect(reminderDue(note({ until: END, day: 2, again: null }), at(25, 9))).toBe(1);
  });
  it("comes back after Remind me later, not before", () => {
    const again = at(24, 9) + LATER_MS;
    expect(reminderDue(note({ until: END, day: 2, again }), again - 1)).toBeNull();
    expect(reminderDue(note({ until: END, day: 2, again }), again)).toBe(2);
  });
  it("stops as soon as a new pass has added its days", () => {
    expect(reminderDue(note({ until: END, day: 3, again: null }, until(31, 22)), at(24, 9))).toBeNull();
  });
  it("asks the server once a day, and again just before showing", () => {
    const far: RenewalNote = { until: until(31, 22), asked: at(24, 8) };
    expect(shouldAsk(null, at(24, 9))).toBe(true);
    expect(shouldAsk(far, at(24, 20))).toBe(false);
    expect(shouldAsk(far, at(25, 1))).toBe(true);
    expect(shouldAsk(note(), at(24, 9))).toBe(true);
    expect(shouldAsk(note({ until: END, day: 2, again: null }), at(24, 20))).toBe(false);
  });
});
