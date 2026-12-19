"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/art/icons";
import { SearchBox } from "@/components/search-box";
import { useAccountState } from "@/components/account-link";
import { useGame, useToday } from "@/lib/browser/hooks";
import { markVisitSent, recordVisits, visitSentOn } from "@/lib/browser/visits";

/** The search button and dialog. Ctrl K or Cmd K opens it from any page. */
export function HeaderSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        dialog.current?.showModal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-keyshortcuts="Control+K Meta+K"
        className="header-search xp-glass-btn flex size-10 items-center justify-center rounded-full text-zinc-700 dark:text-zinc-200 dark:hover:bg-white/10"
      >
        {/* AQ-3: the icon alone at every width; the name stays for screen readers. */}
        <Icon name="search" size={16} />
        <span className="sr-only">Search</span>
      </button>
      <dialog
        ref={dialog}
        aria-label="Search"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
        className="mx-auto mt-[10vh] w-[min(640px,calc(100vw-2rem))] overflow-visible rounded-2xl bg-transparent p-0 backdrop:bg-black/50 backdrop:backdrop-blur-sm"
      >
        <SearchBox autoFocus size="lg" onNavigate={() => dialog.current?.close()} />
      </dialog>
    </>
  );
}

/**
 * ST-1: records that the learner opened the site today. The day is kept on this device for everyone; a
 * signed-in learner also tells the server once a day and takes back every day on record, so the streak
 * is the same on a phone and a laptop. Opening the site counts, whether or not a lesson was finished.
 */
function useVisitTracker(state: ReturnType<typeof useAccountState>) {
  const today = useToday();
  useEffect(() => {
    if (!today || state === "unknown") return;
    recordVisits([today]);
    if (state !== "in" || visitSentOn() === today) return;
    void fetch("/api/visit", { method: "POST" })
      .then((r) => (r.ok ? (r.json() as Promise<{ days?: string[] }>) : null))
      .then((d) => {
        if (!d) return;
        recordVisits(d.days ?? []);
        markVisitSent(today);
      })
      .catch(() => {
        // Offline: this device keeps its own days, and the next visit tries again.
      });
  }, [state, today]);
}

/** FUN-1: a steel chai tumbler that fills through the week (days 1 to 7, then it starts again). Drawn small and still. */
export function Tumbler({ streak }: { streak: number }) {
  const level = ((streak - 1) % 7) + 1; // 1..7
  const fill = Math.round((level / 7) * 11); // 0..11 px of chai
  return (
    <svg width="15" height="17" viewBox="0 0 15 17" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M2 3h11l-1.3 12a1 1 0 0 1-1 .9H4.3a1 1 0 0 1-1-.9z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={`M3.2 ${15 - fill}h8.6l-.9 ${fill - 0.2}H4.1z`} fill="currentColor" opacity="0.75" />
    </svg>
  );
}

/** The day streak. A signed-in learner sees it from the first day; a visitor once it is two days or more. Links to their progress page. APP-8: shown only in the app frame (globals.css). */
export function XpChip() {
  const game = useGame();
  const state = useAccountState();
  useVisitTracker(state);
  if (game.streak === 0 || (state !== "in" && game.streak < 2)) return null;
  return (
    <Link
      href="/dashboard"
      className="xp-streak flex h-10 items-center gap-1 rounded-full bg-amber-100 px-2.5 sm:gap-2 sm:px-3 text-sm font-medium text-amber-900 hover:bg-amber-200 dark:hover:bg-amber-900 dark:bg-amber-950 dark:text-amber-200"
    >
      <Tumbler streak={game.streak} /> {game.streak}
      <span className="sr-only">-day streak</span>
    </Link>
  );
}
