// PAY-32 (2026-12-28, owner): one standing offer, the same for every buyer in India: 27% off 6 months, and 12 months for
// ₹2,027. No timer, no first-purchase rule and no end date: it holds until the owner changes it, HERE. It replaced the
// introductory half price (PAY-20, PAY-30) and the first-pass price (PAY-27). Pure, so the home page, the pop-up, the
// pricing page, the order routes and the payment check share one set of numbers.
import { type Currency, PLANS, type PlanId, priceMinor } from "./plans";
import { discountedPaise } from "./promo";

/** To change the offer, change a pass's percentage here and its rupee price in ROUND_PAISE. Remove a pass to end its offer. */
export const OFFER = {
  id: "offer2027",
  name: "2027 offer",
  /** ₹2,027 is 57.7% below ₹4,788; shown as 57%, never more than the real saving. */
  percentOff: { pass_6month: 27, pass_year: 57 } as Partial<Record<PlanId, number>>,
} as const;

/** The passes on offer, for the places that show both. */
export const OFFER_PLANS = ["pass_6month", "pass_year"] as const satisfies readonly PlanId[];

/** The exact price where the percentage alone does not give a round one. Keep an old pair while its orders may still be paid. */
const ROUND_PAISE: Partial<Record<PlanId, Record<number, number>>> = {
  pass_6month: { 27: 174_700, 20: 189_900 }, // 20%: PAY-27, for orders started before PAY-32
  pass_year: { 57: 202_700 },
};

/** The percentage off this pass, 0 when it has no offer. GL-2: dollar prices keep their own price, so rupees only. Pure. */
export const offerPercentFor = (planId: PlanId, currency: Currency): number => (currency === "INR" ? (OFFER.percentOff[planId] ?? 0) : 0);

/** What a pass costs at this percentage off, in the currency's smallest unit. The page, the orders and the payment check all use this. Pure. */
export const passMinor = (planId: PlanId, currency: Currency, percentOff: number): number =>
  (currency === "INR" ? ROUND_PAISE[planId]?.[percentOff] : undefined) ?? discountedPaise(priceMinor(PLANS[planId], currency), percentOff);

/** What a buyer in India pays for this pass now, in paise. Pure. */
export const offerPaise = (planId: PlanId): number => passMinor(planId, "INR", offerPercentFor(planId, "INR"));
