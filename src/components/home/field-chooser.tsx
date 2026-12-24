"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { arrowLink, pressCard } from "@/components/ui";
import { FigNo, Figure } from "@/components/notebook";

export type FieldOption = {
  id: string;
  field: string;
  titles: string[];
  roles: { id: string; name: string; coding: string; time: string }[];
  weeks: string[];
};

/**
 * SW-4 (owner, 2026-12-03: "this looks random"): the "start from where you are" section as one chooser.
 * Pick your work in the row of choices; the panel shows the AI roles that fit, best first, and the first four weeks.
 * It is a tab list, so arrow keys move between fields and screen readers hear the panel change.
 * HD-6: the panel is a notebook figure, roles numbered 01 to 03 and the first month as four ruled columns.
 */
/**
 * Owner, 2026-12-21: all six choices on one line (from 1280 px; a sideways row below that). The chips show a shorter name; each short name is part
 * of the full one, which stays the accessible name (WCAG 2.5.3, label in name).
 */
const SHORT: Record<string, string> = {
  "application-support": "Production support",
  infrastructure: "Cloud operations",
  testing: "Software testing",
};

export function FieldChooser({ fields }: { fields: FieldOption[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const f = fields[active];

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? fields.length - 1 : step === undefined ? null : (active + step + fields.length) % fields.length;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className="mt-6 md:mt-10">
      {/* HD-6: the fields are one row of choices above the figure: a sideways row below 1280 px, one line from there. */}
      <div
        role="tablist"
        aria-label="Where you are today"
        aria-orientation="horizontal"
        onKeyDown={onKey}
        className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pt-1 pb-1 no-scrollbar max-xl:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:-mx-12 md:scroll-px-12 md:px-12 xl:mx-0 xl:overflow-visible xl:px-0"
      >
        {fields.map((w, i) => {
          const on = i === active;
          return (
            <button
              key={w.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`field-tab-${w.id}`}
              role="tab"
              aria-label={SHORT[w.id] ? w.field : undefined}
              type="button"
              aria-selected={on}
              aria-controls="field-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex min-h-11 shrink-0 snap-start items-center rounded-full px-5 text-sm font-medium whitespace-nowrap ring-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${pressCard} ${
                on
                  ? "bg-zinc-950 text-white ring-zinc-950 dark:bg-white dark:text-zinc-950 dark:ring-white"
                  : "bg-white text-zinc-900 ring-zinc-300 hover:ring-zinc-950 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-600 dark:hover:ring-white"
              }`}
            >
              {SHORT[w.id] ?? w.field}
            </button>
          );
        })}
      </div>

      <Figure caption={<><FigNo below={2} md={2} lg={3} /> plan for {f.field.toLowerCase()}</>} className="mt-5 md:mt-8">
        <div id="field-panel" role="tabpanel" aria-labelledby={`field-tab-${f.id}`} className="p-5 md:p-8">
          <div key={f.id} className="grid gap-8 motion-safe:animate-[fc-in_360ms_cubic-bezier(0.22,1,0.36,1)] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-0">
            <div className="lg:pr-10">
              <p className="font-mono text-xs text-zinc-600 md:text-sm dark:text-zinc-400">ai roles that fit you, best first</p>
              <ol className="mt-2 divide-y divide-dashed divide-zinc-300 border-t border-dashed border-zinc-300 md:mt-3 dark:divide-zinc-700 dark:border-zinc-700">
                {f.roles.map((r, i) => (
                  <li key={r.id}>
                    <Link href={`/roadmap/${r.id}`} className={`group flex min-h-11 items-center gap-4 rounded-2xl py-3.5 ${pressCard} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}>
                      <span aria-hidden="true" className="w-6 shrink-0 font-mono text-sm text-brand-800 tabular-nums dark:text-brand-300">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-base leading-6 font-semibold tracking-tight text-zinc-950 sm:text-lg dark:text-white">{r.name}</span>
                          {i === 0 && <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-brand-900 dark:bg-brand-950 dark:text-brand-200">Best fit</span>}
                        </span>
                        <span className="text-sm text-zinc-600 dark:text-zinc-400">
                          {r.coding} · {r.time}
                        </span>
                      </span>
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-zinc-900 dark:group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 6l6 6-6 6" />
                      </svg>
                    </Link>
                  </li>
                ))}
              </ol>
              <Link href={`/switch/${f.id}`} className={`${arrowLink} mt-4`}>
                See my full plan <span aria-hidden="true">→</span>
              </Link>
            </div>

            {/* The first month, four weeks like ruled columns (from 768 px; phones keep the page short). */}
            <div className="hidden md:block lg:border-l lg:border-dashed lg:border-zinc-300 lg:pl-10 dark:lg:border-zinc-700">
              <p className="font-mono text-sm text-zinc-600 dark:text-zinc-400">your first month</p>
              <ol className="mt-4 grid grid-cols-2 gap-x-6 gap-y-6">
                {f.weeks.map((w, i) => (
                  <li key={i}>
                    <span className="block border-b border-zinc-950 pb-2 font-mono text-sm text-brand-800 dark:border-white dark:text-brand-300">week {i + 1}</span>
                    <span className="mt-3 block text-sm leading-6 text-zinc-800 dark:text-zinc-200">{w}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Figure>
    </div>
  );
}
