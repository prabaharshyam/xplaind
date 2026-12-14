import type { Metadata } from "next";
import { Suspense } from "react";
import { pageMeta } from "@/lib/seo";
import { libraryItems, TOPIC_LABEL } from "@/lib/content/library";
import { THEMES } from "@/lib/themes";
import { LibraryBrowser } from "../library-browser";

export const metadata: Metadata = pageMeta({
  title: ["All AI Lessons: Search by Topic and Level", "All AI Lessons"],
  description: "Every Xplaind AI lesson in one list, from AI basics and Python to RAG, agents and MLOps. Search, or filter by topic and level.",
  path: "/library/lessons",
});

/** LY-5: every lesson, searchable and filtered by topic and level (RM-10, LY-1, LY-3). */
export default function LibraryLessonsPage() {
  const items = libraryItems().filter((i) => i.kind === "lesson");
  const topics = THEMES.map((t) => ({ id: t.id, label: TOPIC_LABEL[t.id] })).filter((t) => items.some((i) => i.topics.includes(t.id)));
  return (
    <Suspense>
      <LibraryBrowser items={items} topics={topics} />
    </Suspense>
  );
}
