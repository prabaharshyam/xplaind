"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { goButtonLg } from "@/components/ui";

export type FieldOption = {
  id: string;
  field: string;
  titles: string[];
  roles: { id: string; name: string; coding: string; months: number }[];
  weeks: string[];
};

/**
 * SW-4 (owner, 2026-12-03: "this looks random"): the "start from where you are" section as one chooser.
 * Pick your work on the left; the right shows the AI roles that fit, best first, and the first four weeks.
 * It is a tab list, so arrow keys move between fields and screen readers hear the panel change.
 */
export function FieldChooser({ fields }: { fields: FieldOption[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const f = fields[active];
  // MO-8: one underline that glides to the chosen row (Wispr's sliding indicator), on wide screens.
  const list = useRef<HTMLDivElement>(null);
  const [line, setLine] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const place = () => {
      const row = tabs.current[active];
      setLine(row ? row.offsetTop + row.offsetHeight - 1 : null);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? fields.length - 1 : step === undefined ? null : (active + step + fields.length) % fields.length;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <div className="mt-5 grid gap-3 md:mt-10 md:grid-cols-12 md:gap-10">
      <div
        role="tablist"
        aria-label="Where you are today"
        aria-orientation="vertical"
        onKeyDown={onKey}
        ref={list}
        className="relative -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:col-span-5 md:mx-0 md:flex-col md:gap-0 md:overflow-visible md:border-t md:border-zinc-200 md:px-0 md:pb-0 dark:md:border-zinc-800"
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
              className={`group relative flex min-h-11 shrink-0 snap-start items-center rounded-full px-4 text-left text-sm font-medium whitespace-nowrap ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:min-h-0 md:w-full md:items-baseline md:gap-5 md:rounded-none md:border-b md:border-zinc-200 md:px-0 md:py-5 md:whitespace-normal md:ring-0 dark:md:border-zinc-800 ${
                on
                  ? "bg-zinc-900 text-white ring-zinc-900 md:bg-transparent md:text-zinc-950 dark:bg-white dark:text-zinc-950 dark:ring-white dark:md:bg-transparent dark:md:text-white"
                  : "bg-white text-zinc-700 ring-zinc-200 hover:text-zinc-950 md:bg-transparent md:text-zinc-500 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-800 dark:hover:text-white dark:md:bg-transparent dark:md:text-zinc-400"
              }`}
            >
              <span aria-hidden="true" className="hidden w-6 shrink-0 font-mono text-xs tabular-nums md:inline">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="flex min-w-0 flex-1 flex-col md:gap-1">
                <span className="md:text-xl md:leading-7 md:font-semibold md:tracking-tight">{w.field}</span>
                <span className="hidden text-sm leading-6 font-normal text-zinc-500 md:block dark:text-zinc-400">{w.titles.slice(0, 3).join(" · ")}</span>
              </span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className={`hidden size-5 shrink-0 self-center transition-[opacity,translate] duration-300 ease-out md:block ${on ? "translate-x-0 opacity-100" : "-translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-40"}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          );
        })}
        {line !== null && (
          <span
            aria-hidden="true"
            style={{ translate: `0 ${line}px` }}
            className="pointer-events-none absolute top-0 left-0 hidden h-0.5 w-full bg-zinc-950 transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:block dark:bg-white"
          />
        )}
      </div>

      <div
        id="field-panel"
        role="tabpanel"
        aria-labelledby={`field-tab-${f.id}`}
        className="self-start rounded-2xl bg-white p-4 ring-1 ring-zinc-200 md:col-span-7 md:p-8 dark:bg-zinc-900 dark:ring-zinc-800"
      >
        <div key={f.id} className="motion-safe:animate-[fc-in_360ms_cubic-bezier(0.22,1,0.36,1)]">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">AI roles that fit you, best first</p>
          <ol className="mt-1 md:mt-3 divide-y divide-zinc-200 dark:divide-zinc-800">
            {f.roles.map((r, i) => (
              <li key={r.id}>
                <Link href={`/roadmap/${r.id}`} className="group flex min-h-11 items-center gap-4 py-2.5 md:py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
                  <span aria-hidden="true" className="w-6 shrink-0 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="text-base leading-6 font-semibold tracking-tight text-zinc-950 sm:text-lg md:text-xl md:leading-8 dark:text-white">{r.name}</span>
                    {i === 0 && <span className="shrink-0 whitespace-nowrap rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-900 dark:bg-brand-950 dark:text-brand-200">Best fit</span>}
                  </span>
                  <span className="hidden shrink-0 text-sm text-zinc-600 sm:block dark:text-zinc-400">
                    {r.coding} · about {r.months} months
                  </span>
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-zinc-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-zinc-900 dark:group-hover:text-white" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </Link>
              </li>
            ))}
          </ol>

          <div className="mt-8 hidden md:block">
            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Your first month</p>
            <ol className="relative mt-4 grid grid-cols-4 gap-4">
              <span aria-hidden="true" className="absolute top-[5px] right-0 left-0 h-px bg-zinc-200 dark:bg-zinc-800" />
              {f.weeks.map((w, i) => (
                <li key={i} className="relative">
                  <span aria-hidden="true" className="block size-[11px] rounded-full border-2 border-white bg-zinc-900 ring-1 ring-zinc-300 dark:border-zinc-900 dark:bg-white dark:ring-zinc-700" />
                  <span className="mt-3 block text-xs font-medium tracking-wide text-zinc-500 uppercase dark:text-zinc-400">Week {i + 1}</span>
                  <span className="mt-1 block text-sm leading-6 text-zinc-800 dark:text-zinc-200">{w}</span>
                </li>
              ))}
            </ol>
          </div>

          <Link href={`/switch/${f.id}`} className={`${goButtonLg} mt-3 w-full justify-center sm:w-auto md:mt-8`}>
            See my full plan
          </Link>
        </div>
      </div>
    </div>
  );
}
