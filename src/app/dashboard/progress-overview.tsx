"use client";

import Link from "next/link";
import { StatRow } from "@/components/app";
import { useGame, usePractice, useProgress } from "@/lib/browser/hooks";

/** "2026-12-05" to "5 Dec". */
const shortDate = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/**
 * FUN-4 (2026-12-06): finished lessons as stamps, newest first, like a passport. UX-28 (2026-12-16): one panel with a
 * row of stamps; the tick is brass, the colour the brand keeps for earned things. Six at most, then a count of the rest.
 */
export function Stamps({ titles }: { titles: Record<string, string> }) {
  const progress = useProgress();
  const done = Object.entries(progress.stops)
    .filter(([id, s]) => s.status === "done" && titles[id])
    .sort((a, b) => b[1].updatedOn.localeCompare(a[1].updatedOn));
  if (done.length === 0) return null;
  const more = done.length - 6;
  return (
    <section aria-labelledby="stamps-heading" className="flex flex-col gap-3">
      <h2 id="stamps-heading" className="text-base font-semibold">
        Your stamps
      </h2>
      <ul className="no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] -mx-4 -mt-1 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-1 md:mx-0 md:mt-0 md:pt-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-6">
        {done.slice(0, 6).map(([id, s]) => (
          <li key={id} className="w-40 shrink-0 snap-start md:w-auto">
            <Link
              href={`/stop/${id}`}
              className="flex h-full flex-col gap-3 rounded-2xl bg-white p-4 ring-1 ring-zinc-900/[0.06] transition-colors hover:bg-zinc-50 dark:bg-zinc-900 dark:ring-white/10 dark:hover:bg-zinc-800"
            >
              <span aria-hidden className="grid size-7 place-items-center rounded-full bg-brass-400 text-zinc-950">
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                </svg>
              </span>
              <span className="line-clamp-2 text-sm leading-5 font-medium">{titles[id].split(":")[0]}</span>
              <span className="mt-auto text-xs text-zinc-600 dark:text-zinc-400">Done {shortDate(s.updatedOn)}</span>
            </Link>
          </li>
        ))}
        {more > 0 && <li className="flex shrink-0 items-center px-2 text-sm text-zinc-600 dark:text-zinc-400">+{more} more</li>}
      </ul>
    </section>
  );
}

/** DB-1: the three numbers that matter today, from this device. Works without an account. A zero says what to do. */
export function Stats({ pathTotal }: { pathTotal: number }) {
  const game = useGame();
  const progress = useProgress();
  const practice = usePractice();
  const done = Object.values(progress.stops).filter((s) => s.status === "done").length;
  const rated = Object.values(practice.ratings);
  const gotIt = rated.filter((r) => r.rating === 2).length;
  return (
    <section aria-label="Your numbers">
      <StatRow
        items={[
          { label: "Streak", value: `${game.streak} ${game.streak === 1 ? "day" : "days"}`, hint: game.streak > 0 ? "Learn today to keep it going" : "Finish a lesson to start one" },
          { label: "Lessons done", value: done, hint: done > 0 ? `${pathTotal} lessons on your role` : "Start one today" },
          { label: "Questions practised", value: rated.length, hint: rated.length > 0 ? `${gotIt} answered well` : "Try five flashcards" },
        ]}
      />
    </section>
  );
}
