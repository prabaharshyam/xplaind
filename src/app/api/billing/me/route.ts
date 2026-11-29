// PAY-16: which pass this learner has right now, so the pricing page can say "your current plan" instead of
// looking as if nothing is owned. Read under the learner's own session, so row-level security returns only their row.
import { json, requireSession } from "@/lib/account/http";
import { PLANS, daysLeft, isPlanId, passIsActive } from "@/lib/billing/plans";

export async function GET() {
  const session = await requireSession();
  if (session instanceof Response) return json({ active: false });
  const { data } = await session.client.from("entitlements").select("plan_id, valid_until").maybeSingle();
  const now = Date.now();
  if (!data || !passIsActive(data.valid_until, now)) return json({ active: false, endedOn: data?.valid_until ?? null });
  return json({
    active: true,
    planId: isPlanId(data.plan_id) ? data.plan_id : null,
    name: isPlanId(data.plan_id) ? PLANS[data.plan_id].name : "Pro pass",
    validUntil: data.valid_until,
    daysLeft: daysLeft(data.valid_until, now),
  });
}
