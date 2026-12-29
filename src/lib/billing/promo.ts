// PAY-9: promo codes. Pure parts (normalising a code, pricing a discount) and the one database check
// the order route needs. Codes live only in the database (the repository is public).
import type { SupabaseClient } from "@supabase/supabase-js";
import { PLANS, type PlanId, passIsActive } from "./plans";

/** What a learner typed, as stored: trimmed, lower case, letters and digits only. Null if it cannot be a code. */
export function normaliseCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const c = raw.trim().toLowerCase();
  return /^[a-z0-9]{3,32}$/.test(c) ? c : null;
}

/** The price after a percentage off, in whole paise. 100% is free. Pure. */
export const discountedPaise = (paise: number, percentOff: number): number =>
  percentOff >= 100 ? 0 : Math.round((paise * (100 - Math.max(0, percentOff))) / 100);

/** "the 30-day pass", or several joined with "or", from a code's plan_ids (PAY-9). */
function passNames(ids: unknown): string {
  const names = (Array.isArray(ids) ? ids : []).flatMap((id) => (id in PLANS ? [`the ${PLANS[id as PlanId].name}`] : []));
  return names.length ? names.join(" or ") : "certain passes";
}

/** `planId` is the pass the code starts: the one asked for, or the beta pass (PAY-34). */
export type PromoCheck = { ok: true; code: string; percentOff: number; planId: PlanId } | { ok: false; reason: string };

/** Whether this account may use this code on this plan now. Service role only. */
export async function checkPromo(admin: SupabaseClient, rawCode: unknown, planId: PlanId, userId: string, now = new Date()): Promise<PromoCheck> {
  const code = normaliseCode(rawCode);
  if (!code) return { ok: false, reason: "That promo code is not valid." };
  const { data: promo } = await admin.from("promo_codes").select("code, percent_off, plan_ids, active, expires_at").eq("code", code).maybeSingle();
  if (!promo || !promo.active) return { ok: false, reason: "That promo code is not valid." };
  if (promo.expires_at && new Date(promo.expires_at).getTime() <= now.getTime()) return { ok: false, reason: "That promo code has expired." };
  // PAY-34: a beta code is typed in the 30-day pass's window and starts the free 3-day beta pass instead.
  const beta = planId === "pass_month" && Array.isArray(promo.plan_ids) && promo.plan_ids.includes("pass_beta");
  if (!beta && (!Array.isArray(promo.plan_ids) || !promo.plan_ids.includes(planId))) return { ok: false, reason: `That promo code works only on ${passNames(promo.plan_ids)}.` };
  const { data: used } = await admin.from("promo_redemptions").select("code").eq("user_id", userId).eq("code", code).maybeSingle();
  if (used) return { ok: false, reason: "You have already used this promo code." };
  if (beta) {
    // A running pass keeps its own name and AI allowance, so the beta pass never replaces one.
    const { data: pass } = await admin.from("entitlements").select("valid_until").eq("user_id", userId).maybeSingle();
    if (passIsActive(pass?.valid_until, now.getTime())) return { ok: false, reason: "You already have Pro, so you do not need this code yet." };
    return { ok: true, code, percentOff: 100, planId: "pass_beta" };
  }
  return { ok: true, code, percentOff: promo.percent_off, planId };
}
