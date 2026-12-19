import { describe, expect, it } from "vitest";
import { communicationScore, verdictFor, voiceScore } from "@/lib/ai/voice-interview";
import { getSampleReport } from "./index";

// AQ-2: the sample report is hand-written, so check that its numbers are ones the real scoring could produce.
describe("the sample interview report", () => {
  const sample = getSampleReport();
  it("is there", () => expect(sample).not.toBeNull());
  const r = sample!.report;
  it("has a score that follows the real formula, and the verdict that score gives", () => {
    expect(communicationScore(r.communication.structure, r.communication.clarity, r.communication.fillers.perMinute)).toBe(r.communication.score);
    expect(voiceScore(r.questions, r.communication.score)).toBe(r.score);
    expect(r.verdict.key).toBe(verdictFor(r.score));
  });
  it("has each question's coverage match its key points", () => {
    for (const q of r.questions) expect(q.coverage).toBe(Math.round((q.points.filter((p) => p.covered).length / q.points.length) * 100));
  });
  it("links a lesson for each fix", () => {
    expect(Object.keys(sample!.lessons).length).toBeGreaterThanOrEqual(r.improvements.length);
  });
});
