import { pageMeta } from "@/lib/seo";
import { ExploreTools } from "@/components/explore-tools";
import type { Metadata } from "next";
import Link from "next/link";
import { AppPageHeader } from "@/components/app";
import { secondaryButtonSm } from "@/components/ui";
import { getInterviewViews, quizPoolFor } from "@/lib/content/interview";
import { PracticeView } from "./practice-view";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Interview Questions Practice: Flashcards & Quizzes", "AI Interview Practice: Flashcards"],
  description:
    "Practise AI interview questions with flashcards and quizzes on LLMs, RAG, agents, ML and system design. Answer out loud, then check the model answer.",
  path: "/practice",
});

export default function PracticePage() {
  const questions = getInterviewViews();
  const counts: Record<string, number> = { all: questions.length };
  for (const q of questions) counts[q.topic] = (counts[q.topic] ?? 0) + 1;
  return (
    <main>
      {/* SE-11 (2026-11-18, site review): the cards come first, so "Start practising" is on the first screen of a phone.
          UX-28 row 5 (2026-12-16): an app header in place of the website band, on the shared app canvas. */}
      <div className="mx-auto flex w-full max-w-[72rem] flex-col gap-6 px-4 pt-6 pb-16 md:px-8 md:pt-8 md:pb-24">
        <AppPageHeader label="practice"
          title="Practise until you can say the answer out loud"
          subtitle="Reading an answer is easy; saying it is the hard part. Say yours, check it, rate it. Questions you miss come back first."
          actions={
            <Link href="/interview" className={secondaryButtonSm}>
              Browse all questions
            </Link>
          }
        />
        <PracticeView topic={null} questions={questions} quizPool={quizPoolFor(null)} counts={counts} />
      </div>
      <ExploreTools current="/practice" />
    </main>
  );
}
