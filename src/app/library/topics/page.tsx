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
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((t) => (
        <li key={t.id}>
          <Link
            href={`/topics/${t.id}`}
            className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900"
          >
            <Cover theme={t.id} seed={`topic-${t.id}`} className="h-28" iconSize={36} />
            <span className="p-4">
              <span className="block text-lg font-semibold group-hover:underline">{t.label}</span>
              <span className="mt-1 block text-card text-zinc-600 dark:text-zinc-400">
                {t.lessons.length} lessons · {t.lessons.slice(0, 3).map((l) => l.title).join(", ")}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
