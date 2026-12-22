"use client";
// PAY-22 (2026-12-22, owner): the first-visit half price, on the home page. It asks the server nothing (CO-1): it reads
// the end time this device already has, so a window that is running counts down here and one that has ended is not
// advertised. The 30 minutes start in the pop-up or on /pricing, never here. In the browser only, so a page built
// before the offer ends can never show it afterwards.
import Link from "next/link";
import { useEffect, useState } from "react";
import { useCurrency } from "@/components/billing/currency";
import { ENDS_KEY, OfferTimer, SEEN_KEY } from "@/components/billing/holiday-offer";
import { primaryButtonLg } from "@/components/ui";
import { APP_HINT } from "@/lib/app-frame";
import { OFFER, type OfferStage, offerStage } from "@/lib/billing/offer";
import { PLANS, money, perDayIn } from "@/lib/billing/plans";
import { discountedPaise } from "@/lib/billing/promo";

type View = { stage: OfferStage; left: number };

function read(): View {
  const now = Date.now();
  try {
    const ends = Number(localStorage.getItem(ENDS_KEY)) || null;
    const known = Boolean(localStorage.getItem(SEEN_KEY)) || localStorage.getItem(APP_HINT) === "1";
    return { stage: offerStage(ends, known, now), left: ends ? Math.max(0, ends - now) : OFFER.windowMs };
  } catch {
    return { stage: "over", left: 0 };
  }
}

export function HomeOffer() {
  const currency = useCurrency();
  const [view, setView] = useState<View | null>(null);
  useEffect(() => {
    const tick = () => setView(read());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, []);
  if (!view || view.stage === "over" || currency !== "INR") return null;
  const live = view.stage === "live";
  return (
    <section aria-labelledby="offer-heading" className="bg-brass-300 text-brand-950">
      <div className="mx-auto grid max-w-page gap-8 px-4 py-10 md:px-6 md:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
        <div>
          <h2 id="offer-heading" className="text-4xl leading-[1.02] font-semibold tracking-[-0.035em] text-balance md:text-6xl">
            {live ? "Your 50% off is running out" : "First time here? Pro is 50% off"}
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-8">
            Half price on 6 months and 12 months of Pro: every intermediate to expert lesson, mock interviews, resume reviews and an AI tutor. You get this price once, for 30 minutes.
          </p>
          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
            <Link href="/pricing#plans-h" className={primaryButtonLg}>
              Claim my 50% off
            </Link>
            <OfferTimer left={view.left} label={live ? "Price ends in" : "Starts when you open the prices"} />
          </div>
        </div>
        <div>
          <ul className="grid grid-cols-2 gap-3 md:gap-4">
            {(["pass_6month", "pass_year"] as const).map((id) => {
              const p = PLANS[id];
              const half = discountedPaise(p.paise, OFFER.percentOff);
              return (
                <li key={id}>
                  <Link
                    href={`/pricing?buy=${id}`}
                    className="group flex h-full flex-col rounded-3xl bg-white p-4 text-brand-950 transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-950 active:scale-[0.99] md:p-6"
                  >
                    <span className="font-semibold">{p.months} months</span>
                    <s className="mt-3 text-base text-brand-900">
                      <span className="sr-only">Full price </span>
                      {money(p.paise, "INR")}
                    </s>
                    <span className="text-3xl font-semibold tracking-[-0.04em] tabular-nums md:text-5xl">{money(half, "INR")}</span>
                    <span className="mt-1 text-sm">{perDayIn({ ...p, paise: half }, "INR")} a day</span>
                    <span className="mt-4 text-sm font-semibold text-brand-800 underline underline-offset-4">
                      Get {p.months} months<span className="max-sm:sr-only">, save {money(p.paise - half, "INR")}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-sm">No auto-renewal. Full refund within 7 days. GST included. Offer ends {OFFER.endsLabel}.</p>
        </div>
      </div>
    </section>
  );
}
