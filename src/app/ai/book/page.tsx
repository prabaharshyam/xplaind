import { pageMeta } from "@/lib/seo";
import { ExploreTools } from "@/components/explore-tools";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ToolGuide, type GuideItem } from "@/components/tool-guide";
import { MiniNotes } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import { aiEnabled } from "@/lib/ai/settings";
import { proOpen } from "@/lib/billing/config";
import { TIER_LIMITS } from "@/lib/billing/plans";
import { NOTES_TRIES } from "@/lib/product-facts";
import { BookStudio } from "./book-studio";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["Turn Notes Into Flashcards and Tests: AI Study Tool for PDFs", "Turn Notes Into Flashcards and Tests"],
  description:
    "Open your PDF, Word or PowerPoint notes and get flashcards, a timed test and short notes made from them. Every answer shows the page it came from.",
  path: "/ai/book",
});

const STEPS: GuideItem[] = [
  { title: "Open your file", text: "A PDF, Word, PowerPoint, .txt or .md file, up to 60 MB. It is read on your device and kept there as a study set." },
  { title: "Pick the chapters", text: "Study the whole file, or only the part your exam or interview covers." },
  { title: "Choose how to study", text: "Get notes, flashcards or a timed test, or ask a question of your own." },
];

const BENEFITS: GuideItem[] = [
  { title: "Find the gaps before the exam does", text: "Take a timed multiple-choice test of 5 to 25 questions. The report shows your score for each chapter and the pages to read again." },
  { title: "Spend your time on what you missed", text: "A retest asks new questions on the sections you found hardest, so you don't start from page one again." },
  { title: "Still remember it next month", text: "Cards you know come back after longer and longer gaps. Cards you miss come back tomorrow." },
  { title: "Check every answer yourself", text: "Notes, cards, tests and answers show the page and the exact words they came from. When your file doesn't cover a question, it says so." },
  { title: "Start with the short version", text: "Long chapter? Get a summary or detailed notes first, then test yourself." },
  { title: "Keep your cards", text: "Download any deck as a CSV file that Anki and most flashcard apps can open." },
];

const FAQS = [
  {
    q: "How do I turn a PDF into flashcards?",
    a: "Open the PDF in Study from my notes & books, choose the chapters, pick Flashcards and say how many you want. The cards are written only from your file, and each one shows its page.",
  },
  {
    q: "Is my file uploaded?",
    a: "The file itself stays on your device. When you ask for notes, cards, a test or an answer, only the passages it needs are sent to the AI (Claude, from Anthropic) to write it. Xplaind does not keep your file or those passages on its servers.",
  },
  {
    q: "Can I trust the answers?",
    a: "Every note, card and test question must quote your file, and any whose quote is not found there is dropped. AI can still make mistakes, so each one shows its page for you to check.",
  },
  {
    q: "Does it only work for AI topics?",
    a: "No. Use any textbook, slides or notes with text you can select. For scanned pages and pictures, Pro can read up to 30 pictures in a file, and asks you first.",
  },
  ...(proOpen()
    ? [
        {
          q: "What can I do before I pay?",
          a: `A free account includes ${NOTES_TRIES}. With a Pro pass you can make up to ${TIER_LIMITS.pro.book} sets and ask up to ${TIER_LIMITS.pro.notes} questions a day.`,
        },
      ]
    : []),
];

/** MB-1 to MB-5, MB-8 to MB-10: "Study from my notes & books" (renamed from "Ask me from my book" on 2026-11-06). The book is read in the browser and, since MB-13, kept on the device as a study set; never on our servers. */
export default function BookPage() {
  return (
    <main>
      {/* CR-1 (2026-12-29): the tool keeps its name in the eyebrow; the title says what a learner gets. */}
      <PageHero
        demo={<ProductFrame tone={toolTone("/ai/book")} label="Study from my notes"><MiniNotes /></ProductFrame>} shape="openBook"
        theme="retrieval"
        seed="ask-my-book"
        icon="book"
        eyebrow="Study from my notes & books"
        title="Turn your notes into tests and flashcards"
        lead="Rereading feels like studying, but a test shows what you really know. Open a PDF, Word or PowerPoint file and study from tests and cards that show the page behind every answer."
        crumbs={[{ href: "/practice", label: "Practice" }]}
      />
      {/* APP-4: wide enough for the notes workspace's Ask panel; the other screens keep their reading width. */}
      <div id="notes-tool" className="mx-auto max-w-page scroll-mt-20 px-4 py-8">
        {/* AG-1: needs an account once sign-ups are open; while they are on hold, guests keep their limits (SU-5). */}
        <BookStudio
          aiOn={aiEnabled()}
          pitch={{ title: "Sign up, then open your first file", text: `A free account includes ${NOTES_TRIES}. Your file stays on your device; only the passages it needs go to the AI.` }}
        />
      </div>
      <ToolGuide
        id="notes-guide"
        eyebrow="how it works"
        title="From file to first test in three steps"
        lead="Your notes already hold what you need to learn. This turns them into something that asks you back."
        steps={STEPS}
        benefitsTitle="What it does that rereading can't"
        benefits={BENEFITS}
        faqTitle="Questions about studying from your notes"
        faqs={FAQS}
        cta={{ href: "#notes-tool", label: "Open my first file" }}
      />
      <ExploreTools current="/ai/book" />
    </main>
  );
}
