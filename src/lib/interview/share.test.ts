import { describe, expect, it } from "vitest";
import type { VoiceReport } from "@/lib/ai/voice-interview";
import { shareCard } from "./share";

describe("the shared score card (VI-32)", () => {
  it("keeps the scores and drops everything the learner said", () => {
    const report = {
      score: 71,
      answered: 3,
      verdict: { key: "hire", label: "Hire", reason: "They said 'we used top 5 chunks'." },
      competencies: [{ name: "Retrieval design", score: 4, evidence: ["we used top 5 chunks"], note: "Clear." }],
      summary: "Private summary",
    } as unknown as VoiceReport;
    const card = shareCard(report);
    expect(card).toEqual({ score: 71, verdict: "Hire", answered: 3, skills: [{ name: "Retrieval design", score: 4 }] });
    expect(JSON.stringify(card)).not.toMatch(/top 5 chunks|Private summary|Clear/);
  });
});
