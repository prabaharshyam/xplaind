import { PageHero } from "@/components/page-hero";
import { pageMeta } from "@/lib/seo";
import { PapersBody, papersData } from "./papers-body";

export const metadata = pageMeta({
  title: "AI research papers and free AI books (PDF)",
  description:
    "The papers that built modern AI, from Attention Is All You Need to DeepSeek-R1, and free AI books shared by their authors, each with a line in simple English on why to read it.",
  path: "/papers",
});

/** LB-1, LB-2: landmark papers and free books, grouped by topic; downloads need a free account. */
export default function PapersPage() {
  const { books, papers } = papersData();

  return (
    <main>
      <PageHero shape="paperStack"
        theme="llm"
        seed="papers"
        icon="book"
        eyebrow="Library"
        title="Research papers and free AI books"
        lead={`${papers.length} papers that built modern AI and ${books.length} free books, each with one plain line on why it matters. Downloads come with your account.`}
      />
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
        <PapersBody />
      </div>
    </main>
  );
}
