// PAY-20 (2026-12-21, owner): the Christmas & New Year 2027 offer. Half price on the 6-month and 12-month passes,
// for 30 minutes from the moment a visitor is first shown the offer, and never after the offer's end date. The
// timer is real: the server prices every order from the visitor's signed start time (offer-cookie.ts), so the
// 50% price ends for that visitor when their 30 minutes end, and a reload never restarts it (India's 2023 dark
// pattern guidelines ban false urgency). Pure, so the pop-up, the pricing page, the order routes and tests share it.
import { type Currency, PLANS, type PlanId, priceMinor } from "./plans";
import { discountedPaise } from "./promo";

export const OFFER = {
  id: "holiday27",
  name: "Christmas & New Year 2027 offer",
  percentOff: 50,
  planIds: ["pass_6month", "pass_year"] as readonly PlanId[],
  /** Each visitor's window, from when the offer is first shown to them. */
  windowMs: 30 * 60_000,
  /** The whole offer ends at 11:59:59 PM IST on 7 January 2027 (owner, 21 Dec). */
  endsAt: Date.parse("2027-01-07T23:59:59+05:30"),
  /** Shown in the pop-up's small print, in the owner's market's words. */
  endsLabel: "7 January 2027",
} as const;

/**
 * PAY-27 (2026-12-23, owner): once a visitor's 30 minutes are over, their first pass is still 20% off for 6 months and
 * 25% off for 12. For anyone who has never had a paid pass; it has no end date.
 */
export const FIRST_PASS = { id: "firstpass", name: "First pass offer", percentOff: { pass_6month: 20, pass_year: 25 } as Partial<Record<PlanId, number>> } as const;
/** The owner's round price where the exact percentage is not one (23 Dec): ₹1,899, a little more than 20% off. */
const ROUND_PAISE: Partial<Record<PlanId, number>> = { pass_6month: 189_900 };
/** The same words wherever the offer is named. */
export const FIRST_PASS_LINE = `${FIRST_PASS.percentOff.pass_6month}% off 6 months and ${FIRST_PASS.percentOff.pass_year}% off 12 months`;

/** The holiday offer as a whole is still running. Pure. */
export const offerRunning = (nowMs: number): boolean => nowMs < OFFER.endsAt;

/** When this visitor's 50% price ends: 30 minutes after their start, or the offer's end date if sooner. Pure. */
export const windowEndsAt = (startMs: number): number => Math.min(startMs + OFFER.windowMs, OFFER.endsAt);

/** The visitor's window is open now. A start in the future (a clock trick) never counts. Pure. */
export const windowOpen = (startMs: number | null | undefined, nowMs: number): boolean =>
  typeof startMs === "number" && Number.isFinite(startMs) && startMs <= nowMs + 60_000 && nowMs < windowEndsAt(startMs);

/** The offer covers this pass in this currency. GL-2: dollar prices keep their own price, so rupees only. Pure. */
export const offerCovers = (planId: PlanId, currency: Currency): boolean => currency === "INR" && OFFER.planIds.includes(planId);

/**
 * The percentage off this pass: half price while the visitor's window (from `startMs`) is open, then the first-pass
 * offer if they have never bought (`firstPass`), else 0. Never both. Pure.
 */
export const offerPercentFor = (planId: PlanId, currency: Currency, startMs: number | null | undefined, nowMs: number, firstPass: boolean): number => {
  if (!offerCovers(planId, currency)) return 0;
  if (windowOpen(startMs, nowMs)) return OFFER.percentOff;
  return firstPass ? (FIRST_PASS.percentOff[planId] ?? 0) : 0;
};

/** What a pass costs at this percentage off, in the currency's smallest unit. The page, the orders and the payment check all use this. Pure. */
export const passMinor = (planId: PlanId, currency: Currency, percentOff: number): number =>
  (currency === "INR" && percentOff > 0 && percentOff === FIRST_PASS.percentOff[planId] ? ROUND_PAISE[planId] : undefined) ??
  discountedPaise(priceMinor(PLANS[planId], currency), percentOff);

/** PAY-22: what the home page may say to this device. "new": never offered, so it can be promised; "live": counting down. */
export type OfferStage = "new" | "live" | "over";
/** `known`: signed in here, or offered before without a stored end time, so a first-visit price cannot be promised. Pure. */
export const offerStage = (endsAt: number | null, known: boolean, nowMs: number): OfferStage => {
  if (!offerRunning(nowMs)) return "over";
  if (endsAt !== null) return nowMs < endsAt && endsAt <= nowMs + OFFER.windowMs ? "live" : "over";
  return known ? "over" : "new";
};

/** "29:41": minutes and seconds left, never below 0:00. Pure. */
export const countdown = (msLeft: number): string => {
  const s = Math.max(0, Math.ceil(msLeft / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
