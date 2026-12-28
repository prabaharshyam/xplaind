// PAY-30: which price applies now, for the pricing page. The introductory price is the same for everyone until its end
// date. PAY-27: after it, `firstPass` says whether this learner has never bought; signed out counts as yes, and the order
// checks again after sign-in.
import { json, requireSession } from "@/lib/account/http";
import { proOpen } from "@/lib/billing/config";
import { offerRunning } from "@/lib/billing/offer";
import { hasBought } from "@/lib/billing/referral";

export async function GET() {
  const open = proOpen();
  const running = open && offerRunning(Date.now());
  let firstPass = false;
  // Only looked up once it changes the price.
  if (open && !running) {
    const session = await requireSession();
    firstPass = session instanceof Response || !(await hasBought(session.client, session.user.id));
  }
  const res = json({ running, firstPass });
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}
