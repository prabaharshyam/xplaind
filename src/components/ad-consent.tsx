"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { secondaryButtonSm } from "@/components/ui";
import { metaVisitor } from "@/lib/browser/meta-pixel";
import { ADS_CHOICE_EVENT, adPageView, adsChoice, setAdsChoice } from "@/lib/browser/ad-tags";

/**
 * ADS-5: asks before any ad tag loads. Two buttons of the same size and look, so saying no is as easy as saying yes, and
 * nothing on the page waits for an answer. Mounted only when an ad id is set (layout.tsx); it also counts page changes
 * for a visitor who said yes.
 */
export function AdConsent() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (adsChoice() === null) {
      if (metaVisitor()) return; // One question for each visitor: AN-4's notice is theirs.
      // A tick later, so the server's markup and the first paint are the page alone.
      const t = setTimeout(() => setOpen(true), 0);
      return () => clearTimeout(t);
    }
    adPageView();
  }, [path]);

  useEffect(() => {
    const again = () => setOpen(true);
    window.addEventListener(ADS_CHOICE_EVENT, again);
    return () => window.removeEventListener(ADS_CHOICE_EVENT, again);
  }, []);

  if (!open) return null;
  const choose = (choice: "yes" | "no") => {
    setOpen(false);
    setAdsChoice(choice);
  };
  return (
    <section
      aria-label="Ad tracking choice"
      className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-50 rounded-3xl bg-white p-4 text-zinc-900 shadow-xl ring-1 ring-zinc-300 sm:right-auto sm:left-4 sm:w-96 dark:bg-zinc-900 dark:text-white dark:ring-zinc-700 print:hidden"
    >
      <p className="text-sm leading-6">
        May Google use cookies to measure our ads and show you Xplaind again? Under 18? Please choose No thanks.{" "}
        <Link href="/privacy#cookies" className="text-brand-800 underline underline-offset-2 dark:text-brand-300">
          Privacy
        </Link>
      </p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button type="button" onClick={() => choose("no")} className={`${secondaryButtonSm} w-full`}>
          No thanks
        </button>
        <button type="button" onClick={() => choose("yes")} className={`${secondaryButtonSm} w-full`}>
          Allow
        </button>
      </div>
    </section>
  );
}

/** Opens the choice again: in the footer and on the privacy page. */
export function AdChoiceButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new Event(ADS_CHOICE_EVENT))} className={className}>
      Ad choices
    </button>
  );
}
