// VI-24: saved AI interview reports. Pure helpers for the list and for "Practise this answer again" (VI-26):
// no database or UI imports.
import type { VoiceReport } from "@/lib/ai/voice-interview";

export type SavedRow = { id: string; created_at: string; path_id: string; trial: boolean; score: number; report: VoiceReport };
export type SavedSummary = {
  id: string;
  at: string;
  pathId: string;
  trial: boolean;
  score: number;
  verdict: string;
  /** Each answered question's id and score out of 5, for before-and-after comparisons. */
  questions: { id: string; score: number }[];
};

export function summarise(row: SavedRow): SavedSummary {
  return {
    id: row.id,
    at: row.created_at,
    pathId: row.path_id,
    trial: row.trial,
    score: row.score,
    verdict: row.report?.verdict?.label ?? "",
    questions: (row.report?.questions ?? []).filter((q) => q.answered).map((q) => ({ id: q.questionId, score: q.score })),
  };
}

/**
 * The learner's most recent earlier score for each question, from reports other than `currentId`, newest
 * first as the list comes from the server. Questions never answered before are left out.
 */
export function previousScores(history: SavedSummary[], currentId: string | null, questionIds: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const h of history) {
    if (h.id === currentId) continue;
    for (const q of h.questions) if (questionIds.includes(q.id) && !(q.id in out)) out[q.id] = q.score;
  }
  return out;
}
