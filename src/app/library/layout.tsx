import Link from "next/link";
import { IconTile } from "@/components/app";
import { PageHero } from "@/components/page-hero";
import { pressItem } from "@/components/ui";
import { XPLORABLES } from "@/lib/xplorables/catalog";
import { getGlossary, getStops } from "@/lib/content";
import { libraryItems } from "@/lib/content/library";
import { THEMES } from "@/lib/themes";
import { papersData } from "../papers/papers-body";
import { LibraryTabs } from "./library-tabs";

/**
 * LY-5 (2026-12-14, owner): one Library with five parts: Videos (the default), Glossary, Papers and free books,
 * All lessons and Lessons by topic. The header and the row of parts are this layout, so they stay while the part changes.
 */
export default function LibraryLayout({ children }: { children: React.ReactNode }) {
  const stops = getStops();
  const videos = libraryItems().filter((i) => i.kind === "video").length;
  const { papers, books } = papersData();
  const topics = THEMES.filter((t) => stops.some((s) => s.theme === t.id)).length;
  return (
    <main>
      <PageHero
        shape="magnifier"
        theme="ai-basics"
        seed="library"
        icon="search"
        eyebrow="Library"
        title="Videos, glossary, papers and lessons"
        lead="Watch, look up a word, read the research or find any lesson."
      />
      {/* AQ-3 (2026-12-19): Xplorables left the top menu; it is one tap from the Library header instead. */}
      <div className="mx-auto max-w-page px-4 pt-4 md:px-6">
        <Link
          href="/xplorables"
          className={`group flex min-h-14 items-center gap-3 rounded-2xl bg-sky-50 p-3 ring-1 ring-sky-200/70 transition hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 sm:max-w-xl dark:bg-sky-500/10 dark:ring-sky-500/25 dark:hover:bg-sky-500/15 ${pressItem}`}
        >
          <IconTile icon="bolt" tone="sky" />
          <span className="min-w-0 flex-1">
            <span className="block text-card font-semibold text-zinc-900 dark:text-white">Xplorables</span>
            <span className="block text-sm text-zinc-700 dark:text-zinc-300">{XPLORABLES.length} AI ideas you can move and try</span>
          </span>
          <span aria-hidden="true" className="shrink-0 pr-1 text-zinc-500 transition-transform group-hover:translate-x-0.5 dark:text-zinc-400">
            →
          </span>
        </Link>
      </div>
      <LibraryTabs
        tabs={[
          { href: "/library", label: "Videos", count: videos, note: `${videos} videos` },
          { href: "/library/glossary", label: "Glossary", count: getGlossary().length, note: `${getGlossary().length} AI terms` },
          { href: "/library/papers", label: "Papers and free books", count: papers.length + books.length, note: `${papers.length} papers, ${books.length} books` },
          { href: "/library/lessons", label: "All lessons", count: stops.length, note: `${stops.length} lessons` },
          { href: "/library/topics", label: "Lessons by topic", count: topics, note: `${topics} topics` },
        ]}
      />
      <div className="mx-auto max-w-page px-4 pt-6 pb-10 md:px-6">{children}</div>
    </main>
  );
}
