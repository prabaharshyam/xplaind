// PAY-20: the visitor's 30-minute window on the Christmas & New Year offer. GET only reads it; POST starts it the
// first time the offer is shown (the pop-up or the pricing page) and never moves a start that already exists, so a
// reload, a second tab or a new pop-up keeps the same end time. The order routes price from the same cookie.
// PAY-27: `firstPass` says whether the first-pass price applies once the window is over; signed out counts as yes, and
// the order checks again after sign-in.
import { cookies } from "next/headers";
import { json, requireSession } from "@/lib/account/http";
import { proOpen } from "@/lib/billing/config";
import { OFFER, offerRunning, windowEndsAt, windowOpen } from "@/lib/billing/offer";
import { OFFER_COOKIE, offerSignable, readStart, signStart } from "@/lib/billing/offer-cookie";
import { hasBought } from "@/lib/billing/referral";

type State = { running: boolean; startedAt: number | null; endsAt: number | null; open: boolean; started?: boolean };

function state(start: number | null, now: number): State {
  if (!offerRunning(now) || !offerSignable()) return { running: false, startedAt: null, endsAt: null, open: false };
  return { running: true, startedAt: start, endsAt: start === null ? null : windowEndsAt(start), open: windowOpen(start, now) };
}

async function firstPass(): Promise<boolean> {
  if (!proOpen()) return false;
  const session = await requireSession();
  return session instanceof Response || !(await hasBought(session.client, session.user.id));
}

async function reply(body: State) {
  const res = json({ ...body, firstPass: await firstPass() });
  res.headers.set("Cache-Control", "private, no-store");
  return res;
}

export async function GET() {
  const now = Date.now();
  return reply(state(readStart((await cookies()).get(OFFER_COOKIE)?.value), now));
}

export async function POST() {
  const now = Date.now();
  const jar = await cookies();
  const existing = readStart(jar.get(OFFER_COOKIE)?.value);
  const current = state(existing, now);
  if (!current.running || existing !== null) return reply(current);
  const value = signStart(now);
  if (!value) return reply(state(null, now));
  // Kept until a day after the offer ends, so a returning visitor never gets a second window.
  jar.set(OFFER_COOKIE, value, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: Math.ceil((OFFER.endsAt + 86_400_000 - now) / 1000) });
  return reply({ ...state(now, now), started: true });
}
