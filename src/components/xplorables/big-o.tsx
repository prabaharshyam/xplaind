"use client";
// XP-1: step counts for O(1) to O(n²) as n grows to ten lakh, with the time each would take at a million steps a second.
import { useState } from "react";
import { Lab, Slider } from "./kit";

export const ORDERS = [
  { name: "O(1)", example: "Look up a key in a dictionary (hash map)", steps: () => 1 },
  { name: "O(log n)", example: "Binary search in a sorted list", steps: (n: number) => Math.max(1, Math.log2(n)) },
  { name: "O(n)", example: "Scan a list once", steps: (n: number) => n },
  { name: "O(n log n)", example: "Sort a list (merge sort)", steps: (n: number) => n * Math.max(1, Math.log2(n)) },
  { name: "O(n²)", example: "Compare every pair of items", steps: (n: number) => n * n },
] as const;

export const nFromSlider = (e: number) => Math.max(1, Math.round(10 ** e));

const plural = (v: number, unit: string) => `${v} ${unit}${v === 1 ? "" : "s"}`;
/** Time at one million steps per second, in plain words. */
export function duration(steps: number) {
  const s = steps / 1e6;
  if (s < 0.001) return "under a millisecond";
  if (s < 1) return `${Math.round(s * 1000)} ms`;
  if (s < 60) return plural(Math.round(s), "second");
  if (s < 3600) return `about ${plural(Math.round(s / 60), "minute")}`;
  if (s < 86400) return `about ${plural(Math.round(s / 3600), "hour")}`;
  if (s < 365 * 86400) return `about ${plural(Math.round(s / 86400), "day")}`;
  return `about ${plural(Math.round(s / (365 * 86400)), "year")}`;
}

const TOP = 12; // log10 of 10¹², the most steps the bars show
const fmt = (v: number) => Math.round(v).toLocaleString("en-IN");

export default function BigO() {
  const [e, setE] = useState(1.3);
  const n = nFromSlider(e);
  const rows = ORDERS.map((o) => ({ ...o, count: o.steps(n) }));
  const slow = rows.filter((r) => r.count / 1e6 >= 1);

  return (
    <Lab
      controls={
        <>
          <Slider label="Number of items, n" value={e} min={0} max={6} step={0.01} onChange={setE} format={(v) => fmt(nFromSlider(v))} hint="Log scale: each sixth of the track is ten times more items." />
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Jump to n">
            {[1, 3, 5, 6].map((p) => (
              <button key={p} type="button" onClick={() => setE(p)} className="min-h-11 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-medium hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900">
                {fmt(10 ** p)}
              </button>
            ))}
          </div>
          <p className="text-sm leading-6" role="status" aria-live="polite">
            At n = {fmt(n)}, {slow.length === 0 ? "everything finishes in under a second. Small inputs hide slow code." : `${slow.map((r) => r.name).join(" and ")} ${slow.length === 1 ? "takes" : "take"} a second or more.`}
          </p>
        </>
      }
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Steps for n = {fmt(n)}, and the time at one million steps per second</p>
      <ul className="mt-3 flex flex-col gap-4">
        {rows.map((r) => {
          const share = Math.log10(Math.max(1, r.count)) / TOP;
          const hours = r.count / 1e6 >= 3600;
          return (
            <li key={r.name}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="font-semibold">{r.name}</span>
                <span className="text-sm tabular-nums">
                  {fmt(r.count)} steps · <span className={hours ? "font-semibold text-rose-800 dark:text-rose-300" : ""}>{duration(r.count)}</span>
                </span>
              </div>
              <span className="mt-1 block h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden>
                <span className={`block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${hours ? "bg-rose-600 dark:bg-rose-400" : "bg-brand-700 dark:bg-brand-300"}`} style={{ width: `${Math.max(2, share * 100)}%` }} />
              </span>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{r.example}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-sm leading-6">The bars use a log scale: each step along the bar is ten times more work, or the O(n²) bar would not fit on any screen. Swapping a pair-by-pair check for a hash map turns O(n²) into O(n).</p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">Step counts are idealised (log base 2, no constant factors) and one million steps a second is a round figure, not a measurement of any computer.</p>
    </Lab>
  );
}
