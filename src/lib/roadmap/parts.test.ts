import { describe, expect, it } from "vitest";
import { EMPTY_PARTS, parseParts, partsOf, togglePart, weekRhythm } from "./parts";

describe("LS-6 part progress", () => {
  it("marks a part, records the day, and takes the mark back", () => {
    const one = togglePart(EMPTY_PARTS, "what-is-ai", 1, 5, "2026-12-18");
    expect(one.lessons["what-is-ai"]).toEqual({ done: [1], of: 5 });
    expect(one.days).toEqual(["2026-12-18"]);
    const back = togglePart(one, "what-is-ai", 1, 5, "2026-12-19");
    expect(back.lessons["what-is-ai"]).toBeUndefined();
    expect(back.days).toEqual(["2026-12-18"]);
  });

  it("finds the first part not done", () => {
    let s = togglePart(EMPTY_PARTS, "rag", 0, 3, "2026-12-18");
    s = togglePart(s, "rag", 2, 3, "2026-12-18");
    expect(partsOf(s, "rag", 3)).toEqual({ done: [0, 2], current: 1 });
    s = togglePart(s, "rag", 1, 3, "2026-12-18");
    expect(partsOf(s, "rag", 3).current).toBeNull();
  });

  it("drops malformed stored data", () => {
    const raw = JSON.stringify({ version: 1, lessons: { ok: { done: [0, 0, 9, -1], of: 4 }, "Bad Id": { done: [0], of: 2 }, none: { done: [], of: 2 } }, days: ["2026-12-18", "x"] });
    expect(parseParts(raw)).toEqual({ version: 1, lessons: { ok: { done: [0], of: 4 } }, days: ["2026-12-18"] });
    expect(parseParts("{")).toEqual(EMPTY_PARTS);
  });
});

describe("APP-9 week rhythm", () => {
  it("runs Monday to Sunday around today", () => {
    // 18 Dec 2026 is a Friday.
    const week = weekRhythm(["2026-12-15", "2026-12-18", "2026-12-08"], "2026-12-18");
    expect(week.map((d) => d.day)).toEqual(["2026-12-14", "2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18", "2026-12-19", "2026-12-20"]);
    expect(week.filter((d) => d.studied).map((d) => d.name)).toEqual(["Tuesday", "Friday"]);
    expect(week.find((d) => d.today)?.name).toBe("Friday");
    expect(week.filter((d) => d.future).length).toBe(2);
  });
});
