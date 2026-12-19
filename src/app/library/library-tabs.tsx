"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type LibraryTab = { href: string; label: string; count: number; note: string };

/**
 * LY-5 (2026-12-14, owner): the Library's five parts. UX-28 backlog row 9 (2026-12-16): one row of underline tabs
 * instead of tile-tabs over a second tab row. Each part is its own address under /library, so the header and this
 * row stay put and only the part below changes; the open one is marked as the current page.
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
    <nav aria-label="Library" className="mx-auto max-w-page px-4 pt-4 md:px-6 md:pt-6">
      <ul ref={row} className="-mx-4 flex gap-1 overflow-x-auto border-b border-zinc-200 px-4 no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:mx-0 md:px-0 dark:border-zinc-800">
        {tabs.map((t) => {
          const on = path === t.href;
          return (
            <li key={t.href} className="shrink-0">
              <Link
                href={t.href}
                scroll={false}
                aria-current={on ? "page" : undefined}
                className={`relative -mb-px flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 md:text-[0.9375rem] ${
                  on ? "border-brand-700 text-zinc-950 dark:border-brand-300 dark:text-white" : "border-transparent text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100"
                }`}
              >
                {t.label}
                <span className="sr-only">: {t.note}</span>
                <span
                  aria-hidden="true"
                  className={`rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${on ? "bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-200" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}`}
                >
                  {t.count}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
