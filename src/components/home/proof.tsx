import type { ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import type { IconName } from "@/lib/themes";

// HM-9 (2026-11-29, owner: "this section does not look great, make a beautiful design"): the two figure blocks of the
// proof band were bare numbers on a tinted background. They are now two clear things: "What is inside" as four cards with
// an icon tile each, and "Why now" as one deep-teal panel for the market figures, with a small honest picture beside
// each: a share bar only where the figure is a share (16%), never an invented chart. Sea glass, not brass: brass is
// kept for what a learner earns (docs/brand.md).

export type Figure = { value: string; label: string };
type Heading = "h2" | "h3";

/** What is inside Xplaind, counted: four cards, two across on a phone, four across from 768 px. */
export function InsideToday({ stats, heading: H }: { stats: Figure[]; heading: Heading }) {
  return (
    <div>
      <H id="trust-heading" className="font-display text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
        What is inside, today
      </H>
      <p className="mt-3 max-w-xl text-lg leading-8 text-zinc-800 dark:text-brand-100">No paid rankings, no ads. Every course is picked on merit.</p>
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {/* HD-3 (2026-12-05): the number is the picture, set large; the small icon tiles above it are gone. */}
        {stats.map((m) => (
          <div key={m.label} className="flex flex-col-reverse justify-end rounded-3xl bg-white p-5 md:p-7 dark:bg-white/5">
            <dt className="mt-3 text-sm leading-5 text-zinc-700 md:text-base md:leading-6 dark:text-brand-100">{m.label}</dt>
            <dd className="font-display text-5xl leading-none font-semibold tracking-[-0.04em] text-brand-900 tabular-nums md:text-6xl lg:text-7xl dark:text-white">{m.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const TrendUp = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 17l6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </svg>
);

const MARKET_ICONS: (IconName | "trend")[] = ["people", "trend", "code", "target"];

/** A figure that is a plain share ("16%") gets a bar filled to that share. A growth figure ("+32%") or a count gets none. */
const shareOf = (value: string): number | null => {
  const m = /^(\d{1,3})%$/.exec(value.trim());
  return m ? Math.min(100, Number(m[1])) : null;
};

/** The market behind the promise: one deep-teal panel, the figures dated and sourced. */
export function WhyNow({ stats, checked, heading: H, children }: { stats: Figure[]; checked: string; heading: Heading; children?: ReactNode }) {
  return (
    <div className="xp-grow overflow-hidden rounded-3xl bg-brand-800 p-6 text-white md:p-10 dark:bg-brand-950 dark:ring-1 dark:ring-white/10">
      <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-200">Why now</p>
          <H className="mt-2 font-display text-2xl font-semibold tracking-tight md:text-3xl">India&apos;s AI job market</H>
        </div>
        <p className="text-sm text-brand-100">
          <a href="#market-sources" className="underline underline-offset-4 hover:text-white">
            Sources
          </a>
          , checked {checked}
        </p>
      </div>
      <dl className="mt-6 grid divide-y divide-white/15 md:mt-8 md:grid-cols-3 md:divide-x md:divide-y-0">
        {stats.map((m, i) => {
          const icon = MARKET_ICONS[i % MARKET_ICONS.length];
          const share = shareOf(m.value);
          return (
            <div key={m.label} className="flex flex-col-reverse justify-end gap-1 py-5 first:pt-0 last:pb-0 md:px-8 md:py-0 md:first:pl-0 md:last:pr-0">
              <dt className="text-sm leading-5 text-brand-100">{m.label}</dt>
              <dd>
                <span className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-white/10 text-brand-300" aria-hidden="true">
                    {icon === "trend" ? <TrendUp /> : <Icon name={icon} size={20} />}
                  </span>
                  <span className="font-display text-5xl leading-none font-semibold tracking-tight tabular-nums md:text-6xl">{m.value}</span>
                </span>
                {/* Inside the dd, so the list stays valid. Only a real share gets a bar; the others keep the space on wide screens so the three line up. */}
                <span aria-hidden="true" className={`mt-3 h-1.5 overflow-hidden rounded-full bg-white/15 ${share === null ? "hidden md:invisible md:block" : "block"}`}>
                  <span className="block h-full rounded-full bg-brand-300" style={{ width: `${share ?? 0}%` }} />
                </span>
              </dd>
            </div>
          );
        })}
      </dl>
      {children}
    </div>
  );
}
