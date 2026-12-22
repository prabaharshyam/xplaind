// VI-4: the scored report for an AI voice interview, on the main model. Kept: one interview_readiness row
// (the score out of 100, how many questions were answered, the role), so the role's readiness (IR-1) counts
// voice interviews too, and since VI-24 the report itself (which quotes the learner's answers) in the
// learner's account until they delete it. Never the transcript or the audio. SP-6: a sprint project
// defence also records which project it defended, for the proof page.
import { json, problem } from "@/lib/account/http";
import { body } from "@/lib/ai/route";
import { runAi } from "@/lib/ai/run";
import { routeDeadline } from "@/lib/ai/budget";
import { voiceAccess } from "@/lib/ai/voice-access";
import { TRIAL_QUESTIONS, VOICE_BURST, VoiceReportRequest, buildVoiceReport, voiceReportPrompt, type AskedItem } from "@/lib/ai/voice-interview";
import { getPaths } from "@/lib/content";
import { interviewFrom } from "@/lib/ai/voice-plan-server";
import { readiness } from "@/lib/interview/readiness";
import { bump } from "@/lib/funnel";
import { currentUser, userClient } from "@/lib/supabase/server";

export const maxDuration = 120;

export async function POST(request: Request) {
  const deadline = routeDeadline(maxDuration); // CO-6: the AI call gets only the time left
  const access = await voiceAccess();
  if (access instanceof Response) return access;
  const req = await body(request, VoiceReportRequest, 120_000);
  if (req instanceof Response) return req;
  const { plan, ctx, find } = interviewFrom(req);
  const items = req.items.map((it) => ({ q: find(it.questionId), exchanges: it.exchanges }));
  if (items.some((x) => !x.q)) return problem(400, "Unknown question.");
  const asked = items as AskedItem[];
  if (!asked.some((it) => it.exchanges.some((e) => e.answer.trim()))) return problem(400, "Answer at least one question to get a report.");

  // VI-13: the free interview's report is its own allowance (one, plus a retry if it fails), so turns used
  // on an abandoned try never take it away.
  if (access.trial) {
    // SP-6: the sprint project defence is the one plan a free account may use, still with 2 questions.
    if (req.items.length > TRIAL_QUESTIONS || (plan && !plan.project)) return problem(400, `The free AI interview has ${TRIAL_QUESTIONS} questions.`);
  }
  const out = await runAi({ deadline, kind: access.trial ? "voice_trial" : "voice", model: "main", caller: access.who, ...voiceReportPrompt(asked, ctx), maxTokens: 12_000, effort: "low", burst: VOICE_BURST });
  if (out instanceof Response) return out;
  const report = buildVoiceReport(out.data, asked);

  let ready = null;
  let reportId: string | null = null;
  const wanted = plan?.pathId ?? req.setup?.pathId ?? req.pathId;
  const pathId = wanted && getPaths().some((p) => p.id === wanted) ? wanted : "any";
  const client = await userClient();
  const user = client ? await currentUser(client) : null;
  if (user && report.answered > 0) {
    await access.admin.from("interview_readiness").insert({ user_id: user.id, path_id: pathId, score: report.score, answered: report.answered });
    const { data } = await access.admin
      .from("interview_readiness")
      .select("score")
      .eq("user_id", user.id)
      .eq("path_id", pathId)
      .order("taken_at", { ascending: false })
      .limit(6);
    ready = readiness((data ?? []).map((r) => r.score as number));
    // VI-24: saved to the account, so it can be reopened and an answer practised again.
    const saved = await access.admin.from("interview_reports").insert({ user_id: user.id, path_id: pathId, trial: access.trial, score: report.score, report, ...(plan?.project ? { project_id: plan.project.id } : {}) }).select("id").single();
    if (saved.error) console.error(`interview_reports insert failed: ${saved.error.message}`);
    else reportId = saved.data.id as string;
  }
  await bump(access.admin, "interview_report"); // VI-25
  if (plan?.project && !plan.project.review) await bump(access.admin, "sprint_defend"); // SP-9: one per defence report
  return json({ report, readiness: ready, pathId, trial: access.trial, reportId });
}
