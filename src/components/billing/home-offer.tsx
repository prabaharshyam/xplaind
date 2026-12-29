// PAY-22, PAY-32, PAY-33: the standing offer on the home page, straight after the hero. Plain HTML, the same for everyone who pays
// in rupees; it has no timer because the offer has no end date (offer.ts).
import Link from "next/link";
import { offerPerDay } from "@/components/billing/holiday-offer";
import { primaryButtonLg } from "@/components/ui";
import { OFFER, OFFER_PLANS, offerPaise } from "@/lib/billing/offer";
import { PLANS, money } from "@/lib/billing/plans";

export function HomeOffer() {
  return (
    <section aria-labelledby="offer-heading" className="cur-inr bg-brass-300 text-brand-950">
      <div className="mx-auto grid max-w-page gap-8 px-4 py-10 md:px-6 md:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
        <div>
          <h2 id="offer-heading" className="text-4xl leading-[1.02] font-semibold tracking-[-0.035em] text-balance md:text-6xl">
            A year of Pro for {money(offerPaise("pass_year"), "INR")}
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-8">
            Or 6 months at {OFFER.percentOff.pass_6month}% off. Both open every intermediate to expert lesson, mock interviews, resume reviews and an AI tutor.
          </p>
          <Link href="/pricing#plans-h" className={`${primaryButtonLg} mt-6`}>
            See Pro passes
          </Link>
        </div>
        <div>
          <ul className="grid grid-cols-2 gap-3 md:gap-4">
            {OFFER_PLANS.map((id) => {
              const p = PLANS[id];
              const price = offerPaise(id);
              return (
                <li key={id}>
                  <Link
                    href={`/pricing?buy=${id}`}
                    className="group flex h-full flex-col rounded-3xl bg-white p-4 text-brand-950 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-950 active:scale-[0.99] md:p-6"
                  >
                    <span className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{p.months} months</span>
                      <span className="rounded-full bg-brand-950 px-3 py-1 text-base leading-6 font-bold whitespace-nowrap text-brass-300 tabular-nums">{OFFER.percentOff[id]}% off</span>
                    </span>
                    <s className="mt-3 text-base text-brand-900">
                      <span className="sr-only">Full price </span>
                      {money(p.paise, "INR")}
                    </s>
                    <span className="text-3xl font-semibold tracking-[-0.04em] tabular-nums md:text-5xl">{money(price, "INR")}</span>
                    <span className="mt-1 text-sm">{offerPerDay(id)} a day</span>
                    <span className="mt-4 text-sm font-semibold text-brand-800 underline underline-offset-4">
                      Get {p.months} months<span className="max-sm:sr-only">, save {money(p.paise - price, "INR")}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm">No auto-renewal. Full refund within 7 days. GST included.</p>
        </div>
      </div>
    </section>
  );
}
