// VI-32: what a shared score card shows: the role, date, score, verdict and skill scores, and nothing the
// learner said (no quotes, notes or feedback text). Pure, for tests.
import type { VoiceReport } from "@/lib/ai/voice-interview";

export type ShareCard = { score: number; verdict: string; answered: number; skills: { name: string; score: number }[] };

export function shareCard(report: VoiceReport): ShareCard {
  return {
    score: report.score,
    verdict: report.verdict?.label ?? "",
    answered: report.answered,
    skills: (report.competencies ?? []).map((c) => ({ name: c.name, score: c.score })).slice(0, 6),
  };
}
