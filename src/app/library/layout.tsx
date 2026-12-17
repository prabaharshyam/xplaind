import { PageHero } from "@/components/page-hero";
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
