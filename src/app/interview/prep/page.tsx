import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { secondaryButtonSm } from "@/components/ui";
import { Icon } from "@/components/art/icons";
import Link from "next/link";
import { ExploreTools } from "@/components/explore-tools";
import { getGlossary, getPaths, getStop } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { PrepStudio } from "./prep-studio";

export const metadata: Metadata = pageMeta({
  title: ["AI Interview Prep Plan: What to Cover Each Day", "AI Interview Prep Plan"],
  description: "Set your interview date and AI role. Get the questions to cover each day until then, mock interviews, a readiness score and a day-before checklist.",
  path: "/interview/prep",
});

/** PREP-1: a day-by-day question plan worked back from the learner's interview date. */
export default function InterviewPrepPage() {
  const paths = getPaths().map((p) => ({ id: p.id, name: p.name, top: p.top_interview ?? [] }));
  // PREP-5: the words a job post would use for each question: its lesson's key terms and their other spellings.
  const glossary = new Map(getGlossary().map((g) => [g.id, [g.term, ...g.also]]));
  const termsOf = (stopId: string) => (getStop(stopId)?.key_terms ?? []).flatMap((id) => glossary.get(id) ?? []);
  const questions = getInterviewViews().map((q) => ({
    id: q.id,
    question: q.question,
    short_answer: q.short_answer,
    deeper_answer: q.deeper_answer,
    level: q.level,
    topic: q.topic,
    paths: q.paths,
    often: q.often,
    terms: termsOf(q.stop.id),
  }));
  return (
    <main>
      {/* PREP-9: an app screen, so a plain title in place of the big hero. UX-28: an app header, title and one action. */}
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 pt-8 md:px-6 md:pt-10">
        <h1 className="text-2xl font-semibold tracking-[-0.03em] md:text-3xl">Your interview prep, day by day</h1>
        <Link href="/interview/reports" className={secondaryButtonSm}>
          <Icon name="book" size={15} />
          My interviews
        </Link>
      </div>
      <div className="mx-auto max-w-3xl px-4 pt-6 pb-16 md:px-6">
        <PrepStudio paths={paths} questions={questions} />
      </div>
      <ExploreTools current="/interview/prep" />
    </main>
  );
}
