import type { Metadata } from "next";
import Link from "next/link";
import { Cover } from "@/components/art/cover";
import { pageMeta } from "@/lib/seo";
import { getStops } from "@/lib/content";
import { THEMES } from "@/lib/themes";

export const metadata: Metadata = pageMeta({
  title: ["AI Lessons by Topic", "AI Topics"],
  description: "AI lessons grouped by subject: AI basics, Python, language models, RAG, agents, MLOps and more. Pick a topic to see its lessons.",
  path: "/library/topics",
});

/** LY-2, LY-5: the old Topics page, now the Library's "Lessons by topic" part: one card per subject. */
export default function LibraryTopicsPage() {
  const stops = getStops();
  const cards = THEMES.map((t) => ({ ...t, lessons: stops.filter((s) => s.theme === t.id) })).filter((t) => t.lessons.length > 0);
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((t) => (
        <li key={t.id}>
          <Link
            href={`/topics/${t.id}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] transition-[box-shadow,transform] duration-150 ease-out hover:ring-zinc-900/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:scale-[0.99] dark:bg-zinc-900 dark:ring-white/10 dark:hover:ring-white/20"
          >
            <Cover theme={t.id} seed={`topic-${t.id}`} className="h-24" iconSize={32} />
            <span className="flex min-w-0 flex-1 flex-col p-4">
              <span className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 text-base font-semibold">{t.label}</span>
                <span className="shrink-0 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">{t.lessons.length} lessons</span>
              </span>
              <span className="mt-1 line-clamp-2 block text-sm text-zinc-600 dark:text-zinc-400">{t.lessons.slice(0, 3).map((l) => l.title).join(", ")}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
