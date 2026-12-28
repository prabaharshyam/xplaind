"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/art/icons";
import { useCurrency } from "@/components/billing/currency";
import { LocalTime } from "@/components/local-time";
import { PLANS, money, priceMinor } from "@/lib/billing/plans";
import { primaryButton, secondaryButton } from "@/components/ui";
import { UPGRADE_EVENT } from "@/components/ai/ai-client";

/**
 * PAY-4: one prompt for the whole site, opened when an AI helper reaches today's free limit and a
 * Pro pass would give more. It never blocks a page (Pro lessons have their own card, PAY-23), and closes with
 * Escape, the Not now button or a click outside.
 */
export function UpgradePrompt() {
  // GL-2: the cheapest pass in the visitor's own currency.
  const currency = useCurrency();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ message: string; href: string } | null>(null);

  useEffect(() => {
    const open = (e: Event) => {
      const detail = (e as CustomEvent<{ message: string; href: string }>).detail;
      if (!detail?.href?.startsWith("/")) return;
      setState(detail);
    };
    window.addEventListener(UPGRADE_EVENT, open);
    const d = dialog.current;
    return () => {
      window.removeEventListener(UPGRADE_EVENT, open);
      d?.close();
    };
  }, []);

  // SE-20 (2026-12-28, site audit): the words are in the page only once a limit is reached. Every page used to carry "Today's
  // AI turns are used" in its HTML, hidden, and crawlers read it as part of the page.
  useEffect(() => {
    if (state && !dialog.current?.open) dialog.current?.showModal();
  }, [state]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby={state ? "upgrade-title" : undefined}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
      className="xp-glass-direct rounded-3xl m-auto w-[min(28rem,calc(100vw-2rem))] max-w-none p-0 text-zinc-900 backdrop:bg-black/50 backdrop:backdrop-blur-sm dark:text-white"
    >
      {state && <div className="p-6">
        <p className="grid size-10 place-items-center rounded-full bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          <Icon name="bolt" size={18} />
        </p>
        <h2 id="upgrade-title" className="mt-3 text-xl font-semibold">
          Today&apos;s AI turns are used
        </h2>
        <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">{state.message}</p>
        {/* GL-1: the daily reset (midnight India time) in the learner's own time. */}
        <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">
          Daily turns come back at <LocalTime utc="18:30" /> your time.
        </p>
        <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">
          The basics lessons, roadmaps, videos, practice cards and the code playground stay free with your account, with no limit.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={state.href} className={primaryButton} onClick={() => dialog.current?.close()}>
            See Pro passes, from {money(priceMinor(PLANS.pass_month, currency), currency)}
          </Link>
          <button type="button" className={secondaryButton} onClick={() => dialog.current?.close()}>
            Not now
          </button>
        </div>
      </div>}
    </dialog>
  );
}
