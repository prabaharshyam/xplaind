// PF-4 (2026-12-28, site audit): the proof a public profile leads with: projects with their links, and the skill scores
// of mock interviews the learner chose to share. Pure, for tests. Never answers, quotes, feedback or a failed check.
import type { VoiceReport } from "@/lib/ai/voice-interview";
import { shareCard, type ShareCard } from "@/lib/interview/share";

/**
 * Links and interviews appear only when they were added after Settings, the project page and the share button began to
 * say a public profile shows them. Anything older stays as it was: a project's title, and no interview.
 */
export const SHOWN_FROM = "2026-12-29T06:00:00+05:30";
/** How many shared interviews a profile lists. */
const MAX_INTERVIEWS = 5;

export type ProjectProof = { id: string; title: string; url: string | null; on: string | null; score: number | null };
export type InterviewProof = { id: string; pathId: string; on: string; card: ShareCard };

type Submission = { project_id: string; url: string; submitted_at: string };
type Review = { project_id: string; score: number; reviewed_at: string };
type Report = { id: string; path_id: string; created_at: string; report: unknown; shared: boolean };

const fresh = (at: string) => Date.parse(at) >= Date.parse(SHOWN_FROM);
const safeLink = (url: string) => (/^https:\/\/[^\s"'<>]+$/.test(url) ? url : null);

/** Every project with a link or a passed check, newest link first. `reviews` holds passed checks only. */
export function projectProofs(submissions: Submission[], reviews: Review[], titleOf: (id: string) => string): ProjectProof[] {
  const best = new Map<string, number>();
  for (const r of reviews) if (fresh(r.reviewed_at)) best.set(r.project_id, Math.max(best.get(r.project_id) ?? 0, r.score));
  const linked = new Map(submissions.map((s) => [s.project_id, s]));
  return [...new Set([...submissions, ...reviews].map((r) => r.project_id))]
    .map((id) => {
      const s = linked.get(id);
      const show = s && fresh(s.submitted_at);
      return { id, title: titleOf(id), url: show ? safeLink(s.url) : null, on: show ? s.submitted_at : null, score: best.get(id) ?? null };
    })
    .sort((a, b) => (b.on ?? "").localeCompare(a.on ?? ""));
}

export function interviewProofs(reports: Report[]): InterviewProof[] {
  return reports
    .filter((r) => r.shared && fresh(r.created_at))
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, MAX_INTERVIEWS)
    .map((r) => ({ id: r.id, pathId: r.path_id, on: r.created_at, card: shareCard(r.report as VoiceReport) }));
}
