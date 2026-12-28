// PAY-30 (2026-12-28, owner, from the site audit): one introductory price for everyone until one real date. Half price
// on the 6-month and 12-month passes until the end of 7 January 2027 (IST), with no countdown and no personal window
// (it replaces PAY-20's 30 minutes). Pure, so the pop-up, the pricing page, the order routes and tests share it.
import { type Currency, PLANS, type PlanId, priceMinor } from "./plans";
import { discountedPaise } from "./promo";

export const OFFER = {
  id: "holiday27",
  name: "Introductory price",
  percentOff: 50,
  planIds: ["pass_6month", "pass_year"] as readonly PlanId[],
  /** The offer ends at 11:59:59 PM IST on 7 January 2027 (owner, 21 Dec). */
  endsAt: Date.parse("2027-01-07T23:59:59+05:30"),
  endsLabel: "7 January 2027",
} as const;

/**
 * PAY-27 (2026-12-23, owner): once the introductory price is over, a first pass is still 20% off for 6 months and
 * 25% off for 12. For anyone who has never had a paid pass; it has no end date.
 */
export const FIRST_PASS = { id: "firstpass", name: "First pass offer", percentOff: { pass_6month: 20, pass_year: 25 } as Partial<Record<PlanId, number>> } as const;
/** The owner's round price where the exact percentage is not one (23 Dec): ₹1,899, a little more than 20% off. */
const ROUND_PAISE: Partial<Record<PlanId, number>> = { pass_6month: 189_900 };
/** The same words wherever the offer is named. */
export const FIRST_PASS_LINE = `${FIRST_PASS.percentOff.pass_6month}% off 6 months and ${FIRST_PASS.percentOff.pass_year}% off 12 months`;

/** The introductory price is still running, for everyone. Pure. */
export const offerRunning = (nowMs: number): boolean => nowMs < OFFER.endsAt;

/** The offer covers this pass in this currency. GL-2: dollar prices keep their own price, so rupees only. Pure. */
export const offerCovers = (planId: PlanId, currency: Currency): boolean => currency === "INR" && OFFER.planIds.includes(planId);

/** The percentage off this pass: half price until the end date, then the first-pass offer for someone who has never bought, else 0. Never both. Pure. */
export const offerPercentFor = (planId: PlanId, currency: Currency, nowMs: number, firstPass: boolean): number => {
  if (!offerCovers(planId, currency)) return 0;
  if (offerRunning(nowMs)) return OFFER.percentOff;
  return firstPass ? (FIRST_PASS.percentOff[planId] ?? 0) : 0;
};

/** What a pass costs at this percentage off, in the currency's smallest unit. The page, the orders and the payment check all use this. Pure. */
export const passMinor = (planId: PlanId, currency: Currency, percentOff: number): number =>
  (currency === "INR" && percentOff > 0 && percentOff === FIRST_PASS.percentOff[planId] ? ROUND_PAISE[planId] : undefined) ??
  discountedPaise(priceMinor(PLANS[planId], currency), percentOff);
