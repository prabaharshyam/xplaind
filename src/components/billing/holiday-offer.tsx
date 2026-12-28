// PAY-31 (2026-12-28, owner): the standing 2027 offer on the page: the strip and prices on /pricing. The same for every
// buyer in India, so it is plain HTML with nothing to ask the server and nothing that ends; the numbers are in offer.ts.
import { DualPrice } from "@/components/billing/dual-price";
import { OFFER, offerPaise, offerPercentFor } from "@/lib/billing/offer";
import { PLANS, type PlanId, money, perDayIn, priceMinor } from "@/lib/billing/plans";

/** The offer in one line, the same on the home page and /pricing. */
export const OFFER_LINE = `12 months for ${money(offerPaise("pass_year"), "INR")}. 6 months at ${OFFER.percentOff.pass_6month}% off.`;

/** A pass's price per day at what a buyer in India pays now. */
export const offerPerDay = (planId: PlanId) => perDayIn({ ...PLANS[planId], paise: offerPaise(planId) }, "INR");

/** Above the passes on /pricing. Rupee buyers only (GL-2). */
export function OfferStrip() {
  return (
    <div className="cur-inr mb-6 rounded-3xl bg-brass-300 p-5 text-brand-950 md:px-7">
      <p className="text-2xl leading-8 font-semibold tracking-tight text-balance md:text-3xl">{OFFER_LINE}</p>
      <p className="mt-1 leading-6">The {OFFER.name}, for everyone who buys in India. It is already in the prices below.</p>
    </div>
  );
}

/** PAY-22: the lowest price per day for the pricing hero. */
export const LowestPerDay = () => <DualPrice inr={offerPerDay("pass_year")} usd={perDayIn(PLANS.pass_year, "USD")} />;

/** A pass's price block on /pricing. */
export function PlanPrice({ planId }: { planId: PlanId }) {
  const p = PLANS[planId];
  const percent = offerPercentFor(planId, "INR");
  const price = offerPaise(planId);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-5xl font-semibold tracking-[-0.04em] tabular-nums">
          <DualPrice inr={money(price, "INR")} usd={money(priceMinor(p, "USD"), "USD")} />
        </p>
        {percent > 0 && (
          <p className="cur-inr text-lg text-zinc-600 dark:text-zinc-400">
            <s>{money(p.paise, "INR")}</s>
            <span className="sr-only"> before the offer</span>
          </p>
        )}
      </div>
      {/* PAY-21: the big number is the whole price, so the line under it says how long it lasts and what it is per day. */}
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        for {p.months > 1 ? `${p.months} months` : `${p.days} days`} · <DualPrice inr="includes GST" usd="in US dollars" />
      </p>
      <p className="mt-1 font-semibold">
        <DualPrice inr={offerPerDay(planId)} usd={perDayIn(p, "USD")} /> a day
      </p>
      {percent > 0 && (
        <p className="cur-inr mt-3 w-fit rounded-2xl bg-brass-300 px-3 py-1.5 text-sm font-semibold text-brand-950">
          {percent}% off: save {money(p.paise - price, "INR")}
        </p>
      )}
    </>
  );
}
