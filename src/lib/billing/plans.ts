// PAY-1: the Pro passes and the daily AI limits for each kind of visitor. Pure, so the pricing
// page, the AI guard and tests share one set of numbers. Prices are in paise (₹1 = 100 paise).
import type { AiKind } from "@/lib/ai/limits";

export const PLAN_IDS = ["pass_beta", "pass_week", "pass_month", "pass_6month", "pass_year"] as const;
export type PlanId = (typeof PLAN_IDS)[number];
/** PAY-19 (2026-12-05, owner): the ₹99 7-day pass is no longer sold. Its id stays for passes already bought,
 *  their receipts, and the 7 days a referrer earns (RF-1). Only these can be ordered. */
export const ON_SALE_PLAN_IDS = ["pass_month", "pass_6month", "pass_year"] as const satisfies readonly PlanId[];

/** GL-2 (2026-12-14, owner): learners in India pay in rupees, everyone else in US dollars. */
export type Currency = "INR" | "USD";
export const CURRENCIES = ["INR", "USD"] as const satisfies readonly Currency[];
export const isCurrency = (v: unknown): v is Currency => v === "INR" || v === "USD";

/** `paise` is the rupee price (₹1 = 100 paise); `cents` the US dollar price ($1 = 100 cents). */
export type Plan = { id: PlanId; name: string; months: number; days: number; paise: number; cents: number; note: string; popular?: boolean };

export const PLANS: Record<PlanId, Plan> = {
  // PAY-34 (2026-12-29, owner): 3 days of Pro for beta testers. Never sold and has no price; only a promo code starts it.
  pass_beta: { id: "pass_beta", name: "Beta tester pass, 3 days", months: 0, days: 3, paise: 0, cents: 0, note: "For beta testers" },
  // PAY-11 (2026-11-14): a small first purchase. PAY-19 (2026-12-05): withdrawn from sale, kept for existing passes.
  pass_week: { id: "pass_week", name: "7-day pass", months: 0, days: 7, paise: 9_900, cents: 500, note: "For an interview this week" },
  // PAY-20 (2026-12-21, owner): ₹399 for 30 days; 6 months ₹2,394 and 12 months ₹4,788, the 30-day price month
  // by month. What a buyer pays now is the standing offer on top of these (PAY-32, offer.ts). Dollar prices unchanged.
  pass_month: { id: "pass_month", name: "Kickstart pass, 30 days", months: 1, days: 30, paise: 39_900, cents: 1_200, note: "Try Pro for a month" },
  // GL-1: "placement" read as India-only. PAY-20 (2026-12-21, owner): not "Job-hunt" either, because learners also come to
  // upskill, move up or just learn AI; Kickstart, Level Up and Mastery read as growth for all of them.
  pass_6month: { id: "pass_6month", name: "Level Up pass, 6 months", months: 6, days: 182, paise: 239_400, cents: 4_900, note: "Build real AI skills, stage by stage", popular: true },
  pass_year: { id: "pass_year", name: "Mastery pass, 12 months", months: 12, days: 365, paise: 478_800, cents: 7_900, note: "Go from learning AI to leading with it" },
};

export const isPlanId = (v: unknown): v is PlanId => typeof v === "string" && (PLAN_IDS as readonly string[]).includes(v);

/**
 * PAY-8 (2026-11-13, owner decision): the longer passes show their saving against buying the 30-day
 * pass month after month, the only reference price that is real (never an invented "was" price).
 * Pure, for the pricing page and tests.
 */
export const monthlyEquivalentPaise = (p: Plan): number => PLANS.pass_month.paise * p.months;
export const savingPercent = (p: Plan): number => Math.round((1 - p.paise / monthlyEquivalentPaise(p)) * 100);
/** "₹5.5": the price per day, one decimal below ₹10. */
export const perDay = (p: Plan): string => {
  const r = p.paise / 100 / p.days;
  return `₹${r < 10 ? (Math.round(r * 10) / 10).toString() : Math.round(r).toString()}`;
};

/** ₹249, ₹999. */
/** Whole rupees as ₹1,499; part rupees always with two decimals, as ₹124.50. */
export const rupees = (paise: number) =>
  `₹${new Intl.NumberFormat("en-IN", paise % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}).format(paise / 100)}`;

/** GL-2: a plan's price in the smallest unit of `currency` (paise or cents). Pure. */
export const priceMinor = (p: Plan, currency: Currency): number => (currency === "USD" ? p.cents : p.paise);

/** "$12", "$4.50", or the rupee form for INR. Pure. */
export const money = (minor: number, currency: Currency): string =>
  currency === "INR"
    ? rupees(minor)
    : `$${new Intl.NumberFormat("en-US", minor % 100 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : {}).format(minor / 100)}`;

/** GL-2: the saving and per-day price in either currency. */
export const monthlyEquivalentMinor = (p: Plan, currency: Currency): number => priceMinor(PLANS.pass_month, currency) * p.months;
export const savingPercentIn = (p: Plan, currency: Currency): number => Math.round((1 - priceMinor(p, currency) / monthlyEquivalentMinor(p, currency)) * 100);
export const perDayIn = (p: Plan, currency: Currency): string => {
  if (currency === "INR") return perDay(p);
  const r = p.cents / 100 / p.days;
  return `$${(Math.round(r * 100) / 100).toFixed(2)}`;
};

/**
 * GL-2: which currency a visitor pays in. India (the visitor's country, from the host) pays rupees; everyone else pays
 * US dollars once dollar payments are switched on (NEXT_PUBLIC_USD_PRICES=1, after Razorpay approves international
 * payments). Until then everyone sees and pays rupees. An unknown country counts as abroad. Pure.
 */
export const currencyFor = (country: string | null | undefined, usdOn: boolean): Currency =>
  !usdOn || (country ?? "").toUpperCase() === "IN" ? "INR" : "USD";

/** GL-2: US dollar prices are on only when the host says so; read on the server and, at build, in the browser. */
export const usdPricesOn = (): boolean => process.env.NEXT_PUBLIC_USD_PRICES === "1";

/** Who is asking, for the AI limits: a visitor without an account, a signed-in learner, or a learner with a pass. */
export type Tier = "guest" | "free" | "pro";

/**
 * Daily AI turns per feature once Pro is open (PAY-1). Fast, cheap features (the tutor and Ask your notes)
 * get the most; reviews that run on the strongest model get fewer. Pro limits are generous but
 * real, so one learner cannot run up a bill bigger than their pass.
 */
export const TIER_LIMITS: Record<Tier, Record<AiKind, number>> = {
  /** Visitors without an account (only while sign-ups are on hold; AG-1 asks them to sign up). Never more than the free trial. */
  guest: { tutor: 2, grade: 1, interview: 1, book: 1, resume: 1, notes: 2, scan: 0, voice: 0, voice_end: 0, voice_plan: 0, voice_start: 0, voice_trial: 0, practice: 0 },
  /** PAY-7: for free accounts these are a one-time trial per feature, not a daily allowance. */
  /** MB-12: reading picture pages is Pro only. VI-13 (2026-11-17, owner request): one free AI interview of
   *  2 questions, so people hear the interviewer follow up on their own words before they buy. It is one
   *  scored report (voice_trial: 2, so a report that fails can be retried once; any use closes new starts), up to 3 starts (a denied microphone or a dropped call can be retried), and
   *  turns for 2 questions with 2 follow-ups each plus spare (voice, voice_end). Planning from a job
   *  description stays Pro. */
  // PAY-17 (2026-11-29, owner): two tries of grading and Ask your notes. PAY-18 (2026-12-04, owner): three free
  // resume reviews, and the AI tutor is 5 questions a day (FREE_DAILY_KINDS), not a one-time trial.
  free: { tutor: 5, grade: 2, interview: 2, book: 2, resume: 3, notes: 2, scan: 0, voice: 6, voice_end: 60, voice_plan: 0, voice_start: 3, voice_trial: 2, practice: 2 },
  /** VI-3: 40 voice turns is about four 5-question interviews (at most 11 calls each). EX-5: 10 drill or lab
   *  reviews a day on the fast model (about US$0.002 each), with two free tries, like the other helpers (PAY-17). */
  pro: { tutor: 50, grade: 20, interview: 5, book: 10, resume: 5, notes: 100, scan: 60, voice: 40, voice_end: 300, voice_plan: 10, voice_start: 0, voice_trial: 0, practice: 10 },
};

/** PAY-18: features a free account gets every day (its TIER_LIMITS.free number), not as a one-time trial. */
export const FREE_DAILY_KINDS: readonly AiKind[] = ["tutor"];

/** Plain names for the pricing table and the usage counter. */
export const KIND_LABEL: Record<AiKind, string> = {
  tutor: "AI tutor questions",
  grade: "Interview answer feedback",
  interview: "Full mock interview reports",
  book: "Tests, flashcards or notes from your notes",
  notes: "Questions about your notes",
  resume: "Resume reviews",
  scan: "Picture pages read from your notes (4 at a time)",
  voice: "AI voice interview turns (each follow-up question, and the report)",
  voice_end: "AI voice interview checks that you have finished answering",
  voice_plan: "AI interviews set up from a job description",
  voice_start: "Free AI interview starts",
  voice_trial: "Free AI interview (2 questions, with a report)",
  practice: "AI feedback on drills, labs, papers and project repositories",
};

/**
 * The daily limit for one feature. Before Pro opens, everyone keeps the one set of limits the site
 * has always had (`before`), so turning payments on is the only thing that changes them.
 */
export function dailyLimit(kind: AiKind, tier: Tier, proOpen: boolean, before: Record<AiKind, number>): number {
  return proOpen ? TIER_LIMITS[tier][kind] : before[kind];
}

/**
 * PAY-7 (2026-11-13, owner decision): once Pro is open, a free account gets a one-time trial of each
 * AI helper (TIER_LIMITS.free), not a daily allowance. What is left today is the trial minus every
 * use on earlier days; the daily guard then stops today's uses at that number, so the lifetime total
 * never passes the trial. Pure, for tests.
 */
export const trialLeftToday = (trial: number, usedBeforeToday: number): number => Math.max(0, trial - Math.max(0, usedBeforeToday));

/** A new order id: "xp_", the time in base 36 and random letters. Cashfree allows 3 to 45 of [A-Za-z0-9_-]. */
export function newOrderId(now: number, random: string): string {
  return `xp_${now.toString(36)}_${random.replace(/[^A-Za-z0-9]/g, "").slice(0, 16)}`;
}

/** Whole days left on a pass, rounded up (a pass with 3 hours left has 1 day left); 0 once it has ended. Pure. */
export const daysLeft = (validUntil: string | null | undefined, nowMs: number): number =>
  validUntil ? Math.max(0, Math.ceil((new Date(validUntil).getTime() - nowMs) / 86_400_000)) : 0;

/** True while a pass runs. `now` is passed in so this stays pure. */
export const passIsActive = (validUntil: string | null | undefined, nowMs: number): boolean =>
  Boolean(validUntil) && new Date(validUntil as string).getTime() > nowMs;
