// AN-1 (2026-11-14, owner request): the purchase funnel, counted. One number per event per day in
// funnel_daily; no user id, no device id, no cookie. The owner reads it in the Supabase SQL editor.
import type { SupabaseClient } from "@supabase/supabase-js";

// PS-6 (2026-11-29): the three counts the positioning plan is judged by: free interviews finished, resume
// checks run and clicks from the free interview's report to pricing.
export const FUNNEL_EVENTS = ["signup", "first_lesson", "ai_trial_used", "pricing_view", "checkout_start", "purchase", "referral_visit", "interview_trial_done", "resume_check", "trial_upgrade_click", "interview_started", "interview_mic_blocked", "interview_answered", "interview_report", "sprint_view", "sprint_join", "sprint_checkin", "sprint_ship", "sprint_defend", "proof_share"] as const;
export type FunnelEvent = (typeof FUNNEL_EVENTS)[number];
/** Events the browser may report; the rest are counted on the server where they happen. */
// VI-25: the AI interview steps, so we can see where learners leave before the report.
// SP-9: the sprint page view and a proof shared to LinkedIn happen in the browser.
export const BROWSER_EVENTS: readonly FunnelEvent[] = ["first_lesson", "pricing_view", "trial_upgrade_click", "interview_started", "interview_mic_blocked", "interview_answered", "sprint_view", "proof_share"];

export const isBrowserEvent = (v: unknown): v is FunnelEvent => typeof v === "string" && (BROWSER_EVENTS as readonly string[]).includes(v);

/** Adds one to today's count. Never throws: counting must not break the thing being counted. */
export async function bump(admin: SupabaseClient | null, event: FunnelEvent): Promise<void> {
  if (!admin) return;
  await admin.rpc("funnel_bump", { p_event: event }).then(
    () => undefined,
    () => undefined,
  );
}
