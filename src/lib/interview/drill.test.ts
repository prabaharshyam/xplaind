import { describe, expect, it } from "vitest";
import { drillStreak, pickDrill, type DrillQuestion } from "./drill";

const bank: DrillQuestion[] = [
  { id: "a", paths: ["genai-engineer"] },
  { id: "b", paths: ["genai-engineer"] },
  { id: "c", paths: ["ml-engineer"] },
];

describe("the daily drill (DR-1)", () => {
  it("keeps today's question once it is done", () => {
    expect(pickDrill(bank, { today: "2026-12-01", pathId: "genai-engineer", history: [{ day: "2026-12-01", questionId: "b", score: 90 }] })).toEqual({ questionId: "b", why: "today" });
  });

  it("brings a weak answer back after 1 day, then 3, then 7", () => {
    const once = [{ day: "2026-11-30", questionId: "a", score: 40 }];
    expect(pickDrill(bank, { today: "2026-12-01", pathId: null, history: once })?.why).toBe("review");
    const twice = [...once, { day: "2026-12-01", questionId: "a", score: 50 }];
    expect(pickDrill(bank, { today: "2026-12-02", pathId: null, history: twice })?.why).not.toBe("review");
    expect(pickDrill(bank, { today: "2026-12-04", pathId: null, history: twice })).toEqual({ questionId: "a", why: "review" });
  });

  it("does not bring back a strong answer", () => {
    const got = pickDrill(bank, { today: "2026-12-05", pathId: "genai-engineer", history: [{ day: "2026-12-01", questionId: "a", score: 85 }] });
    expect(got).toEqual({ questionId: "b", why: "new" });
  });

  it("starts with a beginner question, then draws from all of the role's", () => {
    const mixed: DrillQuestion[] = [...bank, { id: "easy", paths: ["genai-engineer"], basic: true }];
    for (const today of ["2026-12-01", "2026-12-02", "2026-12-03"]) expect(pickDrill(mixed, { today, pathId: "genai-engineer", history: [] })?.questionId).toBe("easy");
    expect(pickDrill(mixed, { today: "2026-12-05", pathId: "genai-engineer", history: [{ day: "2026-12-01", questionId: "easy", score: 90 }] })?.questionId).not.toBe("easy");
  });

  it("uses weak questions from reports, then new ones for the role, the same all day", () => {
    expect(pickDrill(bank, { today: "2026-12-01", pathId: "genai-engineer", history: [], weak: ["c"] })).toEqual({ questionId: "c", why: "weak" });
    const first = pickDrill(bank, { today: "2026-12-01", pathId: "genai-engineer", history: [] });
    expect(first?.why).toBe("new");
    expect(["a", "b"]).toContain(first?.questionId);
    expect(pickDrill(bank, { today: "2026-12-01", pathId: "genai-engineer", history: [] })).toEqual(first);
  });

  it("counts the streak to today, or to yesterday while today's is still to do", () => {
    const h = ["2026-11-29", "2026-11-30", "2026-12-01"].map((day) => ({ day, questionId: "a", score: 80 }));
    expect(drillStreak(h, "2026-12-01")).toBe(3);
    expect(drillStreak(h.slice(0, 2), "2026-12-01")).toBe(2);
    expect(drillStreak(h.slice(0, 1), "2026-12-01")).toBe(0);
  });
});
