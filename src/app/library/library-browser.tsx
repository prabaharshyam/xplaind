"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import type { LibraryItem } from "@/lib/content/library";
import type { ThemeId } from "@/lib/themes";
import { ProTag } from "@/components/pro-tag";
import { EmptyState, fieldControl } from "@/components/app";
import { secondaryButtonSm } from "@/components/ui";
import { isFreeLesson, proOnSale } from "@/lib/lesson-access";
import { levelText } from "@/lib/levels";

const LEVELS = ["B1", "B2", "B3", "I1", "I2", "I3", "P1", "P2", "P3"] as const;
const PAGE = 30;
const lessonId = (i: LibraryItem) => i.key.replace(/^lesson:/, "");

const field = `${fieldControl} sm:text-sm`;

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
  // PAY-23: the free lessons or the Pro lessons, only while passes are on sale.
  const sale = proOnSale();
  const plan = sale ? params.get("plan") : null;
  const q = params.get("q") ?? "";
  const [shown, setShown] = useState(PAGE);
  const active = [topic, level, plan].filter(Boolean).length;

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
      if (plan && i.level && isFreeLesson({ id: lessonId(i), level: i.level }) !== (plan === "free")) return false;
      if (words.length) {
        const hay = `${i.title} ${i.summary} ${i.tags.join(" ")}`.toLowerCase();
        if (!words.every((w) => hay.includes(w))) return false;
      }
      return true;
    });
  }, [items, topic, level, plan, q]);

  return (
    <div className="flex flex-col gap-3">
      <div className={`grid grid-cols-2 gap-2 ${sale ? "md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]" : "md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]"}`}>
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
        {sale && (
          <label className="col-span-2 md:col-span-1">
            <span className="sr-only">Free or Pro</span>
            <select aria-label="Free or Pro" value={plan ?? ""} onChange={(e) => set("plan", e.target.value || null)} className={field}>
              <option value="">Free and Pro</option>
              <option value="free">Free lessons</option>
              <option value="pro">Pro lessons</option>
            </select>
          </label>
        )}
      </div>

      <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-3">
        <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">
          <span className="font-medium text-zinc-900 tabular-nums dark:text-zinc-100">{results.length}</span> {results.length === 1 ? "lesson" : "lessons"}
        </p>
        {active > 0 && (
          <button type="button" onClick={() => router.replace(pathname, { scroll: false })} className="min-h-11 px-2 text-sm font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
            Clear filters
          </button>
        )}
      </div>

      {results.length > 0 && (
        <ul aria-label="Results" className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
          {results.slice(0, shown).map((i) => (
            <li key={i.key} className="relative flex items-center gap-3 px-4 py-3 transition-colors duration-100 hover:bg-zinc-50 has-[a:active]:bg-zinc-100 md:px-5 dark:hover:bg-white/5 dark:has-[a:active]:bg-white/10">
              {/* The link is the title only, stretched over the row, so a screen reader hears the title, not the whole row. */}
              <div className="min-w-0 flex-1">
                <Link href={i.href} className="block text-card leading-6 font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-brand-700">
                  {i.title}
                </Link>
                <ProTag id={lessonId(i)} level={i.level} className="mt-0.5 mb-1" />
                <span className="block truncate text-sm text-zinc-600 dark:text-zinc-400">
                  {[
                    i.level ? levelText(i.level) : null,
                    i.topics.map((t) => topics.find((x) => x.id === t)?.label ?? t)[0] ?? null,
                    i.videos > 0 ? `${i.videos} video ${i.videos === 1 ? "lesson" : "lessons"}` : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
                <span className="mt-0.5 line-clamp-1 block text-sm text-zinc-700 max-sm:hidden dark:text-zinc-300">{i.summary}</span>
              </div>
              <span aria-hidden="true" className="text-zinc-400">
                ›
              </span>
            </li>
          ))}
        </ul>
      )}
      {results.length > shown && (
        <button type="button" onClick={() => setShown((n) => n + PAGE)} className={`${secondaryButtonSm} mt-3 self-center`}>
          Show more ({results.length - shown} left)
        </button>
      )}
      {results.length === 0 && <EmptyState icon="search" title="No lessons match" text="Nothing matches. Clear a filter or try another word." />}
    </div>
  );
}
