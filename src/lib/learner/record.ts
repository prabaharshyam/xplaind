// PF-1, CT-1: a learner's record, read by the server (service role) for the public profile, the
// certificate check and Settings. Only aggregates and titles; never answers or write-ups.
import type { SupabaseClient } from "@supabase/supabase-js";
import { type DoneHow, eligibility, type Eligibility } from "@/lib/certificates";
import { getPaths, getProjects, stagesWithGuide } from "@/lib/content";
import { lessonsByPath } from "@/lib/content/paths";
import { interviewProofs, type InterviewProof, type ProjectProof, projectProofs } from "./proof";
import { readiness } from "@/lib/interview/readiness";

export type RoleRecord = { pathId: string; name: string; done: number; total: number; readiness: number | null; eligibility: Eligibility; certificateId: string | null };
export type LearnerRecord = { roles: RoleRecord[]; projects: ProjectProof[]; interviews: InterviewProof[]; certificates: { id: string; pathId: string; issuedAt: string }[] };

export async function learnerRecord(admin: SupabaseClient, userId: string): Promise<LearnerRecord> {
  const [{ data: stops }, { data: reviews }, { data: links }, { data: scores }, { data: certs }, { data: reports }] = await Promise.all([
    admin.from("stop_progress").select("stop_id, status, done_how").eq("user_id", userId),
    // CT-2: a submitted project link counts; a project that passed the old AI review (PR-1) still counts too.
    admin.from("project_reviews").select("project_id, score, reviewed_at").eq("user_id", userId).eq("passed", true),
    admin.from("project_submissions").select("project_id, url, submitted_at").eq("user_id", userId),
    admin.from("interview_readiness").select("path_id, score").eq("user_id", userId).order("taken_at", { ascending: false }).limit(200),
    admin.from("certificates").select("id, path_id, issued_at").eq("user_id", userId),
    admin.from("interview_reports").select("id, path_id, created_at, report, shared").eq("user_id", userId).eq("shared", true).order("created_at", { ascending: false }).limit(5),
  ]);
  const done = new Map<string, DoneHow>((stops ?? []).filter((s) => s.status === "done").map((s) => [s.stop_id, (s.done_how ?? null) as DoneHow]));
  const built = new Set<string>([...(reviews ?? []), ...(links ?? [])].map((r) => r.project_id as string));
  const byPathScores = new Map<string, number[]>();
  for (const s of scores ?? []) byPathScores.set(s.path_id, [...(byPathScores.get(s.path_id) ?? []), s.score]);
  const lessons = lessonsByPath();
  const projects = getProjects();
  const certByPath = new Map((certs ?? []).map((c) => [c.path_id, c.id]));

  const roles = getPaths().flatMap((p) => {
    const ids = (lessons[p.id] ?? []).map((l) => l.id);
    const pathProjects = projects.filter((pr) => stagesWithGuide(pr.id).some((s) => s.path.id === p.id)).map((pr) => pr.id);
    const e = eligibility(ids, done, built, pathProjects);
    const r = readiness(byPathScores.get(p.id) ?? []);
    if (e.lessonsDone === 0 && !r && !certByPath.has(p.id)) return [];
    return [{ pathId: p.id, name: p.name, done: e.lessonsDone, total: e.lessonsTotal, readiness: r?.score ?? null, eligibility: e, certificateId: certByPath.get(p.id) ?? null }];
  });
  const titles = new Map(projects.map((p) => [p.id, p.title]));
  return {
    roles,
    projects: projectProofs(links ?? [], reviews ?? [], (id) => titles.get(id) ?? id),
    interviews: interviewProofs(reports ?? []),
    certificates: (certs ?? []).map((c) => ({ id: c.id, pathId: c.path_id, issuedAt: c.issued_at })),
  };
}
