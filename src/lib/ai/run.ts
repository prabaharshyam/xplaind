// Every AI call goes through runAi. Node only. In order: the feature is on, who is
// asking (a signed-in learner with a confirmed 18+ profile, or since SU-5 a visitor
// without an account, counted by a daily-rotating hash), a burst limit, the daily
// and monthly caps (CO-1), the call itself with the output checked against a Zod
// schema (SC-5), then the tokens and cost are written to the usage table.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import { json, problem, rateLimit } from "@/lib/account/http";
import { proOpen } from "@/lib/billing/config";
import { accountsEnabled } from "@/lib/supabase/config";
import { serviceClient } from "@/lib/supabase/server";
import { todayInIST } from "@/lib/dates";
import {
  type AiKind,
  costUsd,
  LIMIT_MESSAGE,
  modelFor,
  monthStart,
  offersFallback,
  tokenUses,
} from "./limits";
import { aiSettings } from "./settings";
import { proAllowanceUsed } from "./allowance";
import { type Caller, aiCaller, allowanceToday, limitFor, onTrial } from "./who";
import { bump } from "@/lib/funnel";
import { modelTimeout } from "./budget";
import type { Tier } from "@/lib/billing/plans";

/** Effectively no site-wide cap for Pro calls; the kill switch still stops everything. */
const PRO_MONTH_CAP_USD = 1_000_000;

export type AiRequest<S extends z.ZodType> = {
  kind: AiKind;
  system: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  schema: S;
  maxTokens: number;
  effort: "low" | "medium" | "high";
  /** Calls allowed per minute for this learner across every tool. Default 6; reading picture pages (MB-12) needs more. */
  burst?: number;
  /** Which model to use, when a feature needs both (VI-3). Default: by kind, see modelFor. */
  model?: "fast" | "main";
  /** VI-8: the caller when the route already looked it up, so a turn makes one account lookup, not two. */
  caller?: Caller;
  /** VI-10: a separate per-minute limit for frequent tiny calls, so they never use up the main one. */
  rateKey?: string;
  /** CO-6: when the route must have answered (routeDeadline(maxDuration) at the top of its handler). The model call
   * gets only the time left, so Vercel never cuts it off mid-answer. Without it the call may take 110 s. */
  deadline?: number;
};

/** CO-6: the answer when the route's time ran out before or during the model call. */
const TOO_SLOW = "That took too long to answer. Please try again, or ask for something shorter.";

/** Runs one guarded call. Returns the checked output, or a Response to send back as is. */
export async function runAi<S extends z.ZodType>(
  req: AiRequest<S>,
): Promise<{ data: z.infer<S>; tier: Tier } | Response> {
  const settings = aiSettings();
  if (!settings) return problem(503, LIMIT_MESSAGE.off);

  const admin = serviceClient();
  if (!admin) return problem(503, LIMIT_MESSAGE.off);
  const who = req.caller ?? (await aiCaller(admin));

  const burst = await rateLimit(admin, req.rateKey ? `ai:${who.id}:${req.rateKey}` : `ai:${who.id}`, 60, req.burst ?? 6);
  if (burst) return burst;

  // CO-6: with too little time left the call could not finish; stop before a use is reserved or anything is spent.
  if (modelTimeout(req.deadline, Date.now()) === null) return problem(504, TOO_SLOW);

  const day = todayInIST();
  const monthCap =
    who.tier === "pro" ? PRO_MONTH_CAP_USD : settings.monthlyCapUsd;
  // AG-1 (owner decision, 2026-11-10): once sign-ups are open, AI needs an account; nothing is spent on guests.
  // While sign-ups are on hold (SU-4) nobody can sign in, so guests keep their per-feature limits (SU-5).
  if (who.guest && accountsEnabled())
    return json({ error: LIMIT_MESSAGE.signin, signin: true }, 401);
  // PAY-13: a learner with a pass may spend up to their pass's AI allowance over any 30 days.
  if (who.tier === "pro" && (await proAllowanceUsed(admin, who.id, day)))
    return problem(429, LIMIT_MESSAGE.allowance);
  const { data: verdict, error } = await admin.rpc(
    who.guest ? "ai_reserve_guest" : "ai_reserve",
    {
      ...(who.guest ? { p_visitor: who.id } : { p_user: who.id }),
      p_kind: req.kind,
      p_day: day,
      p_month_start: monthStart(day),
      p_daily_max: who.guest ? limitFor(req.kind, who) : await allowanceToday(admin, who, req.kind, day),
      // PAY-1: a learner with a pass is bounded by their own daily limits, not the site's free monthly cap.
      p_month_cap_usd: monthCap,
    },
  );
  // Fail closed: if the guard cannot be checked, no money is spent.
  if (error)
    return problem(
      503,
      "AI is not available right now. Please try again later.",
    );
  if (verdict === "signin")
    return json({ error: LIMIT_MESSAGE.signin, signin: true }, 401);
  // PAY-7: a free account's one-time trial of this feature is used up; Pro unlocks it.
  if (verdict === "day" && onTrial(who, req.kind))
    return json({ error: req.kind === "resume" ? LIMIT_MESSAGE.trialResume : LIMIT_MESSAGE.trial, upgrade: "/pricing" }, 429);
  // PAY-4: when a pass would give more today, say so, and the browser offers the pricing page.
  if (verdict === "day" && proOpen() && who.tier !== "pro")
    return json({ error: LIMIT_MESSAGE.dayUpgrade, upgrade: "/pricing" }, 429);
  if (verdict === "day" || verdict === "month")
    return problem(429, LIMIT_MESSAGE[verdict as "day" | "month"]);
  // AN-1: a free account using one of its trial turns, counted without identifying anyone.
  // VI-13: the free AI interview counts once (its report), not once per follow-up or end-of-answer check.
  if (onTrial(who) && (req.kind === "voice_trial" || !req.kind.startsWith("voice"))) await bump(admin, "ai_trial_used");
  // PS-6: the free interview's report, and every resume check by anyone.
  if (onTrial(who) && req.kind === "voice_trial") await bump(admin, "interview_trial_done");
  if (req.kind === "resume") await bump(admin, "resume_check");
  // CO-10: without a pass the tutor runs on the fast model. On the main one a question costs about 6 US cents, so a busy
  // day of free questions could use up the monthly cap and stop every free AI tool, the mock interview included.
  const freeTutor = req.kind === "tutor" && who.tier !== "pro";
  const model = modelFor(req.kind, settings.model, settings.fastModel, req.model ?? (freeTutor ? "fast" : undefined));

  // CO-6: the call, and its one retry, end when the route's time is up (less a margin to record and reply).
  const timeout = modelTimeout(req.deadline, Date.now());
  if (timeout === null) return problem(504, TOO_SLOW);
  const client = new Anthropic({
    apiKey: settings.apiKey,
    maxRetries: 1,
    timeout,
  });
  // create, not parse: the usage must be recorded even when the output fails the schema.
  let response: Anthropic.Beta.BetaMessage;
  try {
    response = await client.beta.messages.create({
      model,
      max_tokens: req.maxTokens,
      system: req.system,
      messages: req.messages,
      output_config: {
        effort: req.effort,
        format: betaZodOutputFormat(req.schema),
      },
      // A refused request is retried once on a fallback model the API picks (larger models only).
      ...(offersFallback(model)
        ? {
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default" as const,
          }
        : {}),
    }, { signal: AbortSignal.timeout(timeout) });
  } catch (e) {
    // CO-6: out of time (the attempt timed out, or the retry would have run past the route's limit).
    if (e instanceof Anthropic.APIConnectionTimeoutError || e instanceof Anthropic.APIUserAbortError)
      return problem(504, TOO_SLOW);
    // CO-8: say why in the server log. The voice interview carries on without the model, so an account problem
    // (no credit, a dead key) would otherwise stay hidden until the report fails. No learner text is logged.
    const api = e instanceof Anthropic.APIError ? e : null;
    console.error(`AI call failed: kind=${req.kind} model=${model} status=${api?.status ?? "none"} request=${api?.requestID ?? "none"} ${e instanceof Error ? e.message.slice(0, 300) : "unknown error"}`);
    if (
      e instanceof Anthropic.RateLimitError ||
      e instanceof Anthropic.InternalServerError ||
      e instanceof Anthropic.APIConnectionError
    ) {
      return problem(
        503,
        "The AI service is busy. Please try again in a minute.",
      );
    }
    if (e instanceof Anthropic.APIError)
      return problem(
        502,
        "The AI service could not answer that. Please try again.",
      );
    return problem(
      502,
      "Something went wrong with that answer. Please try again.",
    );
  }

  const uses = tokenUses(response.usage, model);
  // CO-1: supabase-js returns errors instead of throwing, so a failed record must be logged here, or spend
  // goes uncounted and the monthly cap never triggers (it did, silently, until 20 Nov 2026).
  const { error: recordError } = await admin.rpc(who.guest ? "ai_record_guest" : "ai_record", {
    ...(who.guest ? { p_visitor: who.id } : { p_user: who.id }),
    p_kind: req.kind,
    p_day: day,
    p_tokens_in: uses.reduce((n, u) => n + u.input, 0),
    p_tokens_out: uses.reduce((n, u) => n + u.output, 0),
    p_cost_usd: costUsd(uses),
  });
  if (recordError) console.error(`ai_record failed for ${req.kind}: ${recordError.message}`);

  if (response.stop_reason === "refusal")
    return problem(
      422,
      "That request could not be answered. Try asking it a different way.",
    );
  const text = response.content
    .flatMap((b) => (b.type === "text" ? [b.text] : []))
    .join("");
  const checked = req.schema.safeParse(safeJson(text));
  if (!checked?.success)
    return problem(502, "The answer came back incomplete. Please try again.");
  return { data: checked.data, tier: who.tier };
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
