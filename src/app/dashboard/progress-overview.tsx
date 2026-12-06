"use client";

import Link from "next/link";
import { useGame, usePractice, useProgress } from "@/lib/browser/hooks";

/** "2026-12-05" to "5 Dec". */
const shortDate = (d: string) => new Date(`${d}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const TILT = ["motion-safe:-rotate-2", "motion-safe:rotate-1", "motion-safe:-rotate-1", "motion-safe:rotate-2", "", "motion-safe:-rotate-1"];

/**
 * FUN-4 (2026-12-06): finished lessons as postage stamps, newest first, like a passport. The edge is cut with a
 * radial mask; the stamps tilt only with motion allowed. Six at most, then a count of the rest.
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
      <ul className="-mx-4 mt-3 flex snap-x gap-3 overflow-x-auto px-4 pt-1 pb-3 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {done.slice(0, 6).map(([id, s], i) => (
          <li key={id} className={`xp-stamp shrink-0 snap-start bg-white p-2 shadow-sm dark:bg-zinc-900 ${TILT[i % TILT.length]}`}>
            <Link href={`/stop/${id}`} className="flex h-full w-36 flex-col justify-between gap-2 rounded-sm border border-brand-800/60 p-3 text-brand-900 hover:bg-brand-50 dark:border-brand-300/60 dark:text-brand-100 dark:hover:bg-brand-950">
              <span className="line-clamp-3 text-sm leading-5 font-semibold">{titles[id].split(":")[0]}</span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">{shortDate(s.updatedOn)}</span>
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
