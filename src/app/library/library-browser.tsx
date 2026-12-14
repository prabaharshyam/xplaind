"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { LibraryItem } from "@/lib/content/library";
import type { ThemeId } from "@/lib/themes";
import { levelText } from "@/lib/levels";

const LEVELS = ["B1", "B2", "B3", "I1", "I2", "I3", "P1", "P2", "P3"] as const;
const PAGE = 30;

const chip = (on: boolean) =>
  `inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
    on ? "bg-brand-700 text-white shadow-sm" : "bg-white text-zinc-800 ring-1 ring-zinc-300 hover:bg-brand-50 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-brand-950"
  }`;
const field = "min-h-11 w-full min-w-0 rounded-2xl border border-zinc-300 bg-white px-3 text-base sm:text-sm dark:border-zinc-700 dark:bg-zinc-950";

/**
 * RM-10, LY-3, LY-5: the Library's "All lessons" part. Every lesson, searchable and filtered by topic and level, in
 * compact rows. Filters live in the address, so a topic or level tag on a lesson opens the right list.
 */
export function LibraryBrowser({ items, topics }: { items: LibraryItem[]; topics: { id: ThemeId; label: string }[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const topic = params.get("topic") as ThemeId | null;
  const level = params.get("level");
  const q = params.get("q") ?? "";
  const [shown, setShown] = useState(PAGE);
  const active = [topic, level].filter(Boolean).length;

  const set = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    setShown(PAGE);
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return items.filter((i) => {
      if (topic && !i.topics.includes(topic)) return false;
      if (level && i.level !== level) return false;
      if (words.length) {
        const hay = `${i.title} ${i.summary} ${i.tags.join(" ")}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }, [items, topic, level, q]);

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,1.6fr)_repeat(2,minmax(0,1fr))]">
        <label className="col-span-2 md:col-span-1">
          <span className="sr-only">Search</span>
          <input type="search" value={q} onChange={(e) => set("q", e.target.value)} placeholder="Search lessons: RAG, Python, agents…" className={field} />
        </label>
        <label>
          <span className="sr-only">Topic</span>
          <select aria-label="Topic" value={topic ?? ""} onChange={(e) => set("topic", e.target.value || null)} className={field}>
            <option value="">All topics</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Level</span>
          <select aria-label="Level" value={level ?? ""} onChange={(e) => set("level", e.target.value || null)} className={field}>
            <option value="">All levels</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>
                {levelText(l)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-zinc-700 dark:text-zinc-300">
          {results.length} {results.length === 1 ? "lesson" : "lessons"}
        </p>
        {active > 0 && (
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="min-h-11 px-2 text-sm font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
            Clear filters
          </button>
        )}
      </div>

      <ul aria-label="Results" className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
        {results.slice(0, shown).map((i) => (
          <li key={i.key} className="relative py-3">
            {/* The link is the title only, stretched over the row, so a screen reader hears the title, not the whole row. */}
            <div className="min-w-0">
              <Link href={i.href} className="block leading-6 font-semibold hover:underline after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-brand-700">
                {i.title}
              </Link>
              <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
                {[
                  i.level ? levelText(i.level) : null,
                  i.topics.map((t) => topics.find((x) => x.id === t)?.label ?? t)[0] ?? null,
                  i.videos > 0 ? `${i.videos} video ${i.videos === 1 ? "lesson" : "lessons"}` : null,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
              <span className="mt-1 line-clamp-1 block text-sm text-zinc-700 max-sm:hidden dark:text-zinc-300">{i.summary}</span>
            </div>
          </li>
        ))}
      </ul>
      {results.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + PAGE)} className={`${chip(false)} self-center`}>
          Show more ({results.length - shown} left)
        </button>
      )}
      {results.length === 0 && <p className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">Nothing matches. Clear a filter or try another word.</p>}
    </div>
  );
}
