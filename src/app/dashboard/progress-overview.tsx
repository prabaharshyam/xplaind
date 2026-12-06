"use client";

import Link from "next/link";
import { useGame, usePractice, useProgress } from "@/lib/browser/hooks";

/** "2026-12-05" to "5 Dec". */
const shortDate = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/**
 * FUN-4 (2026-12-06): finished lessons as stamps, newest first, like a passport. FUN-5 (2026-12-06): a dashed
 * card with a tick, flat and legible; the earlier masked, tilted edge looked like a rendering glitch on phones.
 * Six at most, then a count of the rest.
 */
function Stamps({ titles }: { titles: Record<string, string> }) {
  const progress = useProgress();
  const done = Object.entries(progress.stops)
    .filter(([id, s]) => s.status === "done" && titles[id])
    .sort((a, b) => b[1].updatedOn.localeCompare(a[1].updatedOn));
  if (done.length === 0) return null;
  const more = done.length - 6;
  return (
    <section aria-labelledby="stamps-heading" className="mt-6">
      <h2 id="stamps-heading" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
        Your stamps
      </h2>
      <ul className="-mx-4 mt-3 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-1 pb-3 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {done.slice(0, 6).map(([id, s]) => (
          <li key={id} className="shrink-0 snap-start">
            <Link
              href={`/stop/${id}`}
              className="relative flex h-full w-40 flex-col justify-between gap-3 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50 p-3 pr-10 text-brand-900 hover:border-brand-700 dark:border-brand-700 dark:bg-brand-950 dark:text-brand-50 dark:hover:border-brand-300"
            >
              <span aria-hidden className="absolute top-2.5 right-2.5 grid size-6 place-items-center rounded-full bg-brand-800 text-white dark:bg-brand-300 dark:text-brand-950">
                <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
                </svg>
              </span>
              <span className="line-clamp-3 text-sm leading-5 font-semibold">{titles[id].split(":")[0]}</span>
              <span className="text-xs text-zinc-600 dark:text-zinc-300">Done {shortDate(s.updatedOn)}</span>
            </Link>
          </li>
        ))}
        {more > 0 && <li className="flex shrink-0 items-center px-2 text-sm text-zinc-600 dark:text-zinc-400">+{more} more</li>}
      </ul>
    </section>
  );
}

/** DB-1: the three numbers that matter today, from this device. Works without an account. */
export function ProgressOverview({ titles }: { titles: Record<string, string> }) {
  const game = useGame();
  const progress = useProgress();
  const practice = usePractice();
  const done = Object.values(progress.stops).filter((s) => s.status === "done").length;
  const tile = "rounded-2xl bg-zinc-100 px-3 py-3 dark:bg-zinc-800/70";
  const label = "text-xs text-zinc-600 dark:text-zinc-400";
  const value = "mt-0.5 text-lg font-semibold tabular-nums md:text-xl";

  return (
    <div>
      <div className="grid grid-cols-3 gap-3">
        <section aria-label="Streak" className={tile}>
          <p className={label}>Streak</p>
          <p className={value}>
            {game.streak} {game.streak === 1 ? "day" : "days"}
          </p>
        </section>
        <div className={tile}>
          <p className={label}>Lessons done</p>
          <p className={value}>{done}</p>
        </div>
        <div className={tile}>
          <p className={label}>Questions practised</p>
          <p className={value}>{Object.keys(practice.ratings).length}</p>
        </div>
      </div>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Learn something today to keep your streak. Saved in this browser; clearing your browser data clears it.</p>
      <Stamps titles={titles} />
    </div>
  );
}
