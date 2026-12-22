// VI-11: reading the interview setup on the server. The sealed plan is signed with the AI key, which every
// AI interviewer route already needs. Node only.
import { getContent, getPath, getPaths, getProject, getSwitch, stagesWithGuide } from "@/lib/content";
import type { SprintEntry } from "@/lib/sprint/server";
import { asPlan, contextOf, findQuestion, PLAN_TTL_MS, designReviewBrief, projectBriefOf, type InterviewContext, type InterviewPlan, type InterviewSetup, type ProjectBrief } from "./interview-plan";
import { seal, unseal } from "./seal";
import { aiSettings } from "./settings";
import type { VoiceQuestion } from "./voice-interview";

const secret = () => aiSettings()?.apiKey ?? null;

export const sealPlan = (plan: InterviewPlan): string | null => {
  const s = secret();
  return s ? seal(plan, s, PLAN_TTL_MS) : null;
};

export const openPlan = (token: string | undefined): InterviewPlan | null => {
  const s = secret();
  return token && s ? asPlan(unseal(token, s)) : null;
};

export const voiceBank = (): Map<string, VoiceQuestion> => new Map(getContent().interview.map((x) => [x.data.id, x.data]));

export const rolePaths = () => getPaths().map((p) => ({ id: p.id, name: p.name }));

/**
 * SP-6: a shipped sprint entry's brief, and the role its defence counts towards (IR-1): the path whose
 * stage links the project's guide, else the first role for the learner's field. Null when not shipped.
 */
export function projectFor(entry: SprintEntry): { brief: ProjectBrief; path: { id: string; name: string } | null } | null {
  const brief = projectBriefOf(entry, getProject(entry.project_id));
  if (!brief) return null;
  const path = stagesWithGuide(brief.id)[0]?.path ?? getPath(getSwitch(entry.field)?.roles[0]?.path ?? "");
  return { brief, path: path ? { id: path.id, name: path.name } : null };
}

/** SA-4: the design review of a guided project, and the role whose stage links it. Null when the project has none. */
export function designReviewFor(projectId: string, summary: string): ReturnType<typeof projectFor> {
  const brief = designReviewBrief(getProject(projectId), summary);
  if (!brief) return null;
  const path = stagesWithGuide(brief.id)[0]?.path;
  return { brief, path: path ? { id: path.id, name: path.name } : null };
}

/** The plan (or null), who the interview is for, and a lookup for its questions. */
export function interviewFrom(req: { setup?: InterviewSetup; plan?: string }): {
  plan: InterviewPlan | null;
  ctx: InterviewContext;
  find: (id: string) => VoiceQuestion | null;
  /** A plan was sent but is not ours or has expired. */
  expired: boolean;
} {
  const plan = openPlan(req.plan);
  const bank = voiceBank();
  return { plan, ctx: contextOf(plan, req.setup, rolePaths()), find: (id) => findQuestion(id, bank, plan), expired: !!req.plan && !plan };
}
