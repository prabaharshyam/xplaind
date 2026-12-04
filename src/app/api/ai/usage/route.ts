// PAY-4: how many AI turns this visitor has left today for one feature, for the counter on the
// AI pages. Shown only once Pro is open; it never spends anything.
import { json } from "@/lib/account/http";
import { AI_KINDS, type AiKind } from "@/lib/ai/limits";
import { accountsEnabled } from "@/lib/supabase/config";
import { aiSettings } from "@/lib/ai/settings";
import { aiCaller, limitFor, onTrial, usedBefore } from "@/lib/ai/who";
import { proOpen } from "@/lib/billing/config";
import { todayInIST } from "@/lib/dates";
import { serviceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const kind = new URL(request.url).searchParams.get("kind") as AiKind | null;
  const admin = serviceClient();
  if (!kind || !AI_KINDS.includes(kind) || !admin || !aiSettings() || !proOpen()) return json({ show: false });
  const who = await aiCaller(admin);
  const day = todayInIST();
  // AG-1: once sign-ups are open, guests have no AI allowance to show; the tools ask them to sign up.
  // VI-13: signin tells the page an account would bring the free tries (the AI interviewer's free interview).
  if (who.guest && accountsEnabled()) return json({ show: false, signin: true });
  const { data } = who.guest
    ? await admin.from("ai_guest_usage").select("calls").eq("visitor", who.id).eq("day", day).eq("kind", kind).maybeSingle()
    : await admin.from("ai_usage").select("calls").eq("user_id", who.id).eq("day", day).eq("kind", kind).maybeSingle();
  const limit = limitFor(kind, who);
  // PAY-7: a free account sees its whole trial: every use so far, not just today's.
  const used = (data?.calls ?? 0) + (onTrial(who, kind) ? await usedBefore(admin, who, kind, day) : 0);
  return json({ show: true, tier: who.tier, trial: onTrial(who, kind), used: Math.min(limit, used), limit }, 200);
}
