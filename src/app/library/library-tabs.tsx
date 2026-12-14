"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Icon } from "@/components/art/icons";
import type { IconName } from "@/lib/themes";

export type LibraryTab = { href: string; label: string; note: string; icon: IconName };

/**
 * LY-5 (2026-12-14, owner): the Library's five parts as one row of cards. Each is its own address under /library,
 * so the hero and this row stay put and only the part below changes; the open one is marked as the current page.
 */
export function LibraryTabs({ tabs }: { tabs: LibraryTab[] }) {
  const path = usePathname();
  const row = useRef<HTMLUListElement>(null);
  // On a phone the row scrolls sideways: bring the open part into view, without moving the page up or down.
  useEffect(() => {
    const ul = row.current;
    const li = ul?.querySelector<HTMLElement>('[aria-current="page"]')?.parentElement;
    if (ul && li && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = li.offsetLeft - ul.offsetLeft - 16;
  }, [path]);
  return (
    <nav aria-label="Library" className="mx-auto max-w-page px-4 pt-4 sm:pt-6 md:px-6">
      {/* Phones: one row that scrolls sideways, so the list starts on the first screen. From 1024 px a grid, five across
          from 1280 px; every label stays on one line so the five cards match (owner, 2026-12-14). */}
      <ul ref={row} className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 sm:gap-3 md:-mx-6 md:scroll-px-6 md:px-6 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-3 lg:overflow-visible lg:px-0 lg:pb-0 xl:grid-cols-5">
        {tabs.map((t) => {
          const on = path === t.href;
          return (
            <li key={t.href} className="shrink-0 snap-start">
              <Link
                href={t.href}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={`group flex h-full items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 sm:p-3.5 ${
                  on
                    ? "border-brand-700 bg-brand-50 ring-1 ring-brand-700 dark:border-brand-400 dark:bg-brand-950 dark:ring-brand-400"
                    : "border-zinc-200 bg-white hover:border-brand-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-brand-700"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid size-8 shrink-0 place-items-center rounded-full sm:size-9 ${on ? "bg-brand-700 text-white dark:bg-brand-400 dark:text-brand-950" : "bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200"}`}
                >
                  <Icon name={t.icon} size={18} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-5 font-semibold whitespace-nowrap group-hover:underline sm:text-[15px]">{t.label}</span>
                  <span className="mt-0.5 hidden text-sm whitespace-nowrap text-zinc-600 sm:block dark:text-zinc-400">{t.note}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
