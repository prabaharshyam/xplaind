"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { choice, goButtonLg, pressCard } from "@/components/ui";

export type FieldOption = {
  id: string;
  field: string;
  titles: string[];
  roles: { id: string; name: string; coding: string; months: number }[];
  weeks: string[];
};

/**
 * SW-4 (owner, 2026-12-03: "this looks random"): the "start from where you are" section as one chooser.
 * Pick your work in the row of choices; the panel shows the AI roles that fit, best first, and the first four weeks.
 * It is a tab list, so arrow keys move between fields and screen readers hear the panel change.
 */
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
      {/* HD-5: the fields are one row of choices above the panel (a sideways row on phones, wrapped from 768 px). */}
      <div
        role="tablist"
        aria-label="Where you are today"
        aria-orientation="horizontal"
        onKeyDown={onKey}
        className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pt-1 pb-1 no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:mx-0 md:flex-wrap md:overflow-visible md:px-0"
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
              type="button"
              aria-selected={on}
              aria-controls="field-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex min-h-11 shrink-0 snap-start items-center rounded-full px-5 text-sm font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:text-base ${pressCard} ${choice(on)}`}
            >
              {w.field}
            </button>
          );
        })}
      </div>

      <div
        id="field-panel"
        role="tabpanel"
        aria-labelledby={`field-tab-${f.id}`}
        className="mt-4 rounded-3xl bg-white p-5 ring-1 ring-zinc-200 md:mt-6 md:p-8 dark:bg-zinc-900 dark:ring-zinc-800"
      >
        <div key={f.id} className="grid gap-8 motion-safe:animate-[fc-in_360ms_cubic-bezier(0.22,1,0.36,1)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-14">
          <div>
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">AI roles that fit you, best first</p>
            <ol className="mt-2 divide-y divide-zinc-200 md:mt-3 dark:divide-zinc-800">
              {f.roles.map((r, i) => (
                <li key={r.id}>
                  <Link href={`/roadmap/${r.id}`} className={`group flex min-h-11 items-center gap-4 rounded-2xl py-3 ${pressCard} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}>
                    {/* The role's line: a numbered station, like the lines on the hero map. */}
                    <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full border-4 text-sm font-semibold tabular-nums ${i === 0 ? "border-brand-700 text-brand-800 dark:border-brand-300 dark:text-brand-200" : "border-zinc-300 text-zinc-700 dark:border-zinc-600 dark:text-zinc-300"}`}>
                      {i + 1}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="text-base leading-6 font-semibold tracking-tight text-zinc-950 sm:text-lg md:text-xl md:leading-8 dark:text-white">{r.name}</span>
                        {i === 0 && <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium whitespace-nowrap text-brand-900 dark:bg-brand-950 dark:text-brand-200">Best fit</span>}
                      </span>
                      <span className="hidden text-sm text-zinc-600 sm:block dark:text-zinc-400">
                        {r.coding} · about {r.months} months
                      </span>
                    </span>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-zinc-900 dark:group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ol>
            <Link href={`/switch/${f.id}`} className={`${goButtonLg} mt-5 w-full justify-center sm:w-auto`}>
              See my full plan
            </Link>
          </div>

          {/* The first month as four stations on a short line (from 768 px; phones keep the page short). */}
          <div className="hidden md:block">
            <p className="text-sm font-medium text-zinc-600 dark:text-zinc-400">Your first month</p>
            <ol className="relative mt-4">
              <span aria-hidden="true" className="absolute top-2 bottom-2 left-[7px] w-0.5 bg-zinc-200 dark:bg-zinc-700" />
              {f.weeks.map((w, i) => (
                <li key={i} className="relative pb-5 pl-9 last:pb-0">
                  <span aria-hidden="true" className="absolute top-1 left-0 size-4 rounded-full border-4 border-brand-700 bg-white dark:border-brand-300 dark:bg-zinc-900" />
                  <span className="block text-sm font-semibold text-zinc-900 dark:text-white">Week {i + 1}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-zinc-800 dark:text-zinc-200">{w}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
