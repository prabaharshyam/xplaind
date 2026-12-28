"use client";
// PAY-20, PAY-25, PAY-31: the pop-up that shows a first-time visitor the standing offer, once. No timer: the offer does
// not end by itself (offer.ts), so nothing here says it does.
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/art/icons";
import { primaryButton } from "@/components/ui";
import { offerPerDay } from "@/components/billing/holiday-offer";
import { APP_HINT } from "@/lib/app-frame";
import { OFFER, OFFER_PLANS, offerPaise } from "@/lib/billing/offer";
import { PLANS, type PlanId, money } from "@/lib/billing/plans";

const SEEN_KEY = "xp-offer-seen";
/** Pages where a pop-up would get in the way: the prices themselves, sign-in, payment and policy pages, the owner's. PAY-25:
 *  and the level test and the mock interview, which a visitor can be in the middle of two minutes after landing. */
const QUIET = ["/pricing", "/signin", "/auth", "/owner", "/terms", "/privacy", "/refunds", "/contact", "/stop", "/start", "/interview/simulator"];
const quietOn = (path: string) => QUIET.some((q) => path === q || path.startsWith(`${q}/`));

/** PAY-25 (2026-12-22, owner: "it needs to pop-up after 2 mins of landing on the home page"; it was 5 seconds). */
const POPUP_AFTER_MS = 2 * 60_000;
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
 * land (PAY-25), and never in a tab they are not looking at. Easy to leave: a close button, "Not now", Escape or a tap outside, and it
 * never comes back on this device.
 */
export function OfferPopup() {
  const path = usePathname();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [shown, setShown] = useState(false);
  const [pick, setPick] = useState<PlanId>("pass_year");

  useEffect(() => {
    if (shown || quietOn(path)) return;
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
        // Asked again: in two minutes a visitor may have signed in.
      if (stop || !firstVisit()) return;
      if (document.hidden) return void document.addEventListener("visibilitychange", show, { once: true });
      try {
        localStorage.setItem(SEEN_KEY, "1");
      } catch {}
      setShown(true);
      dialog.current?.showModal();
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
              <p className="text-5xl leading-none font-semibold tracking-[-0.05em] sm:text-6xl">Up to {Math.max(...Object.values(OFFER.percentOff))}% off</p>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center rounded-full hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-brand-950"
              >
                <Icon name="close" size={18} />
              </button>
            </div>
            <h2 id={titleId} className="mt-4 text-lg leading-6 font-semibold tracking-tight text-balance sm:text-xl">
              Our 2027 price on 6 or 12 months of Pro
            </h2>
          </div>

          <fieldset>
            <legend className="sr-only">Choose a pass</legend>
            <div className="grid grid-cols-2 gap-3">
              {OFFER_PLANS.map((id) => {
                const p = PLANS[id];
                const price = offerPaise(id);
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
                    <span className="text-xs text-zinc-600 dark:text-zinc-400">{offerPerDay(id)} a day</span>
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
              {`Get ${PLANS[pick].months} months for ${money(offerPaise(pick), "INR")}`}
            </button>
            <button type="button" onClick={close} className="min-h-11 rounded-full text-sm font-medium text-zinc-700 hover:bg-black/5 dark:text-zinc-300 dark:hover:bg-white/10">
              Not now
            </button>
          </div>

          <p className="text-center text-xs leading-5 text-zinc-600 dark:text-zinc-400">
            No auto-renewal. Full refund within 7 days. Prices include GST.{" "}
            <Link href="/pricing" onClick={close} className="underline underline-offset-2">
              All passes
            </Link>
          </p>
        </div>
      )}
    </dialog>
  );
}
