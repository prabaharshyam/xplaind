import { describe, expect, it } from "vitest";
import { previousScores, summarise, type SavedRow, type SavedSummary } from "./reports";

const s = (id: string, questions: { id: string; score: number }[]): SavedSummary => ({ id, at: "", pathId: "ai-engineer", trial: false, score: 50, verdict: "Lean hire", questions });

describe("saved interview reports (VI-24, VI-26)", () => {
  it("summarises a report to its verdict and answered questions", () => {
    const row = {
      id: "r1",
      created_at: "2026-11-30T10:00:00Z",
      path_id: "ai-engineer",
      trial: true,
      score: 62,
      report: { verdict: { label: "Lean hire" }, questions: [{ questionId: "q1", answered: true, score: 3 }, { questionId: "q2", answered: false, score: 0 }] },
    } as unknown as SavedRow;
    expect(summarise(row)).toEqual({ id: "r1", at: "2026-11-30T10:00:00Z", pathId: "ai-engineer", trial: true, score: 62, verdict: "Lean hire", questions: [{ id: "q1", score: 3 }] });
  });

  it("finds the latest earlier score for each question, skipping the current report", () => {
    const history = [s("now", [{ id: "q1", score: 4 }]), s("b", [{ id: "q1", score: 2 }]), s("a", [{ id: "q1", score: 1 }, { id: "q2", score: 3 }])];
    expect(previousScores(history, "now", ["q1", "q2", "q3"])).toEqual({ q1: 2, q2: 3 });
    expect(previousScores([], null, ["q1"])).toEqual({});
  });
});
