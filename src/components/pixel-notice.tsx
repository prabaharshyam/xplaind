"use client";
// AN-4 (2026-12-30, owner: "Make the overall things very small"): the ad-cookie notice. One short line in a corner, never
// over the page and never taking the focus. In India the Pixel is already on, so "OK" is the main button and "Turn off"
// sits beside it. In Europe it is a question, so both answers look the same: a no must be as easy as a yes.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { type PixelMode, allowPixel, arrive, pixelOn, pixelPage, refusePixel } from "@/lib/browser/meta-pixel";

const BUTTON =
  "relative inline-flex h-7 shrink-0 cursor-pointer items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap after:absolute after:-inset-x-0.5 after:-inset-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-brand-300";
const FILLED = `${BUTTON} bg-brand-800 text-white hover:bg-brand-900 dark:bg-brand-300 dark:text-brand-950 dark:hover:bg-brand-200`;
const QUIET = `${BUTTON} text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-white/10`;

export function PixelNotice() {
  const path = usePathname();
  const [mode, setMode] = useState<PixelMode>("none");
  useEffect(() => {
    const next = arrive();
    const t = setTimeout(() => setMode(next), 1200); // The page first.
    return () => clearTimeout(t);
  }, []);
  useEffect(() => pixelPage(), [path]);

  if (mode === "none" || path.startsWith("/interview/simulator")) return null;
  const ask = mode === "ask";
  const answer = (yes: boolean) => () => {
    (yes ? allowPixel : refusePixel)();
    setMode("none");
  };
  return (
    <section
      aria-label="Ad cookies"
      className="xp-pixel-notice fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-40 flex max-w-[calc(100vw-1.5rem)] items-center gap-1 rounded-2xl bg-white py-1.5 pr-1.5 pl-3 text-xs leading-4 text-zinc-700 shadow-lg ring-1 ring-zinc-900/10 print:hidden dark:bg-zinc-900 dark:text-zinc-300 dark:ring-white/15"
    >
      <p className="mr-1">
        {ask ? "18 or older? Let Meta cookies measure our ads and show you more. " : "We use Meta cookies to measure our ads and show you more. "}
        <Link href="/privacy#cookies" className="underline underline-offset-2">
          Details
        </Link>
      </p>
      <button type="button" onClick={answer(false)} className={ask ? FILLED : QUIET}>
        {ask ? "No" : "Turn off"}
      </button>
      <button type="button" onClick={answer(true)} className={FILLED}>
        {ask ? "Yes" : "OK"}
      </button>
    </section>
  );
}

const CHANGED = "xplaind:pixel";
const subscribe = (fn: () => void) => {
  window.addEventListener(CHANGED, fn);
  return () => window.removeEventListener(CHANGED, fn);
};

/** On the privacy page: whether Meta's cookies are on here, and the way to turn them off later. */
export function PixelSwitch() {
  const on = useSyncExternalStore(subscribe, pixelOn, () => false);
  return (
    <p className="mt-3 leading-7 text-zinc-800 dark:text-zinc-200" aria-live="polite">
      Meta&apos;s cookies are <strong>{on ? "on" : "off"}</strong> in this browser.{" "}
      {on && (
        <button
          type="button"
          onClick={() => {
            refusePixel();
            window.dispatchEvent(new Event(CHANGED));
          }}
          className="min-h-11 font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300"
        >
          Turn them off
        </button>
      )}
    </p>
  );
}
