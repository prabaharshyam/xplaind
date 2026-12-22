"use client";
// PAY-20 (2026-12-21, owner): the Christmas & New Year 2027 offer in the browser. One shared state per page, read from
// /api/billing/offer-window: the pop-up for a first-time visitor, the strip and prices on /pricing, and the buy
// window all count down to the same end time, which the server signed. The server prices every order from that time,
// so what these show is what is charged.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/art/icons";
import { primaryButton } from "@/components/ui";
import { useCurrency } from "@/components/billing/currency";
import { DualPrice } from "@/components/billing/dual-price";
import { APP_HINT } from "@/lib/app-frame";
import { OFFER, countdown, offerCovers } from "@/lib/billing/offer";
import { PLANS, type PlanId, money, perDayIn, priceMinor } from "@/lib/billing/plans";
import { discountedPaise } from "@/lib/billing/promo";

export type OfferState = { running: boolean; startedAt: number | null; endsAt: number | null; open: boolean; started?: boolean };

let state: OfferState | null = null;
let pending: Promise<OfferState | null> | null = null;
const listeners = new Set<() => void>();
const publish = (s: OfferState | null) => {
  state = s;
  listeners.forEach((l) => l());
};

function call(method: "GET" | "POST"): Promise<OfferState | null> {
  return fetch("/api/billing/offer-window", { method, cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<OfferState>) : null))
    .catch(() => null)
    .then((s) => {
      publish(s);
      return s;
    });
}

/** Reads the visitor's window once per page; `start` also opens it, the first time the offer is shown. */
export function loadOffer(start = false): Promise<OfferState | null> {
  if (start) {
    // Starting is idempotent on the server: an existing start time never moves.
    if (state && (!state.running || state.startedAt !== null)) return Promise.resolve(state);
    pending = call("POST");
    return pending;
  }
  return (pending ??= call("GET"));
}

/** Asks the server again, after an order said the price the learner saw no longer holds. */
export const refreshOffer = () => {
  pending = call("GET");
  return pending;
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/**
 * The offer state and the time now, ticking each second while a window is open. `load` "start" opens the window
 * (only where the offer is shown), "read" asks once, "none" only listens, so ordinary pages call nothing.
 */
export function useOffer(load: "start" | "read" | "none" = "none"): { offer: OfferState | null; now: number } {
  const offer = useSyncExternalStore(subscribe, () => state, () => null);
  const [now, setNow] = useState(0);
  useEffect(() => {
    if (load !== "none") void loadOffer(load === "start");
  }, [load]);
  useEffect(() => {
    if (!offer?.endsAt) return;
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(t);
    };
  }, [offer?.endsAt]);
  return { offer, now };
}

/** Milliseconds left on the visitor's 50% price; 0 once it has ended or before it started. */
export const msLeft = (offer: OfferState | null, now: number) => (offer?.running && offer.endsAt && now ? Math.max(0, offer.endsAt - now) : 0);

/** The percentage off this pass for this visitor right now (0 when the offer does not apply). */
export function useOfferPercent(planId: PlanId): { percent: number; left: number } {
  const { offer, now } = useOffer();
  const currency = useCurrency();
  const left = msLeft(offer, now);
  return { percent: offerCovers(planId, currency) && left > 0 ? OFFER.percentOff : 0, left };
}

/** "₹6.6": the price per day of a discounted pass. */
const perDayOf = (paise: number, days: number) => {
  const r = paise / 100 / days;
  return `₹${r < 10 ? (Math.round(r * 10) / 10).toString() : Math.round(r).toString()}`;
};

const endsClock = (endsAt: number) => new Date(endsAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

// ------------------------------------------------------------------------------------------------ pricing page --

/** Above the passes on /pricing: opens the visitor's window and says how long their holiday price lasts. */
export function OfferStrip() {
  const currency = useCurrency();
  const { offer, now } = useOffer(currency === "INR" ? "start" : "none");
  if (currency !== "INR") return null;
  if (!offer?.running || !offer.endsAt || !now) return null;
  const left = msLeft(offer, now);
  if (!left) {
    return (
      <p className="mb-6 rounded-2xl bg-zinc-50 px-4 py-3 text-sm leading-6 text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
        Your 30-minute holiday price ended at {endsClock(offer.endsAt)}, so the passes below are at their full price.
      </p>
    );
  }
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl bg-brand-50 p-4 ring-1 ring-brand-700/30 sm:flex-row sm:items-center sm:justify-between md:p-5 dark:bg-brand-950/50 dark:ring-brand-400/40">
      <div>
        <p className="font-mono text-sm text-brand-800 lowercase dark:text-brand-300">{OFFER.name}</p>
        <p className="mt-1 text-base leading-7 font-medium text-zinc-900 dark:text-white">
          {OFFER.percentOff}% off the 6-month and 12-month passes, held for you for 30 minutes.
        </p>
      </div>
      <p className="flex items-baseline gap-2 sm:flex-col sm:items-end sm:gap-0">
        <span className="text-sm text-zinc-700 dark:text-zinc-300">Your price ends in</span>
        <span role="timer" aria-label={`Your holiday price ends at ${endsClock(offer.endsAt)}`} className="text-3xl font-semibold tracking-tight tabular-nums">
          {countdown(left)}
        </span>
      </p>
    </div>
  );
}

/** A pass's price block on /pricing, with the holiday price while the visitor's window is open. */
export function PlanPrice({ planId }: { planId: PlanId }) {
  const p = PLANS[planId];
  const { percent, left } = useOfferPercent(planId);
  const half = discountedPaise(p.paise, percent);
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="text-5xl font-semibold tracking-[-0.04em] tabular-nums">
          {percent ? money(half, "INR") : <DualPrice inr={money(p.paise, "INR")} usd={money(priceMinor(p, "USD"), "USD")} />}
        </p>
        {percent > 0 && (
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            <s>{money(p.paise, "INR")}</s>
            <span className="sr-only"> before the holiday offer</span>
          </p>
        )}
      </div>
      {/* PAY-21: the big number is the whole price, so the line under it says how long it lasts and what it is per day. */}
      <p className="mt-2 text-zinc-700 dark:text-zinc-300">
        for {p.months > 1 ? `${p.months} months` : `${p.days} days`} · <DualPrice inr="includes GST" usd="in US dollars" />
      </p>
      <p className="mt-1">
        <span className="font-semibold">{percent ? perDayOf(half, p.days) : <DualPrice inr={perDayIn(p, "INR")} usd={perDayIn(p, "USD")} />} a day</span>
      </p>
      {percent > 0 && (
        <p className="mt-2 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
          {percent}% off, you save {money(p.paise - half, "INR")} · ends in <span className="tabular-nums">{countdown(left)}</span>
        </p>
      )}
    </>
  );
}

// ----------------------------------------------------------------------------------------------------- pop-up --

const SEEN_KEY = "xp-offer-seen";
/** Pages where a pop-up would get in the way: the prices themselves, sign-in, payment and policy pages, the owner's. */
const QUIET = ["/pricing", "/signin", "/auth", "/owner", "/terms", "/privacy", "/refunds", "/contact", "/stop"];
const quietOn = (path: string) => QUIET.some((q) => path === q || path.startsWith(`${q}/`));

const BENEFITS = [
  "Real-like mock interviews with Zarina, each with a detailed report",
  "Your resume matched to every job post you apply for",
  "An AI tutor beside every short lesson",
  "A certificate anyone can check, ready for LinkedIn",
];

/**
 * Shown once to a first-time visitor (not signed in on this device, never shown before), a few seconds after they
 * land. Opening it starts their 30 minutes. Easy to leave: a close button, "Not now", Escape or a tap outside, and it
 * never comes back on this device.
 */
export function OfferPopup() {
  const path = usePathname();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [shown, setShown] = useState(false);
  const [pick, setPick] = useState<PlanId>("pass_year");
  const { offer, now } = useOffer();
  const currency = useCurrency();

  useEffect(() => {
    if (shown || quietOn(path) || Date.now() >= OFFER.endsAt) return;
    try {
      if (localStorage.getItem(SEEN_KEY) || localStorage.getItem(APP_HINT) === "1") return;
    } catch {
      return;
    }
    if (document.documentElement.dataset.cur === "USD") return;
    const t = setTimeout(() => {
      void loadOffer(true).then((s) => {
        try {
          localStorage.setItem(SEEN_KEY, "1");
        } catch {}
        // Only a visitor whose window starts now: a returning visitor keeps the window they already had.
        if (!s?.running || !s.started || quietOn(window.location.pathname)) return;
        setShown(true);
        dialog.current?.showModal();
      });
    }, 5000);
    return () => clearTimeout(t);
  }, [path, shown]);

  // A modal dialog left open makes the page inert: close it if this component goes away.
  useEffect(() => {
    const d = dialog.current;
    return () => d?.close();
  }, []);

  const close = () => dialog.current?.close();
  const left = msLeft(offer, now);
  const live = left > 0 && currency === "INR";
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
          <div className="flex items-start justify-between gap-4">
            <p className="pt-2 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">{OFFER.name}</p>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="xp-glass-btn -mt-1 -mr-1 grid size-11 shrink-0 place-items-center rounded-full text-zinc-700 dark:text-zinc-200"
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <div>
            <h2 id={titleId} className="text-3xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-4xl">
              Start 2027 interview-ready, at half price
            </h2>
            {/* Dropped on short screens (a 768 px laptop), so the whole offer and both buttons fit without scrolling. */}
            <p className="mt-3 text-base leading-7 text-zinc-700 [@media(max-height:820px)]:hidden dark:text-zinc-300">
              6 months or a full year of Pro, {OFFER.percentOff}% off. We hold this price for you for 30 minutes.
            </p>
          </div>

          {live ? (
            <>
              <div className="flex items-center justify-between gap-4 rounded-2xl bg-white px-4 py-3 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
                <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Your {OFFER.percentOff}% price ends in</span>
                <span role="timer" aria-label={offer?.endsAt ? `Ends at ${endsClock(offer.endsAt)}` : undefined} className="text-3xl font-semibold tracking-tight tabular-nums">
                  {countdown(left)}
                </span>
              </div>

              <fieldset>
                <legend className="sr-only">Choose a pass</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["pass_year", "pass_6month"] as const).map((id) => {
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
                        <span className="text-sm font-semibold">{id === "pass_year" ? "Mastery · 12 months" : "Level Up · 6 months"}</span>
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
            </>
          ) : (
            <p className="rounded-2xl bg-white px-4 py-3 text-sm leading-6 text-zinc-700 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800">
              Your 30-minute holiday price has ended. Pro passes are still here at their full price.
            </p>
          )}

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
                router.push(live ? `/pricing?buy=${pick}` : "/pricing");
              }}
            >
              {live ? `Get ${pick === "pass_year" ? "12 months" : "6 months"} for ${money(half, "INR")}` : "See Pro passes"}
            </button>
            <button type="button" onClick={close} className="min-h-11 rounded-full text-sm font-medium text-zinc-700 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10">
              Not now
            </button>
          </div>

          <p className="text-center text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            No auto-renewal. Full refund within 7 days. Prices include GST. Offer ends {OFFER.endsLabel}.{" "}
            <Link href="/pricing" onClick={close} className="underline underline-offset-2">
              All passes
            </Link>
          </p>
        </div>
      )}
    </dialog>
  );
}
