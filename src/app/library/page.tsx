import { pageMeta } from "@/lib/seo";
import { Icon } from "@/components/art/icons";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Cover } from "@/components/art/cover";
import { PageHero } from "@/components/page-hero";
import { getStops } from "@/lib/content";
import { libraryItems, TOPIC_LABEL } from "@/lib/content/library";
import { getGlossary } from "@/lib/content";
import { getLibrary } from "@/lib/content/papers";
import { XPLORABLES } from "@/lib/xplorables/catalog";
import type { IconName } from "@/lib/themes";
import { THEMES } from "@/lib/themes";
import { LibraryBrowser } from "./library-browser";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Library: Free AI Videos, Glossary, Papers and Books", "AI Library"],
  description:
    "Free AI video lessons, a plain-English AI glossary, landmark research papers, free books and interactive Xplorables, by topic and level. Every lesson is one tap away.",
  path: "/library",
});

export default function LibraryPage() {
  const items = libraryItems();
  const channels = [...new Set(items.flatMap((i) => (i.kind === "video" && i.channel ? [i.channel] : [])))].sort((a, b) => a.localeCompare(b));
  const topics = THEMES.map((t) => ({ id: t.id, label: TOPIC_LABEL[t.id] })).filter((t) => items.some((i) => i.topics.includes(t.id)));

  // LY-2: the old Topics page, now the "By topic" view of the Library: one card per subject.
  const stops = getStops();
  const topicCards = THEMES.map((t) => ({ ...t, lessons: stops.filter((s) => s.theme === t.id) })).filter((t) => t.lessons.length > 0);
  const topicGrid = (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {topicCards.map((t) => (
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

  // LY-4 (2026-12-14, owner): the Library is for videos, the glossary, papers and free books, and Xplorables.
  // Lessons are one button away ("All lessons"), not mixed into the list.
  const papers = getLibrary();
  const videoCount = items.filter((i) => i.kind === "video").length;
  const shelves: { href: string; label: string; note: string; icon: IconName }[] = [
    { href: "/videos", label: "Videos", note: `${videoCount} free video lessons from the best teachers`, icon: "play" },
    { href: "/glossary", label: "Glossary", note: `${getGlossary().length} AI terms in plain English`, icon: "search" },
    {
      href: "/papers",
      label: "Papers and free books",
      note: `${papers.filter((p) => p.kind === "paper").length} landmark papers, ${papers.filter((p) => p.kind === "book").length} free books`,
      icon: "book",
    },
    { href: "/xplorables", label: "Xplorables", note: `${XPLORABLES.length} AI ideas you can move and try`, icon: "bolt" },
  ];

  return (
    <main>
      <PageHero shape="magnifier"
        theme="ai-basics"
        seed="library"
        icon="search"
        eyebrow="Library"
        title="Videos, glossary, papers and free books"
        lead="Watch, look up a word, read the research or play with an idea."
      />
      <nav aria-label="Library shelves" className="mx-auto max-w-page px-4 pt-4 sm:pt-6 md:px-6">
        <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {shelves.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="group flex h-full items-center gap-2.5 rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 transition-colors sm:items-start sm:gap-3 sm:p-4 hover:border-brand-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-brand-700"
              >
                <span aria-hidden="true" className="grid size-8 shrink-0 sm:size-10 place-items-center rounded-full bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200">
                  <Icon name={s.icon} size={20} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm leading-5 font-semibold group-hover:underline sm:text-base">{s.label}</span>
                  <span className="mt-0.5 hidden text-sm sm:block text-zinc-600 dark:text-zinc-400">{s.note}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mx-auto max-w-page px-4 pt-4 pb-8 sm:py-8 md:px-6">
        <Suspense>
          <LibraryBrowser items={items} topics={topics} channels={channels} topicGrid={topicGrid} />
        </Suspense>
      </div>
    </main>
  );
}
