"use client";
// PAY-30 (2026-12-28): the introductory price in the browser: one price for everyone until one date, with no countdown.
// One shared state per page, read from /api/billing/offer-window. The server prices every order by its own clock, so
// what these show is what is charged, and an order whose price has changed is refused with the new price.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/art/icons";
import { primaryButton } from "@/components/ui";
import { useCurrency } from "@/components/billing/currency";
import { DualPrice } from "@/components/billing/dual-price";
import { APP_HINT } from "@/lib/app-frame";
import { FIRST_PASS, FIRST_PASS_LINE, OFFER, offerCovers, offerRunning, passMinor } from "@/lib/billing/offer";
import { PLANS, type PlanId, money, perDayIn, priceMinor } from "@/lib/billing/plans";
import { discountedPaise } from "@/lib/billing/promo";

/** `running`: the introductory price is on, for everyone. `firstPass`: it is over, and this learner has never bought (PAY-27). */
export type OfferState = { running: boolean; firstPass: boolean };

let state: OfferState | null = null;
let pending: Promise<OfferState | null> | null = null;
/** True once the server has answered, or failed to: with no offer then, there is none to wait for. */
let settled = false;
const listeners = new Set<() => void>();

function load(): Promise<OfferState | null> {
  return fetch("/api/billing/offer-window", { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<OfferState>) : null))
    .catch(() => null)
    .then((s) => {
      state = s;
      settled = true;
      listeners.forEach((l) => l());
      return s;
    });
}

/** Asks the server again, after an order said the price the learner saw no longer holds. */
export const refreshOffer = () => {
  pending = load();
  return pending;
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** The offer as the server last gave it. `read` asks once per page; without it this only listens, so ordinary pages call nothing. */
export function useOffer(read = false): OfferState | null {
  const offer = useSyncExternalStore(subscribe, () => state, () => null);
  useEffect(() => {
    if (read) pending ??= load();
  }, [read]);
  return offer;
}

/** The percentage off this pass for this visitor (0 when no offer applies). `intro` is false on the first-pass price (PAY-27). */
export function useOfferPercent(planId: PlanId): { percent: number; intro: boolean } {
  const offer = useOffer();
  const currency = useCurrency();
  if (!offer || !offerCovers(planId, currency)) return { percent: 0, intro: false };
  if (offer.running) return { percent: OFFER.percentOff, intro: true };
  return { percent: offer.firstPass ? (FIRST_PASS.percentOff[planId] ?? 0) : 0, intro: false };
}

/**
 * VC-2: true while the price for the pass is still being asked for, so the page never shows a full price and swaps it a
 * second later. It gives up after three seconds, and without scripts the full price shows (AWAIT).
 */
function usePriceWaiting(planId: PlanId): boolean {
  const currency = useCurrency();
  const answered = useSyncExternalStore(subscribe, () => settled, () => false);
  const [late, setLate] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setLate(true), 3000);
    return () => clearTimeout(t);
  }, []);
  return offerCovers(planId, currency) && !late && !answered;
}
/** Keeps a waiting price's place without showing it. */
const AWAIT = "invisible noscript:visible";

/** "₹6.6": the price per day of a discounted pass. */
const perDayOf = (paise: number, days: number) => {
  const r = paise / 100 / days;
  return `₹${r < 10 ? (Math.round(r * 10) / 10).toString() : Math.round(r).toString()}`;
};

// ------------------------------------------------------------------------------------------------ pricing page --

const at = (id: PlanId) => money(passMinor(id, "INR", OFFER.percentOff), "INR");
/** PAY-30: the offer in one line, the same on the home page, the pricing page and the pop-up. */
export const INTRO_LINE = `Introductory price: 6 months for ${at("pass_6month")}, 12 months for ${at("pass_year")}, through ${OFFER.endsLabel}`;

/** The strip's one size while it loads and on the first-pass price, so the passes below stay where they are. */
const STRIP = "mb-6 flex min-h-60 flex-col justify-center rounded-3xl bg-brass-300 p-5 text-brand-950 sm:min-h-36 md:px-7";

/** The three promises that go with every price here, in the same words. */
const TRUST = "No auto-renewal. Full refund within 7 days. GST included.";

/** Above the passes on /pricing: the introductory price and the date it ends; after that, the first-pass price (PAY-27). */
export function OfferStrip() {
  const currency = useCurrency();
  const offer = useOffer(currency === "INR");
  const answered = useSyncExternalStore(subscribe, () => settled, () => false);
  if (currency !== "INR") return null;
  // The strip's place is held while it loads, so the passes below do not jump when it arrives.
  if (!answered) return <p className={`cur-inr noscript:hidden ${STRIP} text-2xl leading-8 font-semibold tracking-tight md:text-3xl`}>Checking your price…</p>;
  if (!offer) return null;
  if (offer.running)
    return (
      <div className={STRIP}>
        <p className="text-2xl leading-8 font-semibold tracking-tight text-balance md:text-3xl">{INTRO_LINE}</p>
        <p className="mt-1 leading-6">The same price for everyone until that date. After it, a first pass is {FIRST_PASS_LINE}. {TRUST}</p>
      </div>
    );
  if (!offer.firstPass) return null;
  return (
    <div className={STRIP}>
      <p className="text-2xl leading-8 font-semibold tracking-tight text-balance md:text-3xl">{FIRST_PASS_LINE}</p>
      <p className="mt-1 leading-6">This price is for your first Pro pass. {TRUST}</p>
    </div>
  );
}

/** PAY-22: the lowest price per day for the pricing hero, at the visitor's offer price when they have one. */
export function LowestPerDay() {
  const p = PLANS.pass_year;
  const { percent } = useOfferPercent("pass_year");
  const waiting = usePriceWaiting("pass_year");
  return <span className={waiting ? AWAIT : undefined}>{percent ? perDayOf(passMinor("pass_year", "INR", percent), p.days) : <DualPrice inr={perDayIn(p, "INR")} usd={perDayIn(p, "USD")} />}</span>;
}

/** A pass's price block on /pricing, with the visitor's offer price when they have one. */
export function PlanPrice({ planId }: { planId: PlanId }) {
  const p = PLANS[planId];
  const { percent, intro } = useOfferPercent(planId);
  const half = passMinor(planId, "INR", percent);
  const waiting = usePriceWaiting(planId);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className={`text-5xl font-semibold tracking-[-0.04em] tabular-nums ${waiting ? AWAIT : ""}`}>
          {percent ? money(half, "INR") : <DualPrice inr={money(p.paise, "INR")} usd={money(priceMinor(p, "USD"), "USD")} />}
        </p>
        {percent > 0 && (
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            <s>{money(p.paise, "INR")}</s>
            <span className="sr-only"> before the offer</span>
          </p>
        )}
      </div>
      {/* PAY-21: the big number is the whole price, so the line under it says how long it lasts and what it is per day. */}
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        for {p.months > 1 ? `${p.months} months` : `${p.days} days`} · <DualPrice inr="includes GST" usd="in US dollars" />
      </p>
      <p className="mt-1">
        <span className={`font-semibold ${waiting ? AWAIT : ""}`}>{percent ? perDayOf(half, p.days) : <DualPrice inr={perDayIn(p, "INR")} usd={perDayIn(p, "USD")} />} a day</span>
      </p>
      {/* VC-2: the saving line's place is held while the price is asked for. */}
      {waiting && <p aria-hidden="true" className="mt-3 h-8 noscript:hidden" />}
      {percent > 0 && (
        <p className="mt-3 inline-flex flex-wrap gap-x-1.5 rounded-2xl bg-brass-300 px-3 py-1.5 text-sm font-semibold text-brand-950">
          <span>{percent}% off{intro ? "" : " your first pass"}: save {money(p.paise - half, "INR")}.</span>
          {intro && <span>Until {OFFER.endsLabel}.</span>}
        </p>
      )}
    </>
  );
}

// ----------------------------------------------------------------------------------------------------- pop-up --

export const SEEN_KEY = "xp-offer-seen";
/** Pages where a pop-up would get in the way: the prices themselves, sign-in, payment and policy pages, the owner's. PAY-25:
 *  and the level test and the mock interview, which a visitor can be in the middle of two minutes after landing. */
const QUIET = ["/pricing", "/signin", "/auth", "/owner", "/terms", "/privacy", "/refunds", "/contact", "/stop", "/start", "/interview/simulator"];
const quietOn = (path: string) => QUIET.some((q) => path === q || path.startsWith(`${q}/`));

/** PAY-25 (2026-12-22, owner: "it needs to pop-up after 2 mins of landing on the home page"; it was 5 seconds). */
export const POPUP_AFTER_MS = 2 * 60_000;
/** When this visit started, kept for the tab, so moving between pages or reloading does not start the two minutes again. */
const LANDED_KEY = "xp-offer-landed";
function landedAt(): number {
  const now = Date.now();
  try {
    const saved = Number(sessionStorage.getItem(LANDED_KEY));
    if (saved > 0 && saved <= now) return saved;
    sessionStorage.setItem(LANDED_KEY, String(now));
  } catch {}
  return now;
}

const BENEFITS = [
  "Every intermediate to expert lesson",
  "Mock interviews with a full report",
  "Your resume matched to each job",
  "A certificate to show on LinkedIn",
];

/**
 * Shown once to a first-time visitor (not signed in on this device, never shown before), two minutes after they
 * land (PAY-25), and never in a tab they are not looking at. PAY-30: it names the price and the date it ends, with no
 * timer. Easy to leave: a close button, "Not now", Escape or a tap outside, and it never comes back on this device.
 */
export function OfferPopup() {
  const path = usePathname();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [shown, setShown] = useState(false);
  const [pick, setPick] = useState<PlanId>("pass_year");

  useEffect(() => {
    if (shown || quietOn(path) || !offerRunning(Date.now())) return;
    const firstVisit = () => {
      try {
        return !localStorage.getItem(SEEN_KEY) && localStorage.getItem(APP_HINT) !== "1";
      } catch {
        return false;
      }
    };
    if (!firstVisit() || document.documentElement.dataset.cur === "USD") return;
    let stop = false;
    const show = () => {
      // Asked again: in two minutes a visitor may have signed in or been to the prices.
      if (stop || !firstVisit()) return;
      // It waits until they are looking at the page.
      if (document.hidden) return void document.addEventListener("visibilitychange", show, { once: true });
      void (pending ??= load()).then((s) => {
        try {
          localStorage.setItem(SEEN_KEY, "1");
        } catch {}
        if (stop || !s?.running || quietOn(window.location.pathname)) return;
        setShown(true);
        dialog.current?.showModal();
      });
    };
    // Someone who arrives here from a quiet page after the two minutes still gets a few seconds with the page first.
    const t = setTimeout(show, Math.max(5000, landedAt() + POPUP_AFTER_MS - Date.now()));
    return () => {
      stop = true;
      clearTimeout(t);
      document.removeEventListener("visibilitychange", show);
    };
  }, [path, shown]);

  // A modal dialog left open makes the page inert: close it if this component goes away.
  useEffect(() => {
    const d = dialog.current;
    return () => d?.close();
  }, []);

  const close = () => dialog.current?.close();
  const plan = PLANS[pick];
  const half = discountedPaise(plan.paise, OFFER.percentOff);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      className="xp-glass-direct mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none overflow-y-auto rounded-t-3xl rounded-b-none p-0 text-zinc-900 backdrop:bg-black/50 backdrop:backdrop-blur-sm sm:m-auto sm:w-[min(30rem,calc(100vw-2rem))] sm:rounded-3xl dark:text-white"
    >
      {shown && (
        <div className="nb-grid flex flex-col gap-5 p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-7 [@media(max-height:820px)]:gap-3.5">
          {/* PAY-22: the offer first, on the same brass ground as the pricing page and the home page. */}
          <div className="-mx-6 -mt-6 bg-brass-300 p-6 text-brand-950 sm:-mx-7 sm:-mt-7 sm:p-7 [@media(max-height:820px)]:py-5">
            <div className="flex items-start justify-between gap-4">
              <p className="text-6xl leading-none font-semibold tracking-[-0.05em] sm:text-7xl">{OFFER.percentOff}% off</p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-brand-950"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <div className="mt-4 flex items-end justify-between gap-5">
              <h2 id={titleId} className="max-w-[15rem] text-lg leading-6 sm:text-xl font-semibold tracking-tight text-balance">
                Introductory price on 6 or 12 months of Pro, through {OFFER.endsLabel}
              </h2>
            </div>
          </div>

              <fieldset>
                <legend className="sr-only">Choose a pass</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["pass_6month", "pass_year"] as const).map((id) => {
                    const p = PLANS[id];
                    const price = discountedPaise(p.paise, OFFER.percentOff);
                    const on = pick === id;
                    return (
                      <label
                        key={id}
                        className={`relative flex cursor-pointer flex-col gap-1 rounded-2xl p-4 ring-2 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700 ${
                          on ? "bg-brand-50 ring-brand-700 dark:bg-brand-950/60 dark:ring-brand-300" : "bg-white ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700"
                        }`}
                      >
                        <input type="radio" name="offer-plan" value={id} checked={on} onChange={() => setPick(id)} className="sr-only" />
                        <span className="text-sm font-semibold">{`${p.months} months`}</span>
                        <span className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-2xl font-semibold tracking-tight tabular-nums">{money(price, "INR")}</span>
                          <s className="text-sm text-zinc-600 dark:text-zinc-400">{money(p.paise, "INR")}</s>
                        </span>
                        <span className="text-sm text-emerald-800 dark:text-emerald-300">You save {money(p.paise - price, "INR")}</span>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400">{perDayOf(price, p.days)} a day</span>
                        {id === "pass_year" && (
                          <span className="absolute -top-2.5 right-3 rounded-full bg-brand-700 px-2 py-0.5 text-xs font-semibold text-white dark:bg-brand-300 dark:text-brand-950">
                            Best value
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

          <ul className="flex flex-col gap-2 text-sm leading-6 [@media(max-height:820px)]:gap-1">
            {BENEFITS.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <Icon name="tick" size={18} className="mt-0.5 shrink-0 text-brand-700 dark:text-brand-300" />
                {b}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              className={`${primaryButton} w-full justify-center text-base`}
              onClick={() => {
                close();
                router.push(`/pricing?buy=${pick}`);
              }}
            >
              {`Get ${plan.months} months for ${money(half, "INR")}`}
            </button>
            <button type="button" onClick={close} className="min-h-11 rounded-full text-sm font-medium text-zinc-700 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10">
              Not now
            </button>
          </div>

          <p className="text-center text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            {TRUST}{" "}
            <Link href="/pricing" onClick={close} className="underline underline-offset-2">
              All passes
            </Link>
          </p>
        </div>
      )}
    </dialog>
  );
}
