import { PageHero } from "@/components/page-hero";
import { getGlossary, getStops } from "@/lib/content";
import { libraryItems } from "@/lib/content/library";
import { THEMES } from "@/lib/themes";
import { papersData } from "../papers/papers-body";
import { LibraryTabs } from "./library-tabs";

/**
 * LY-5 (2026-12-14, owner): one Library with five parts: Videos (the default), Glossary, Papers and free books,
 * All lessons and Lessons by topic. The hero and the row of parts are this layout, so they stay while the part changes.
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
          { href: "/library", label: "Videos", note: `${videos} videos`, icon: "play" },
          { href: "/library/glossary", label: "Glossary", note: `${getGlossary().length} AI terms`, icon: "search" },
          { href: "/library/papers", label: "Papers and free books", note: `${papers.length} papers, ${books.length} books`, icon: "book" },
          { href: "/library/lessons", label: "All lessons", note: `${stops.length} lessons`, icon: "table" },
          { href: "/library/topics", label: "Lessons by topic", note: `${topics} topics`, icon: "map" },
        ]}
      />
      <div className="mx-auto max-w-page px-4 pt-6 pb-10 md:px-6">{children}</div>
    </main>
  );
}
