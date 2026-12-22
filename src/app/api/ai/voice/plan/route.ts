// VI-11: plans an AI interview from a pasted job description, on the main model: the best-fitting bank
// questions plus one or two written for this job. The description is not stored; the plan goes back
// sealed, and the browser sends it with each later call.
// SP-6: or a defence of the learner's own shipped sprint project, read from their account here, never
// taken from the browser. SA-4: or a design review of a guided project, from the summary the learner pastes (their own
// words, handled as data like a write-up).
import { z } from "zod";
import { json, problem } from "@/lib/account/http";
import { body } from "@/lib/ai/route";
import { runAi } from "@/lib/ai/run";
import { routeDeadline } from "@/lib/ai/budget";
import { buildPlan, buildProjectPlan, PROJECT_QUESTIONS, ProjectPlanRequest, projectPlanPrompt, VoicePlanRequest, voicePlanPrompt, type InterviewPlan } from "@/lib/ai/interview-plan";
import { designReviewFor, projectFor, rolePaths, sealPlan } from "@/lib/ai/voice-plan-server";
import { voiceAccess, type VoiceAccess } from "@/lib/ai/voice-access";
import { JD_PRO_ONLY, TRIAL_QUESTIONS, VOICE_BURST } from "@/lib/ai/voice-interview";
import { getInterviewViews } from "@/lib/content/interview";
import { latestSprint } from "@/lib/sprint/server";
import { userClient } from "@/lib/supabase/server";

export const maxDuration = 60;

const PlanRequest = z.union([ProjectPlanRequest, VoicePlanRequest]);

export async function POST(request: Request) {
  const deadline = routeDeadline(maxDuration); // CO-6: the AI call gets only the time left
  const access = await voiceAccess();
  if (access instanceof Response) return access;
  const req = await body(request, PlanRequest, 20_000);
  if (req instanceof Response) return req;
  if ("mode" in req) return projectPlan(access, deadline, req.review);
  // VI-13: planning from a job description stays Pro, also during the free interview.
  if (access.trial) return json({ error: JD_PRO_ONLY, upgrade: "/pricing" }, 403);
  const bank = getInterviewViews();
  const paths = rolePaths();
  const out = await runAi({
    deadline,
    kind: "voice_plan",
    model: "main",
    caller: access.who,
    ...voicePlanPrompt(req, bank, paths),
    maxTokens: 3000,
    effort: "low",
    burst: VOICE_BURST,
  });
  if (out instanceof Response) return out;
  const plan = buildPlan(out.data, req, bank, paths, Math.floor(Math.random() * 2 ** 31));
  return planReply(plan, { looksLikeJd: out.data.is_job_description });
}

/**
 * SP-6: the defence of the learner's latest shipped sprint project. Pro gets 5 questions planned by the
 * main model; a free account's trial gets the first 2 of our own defence questions, with no model call.
 */
async function projectPlan(access: VoiceAccess, deadline: number, review: ProjectPlanRequest["review"]): Promise<Response> {
  if (review) {
    const found = designReviewFor(review.projectId, review.summary);
    return found ? planProject(access, deadline, found) : problem(400, "Unknown project.");
  }
  const client = await userClient();
  const sprint = client ? await latestSprint(client) : null;
  const found = sprint ? projectFor(sprint.entry) : null;
  if (!found) return json({ error: "Ship your sprint project first, then come back to defend it.", sprint: "/sprint/me" }, 409);
  return planProject(access, deadline, found);
}

async function planProject(access: VoiceAccess, deadline: number, found: NonNullable<ReturnType<typeof projectFor>>): Promise<Response> {
  if (access.trial) return planReply(buildProjectPlan(null, found.brief, TRIAL_QUESTIONS, found.path), {});
  const out = await runAi({
    deadline,
    kind: "voice_plan",
    model: "main",
    caller: access.who,
    ...projectPlanPrompt(found.brief, PROJECT_QUESTIONS),
    maxTokens: 3000,
    effort: "low",
    burst: VOICE_BURST,
  });
  if (out instanceof Response) return out;
  return planReply(buildProjectPlan(out.data, found.brief, PROJECT_QUESTIONS, found.path), {});
}

function planReply(plan: InterviewPlan, extra: Record<string, unknown>): Response {
  const byId = new Map(getInterviewViews().map((q) => [q.id, q.question]));
  return json({
    plan: sealPlan(plan),
    ...extra,
    role: plan.role,
    pathId: plan.pathId,
    focus: plan.focus,
    ...(plan.project ? { project: { id: plan.project.id, title: plan.project.title } } : {}),
    questions: plan.questionIds.map((id) => ({ id, question: byId.get(id) ?? plan.custom.find((c) => c.id === id)!.question, custom: id.startsWith("jd-") })),
  });
}
