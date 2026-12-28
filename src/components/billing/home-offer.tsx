"use client";
// PAY-22, PAY-30: the introductory price on the home page: what it is, the date it ends, and no countdown. It asks the
// server nothing (CO-1). In the browser only, so a page built before the offer ends can never show it afterwards.
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useCurrency } from "@/components/billing/currency";
import { primaryButtonLg } from "@/components/ui";
import { FIRST_PASS_LINE, OFFER, offerRunning, passMinor } from "@/lib/billing/offer";
import { PLANS, money, perDayIn } from "@/lib/billing/plans";

const never = () => () => {};

export function HomeOffer() {
  const currency = useCurrency();
  const on = useSyncExternalStore(never, () => offerRunning(Date.now()), () => false);
  if (!on || currency !== "INR") return null;
  return (
    <section aria-labelledby="offer-heading" className="bg-brass-300 text-brand-950">
      <div className="mx-auto grid max-w-page gap-8 px-4 py-10 md:px-6 md:py-14 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14">
        <div>
          <h2 id="offer-heading" className="text-3xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance md:text-5xl">
            Introductory price on Pro, through {OFFER.endsLabel}
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-8">
            6 and 12 months at half price: every intermediate to expert lesson, mock interviews, resume reviews and an AI tutor. The same price for everyone. After that date, a first pass is {FIRST_PASS_LINE}.
          </p>
          <Link href="/pricing#plans-h" className={`${primaryButtonLg} mt-6`}>
            Compare the passes
          </Link>
        </div>
        <div>
          <ul className="grid grid-cols-2 gap-3 md:gap-4">
            {(["pass_6month", "pass_year"] as const).map((id) => {
              const p = PLANS[id];
              const half = passMinor(id, "INR", OFFER.percentOff);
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
          <p className="mt-4 text-sm font-medium">No auto-renewal. Full refund within 7 days. GST included.</p>
        </div>
      </div>
    </section>
  );
}
