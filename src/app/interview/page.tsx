import { pageMeta } from "@/lib/seo";
import { secondaryButtonSm } from "@/components/ui";
import { Icon } from "@/components/art/icons";
import Link from "next/link";
import type { Metadata } from "next";
import { getPaths } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { levelIndex } from "@/lib/levels";
import { InterviewHeader } from "./interview-header";
import { QuestionsApp } from "./questions-app";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Interview Questions and Answers (Freshers & Experienced)", "AI Interview Questions and Answers"],
  description:
    "AI interview questions and answers for freshers and experienced, for every AI role: a short answer to say out loud, a deeper answer and common mistakes.",
  path: "/interview",
});

/** IP-6: the question bank and the answers by role in one app screen (it replaces IP-5's bank with a side panel). */
export default function InterviewPage() {
  // Easiest first, so a new visitor meets a question they can answer; topics keep their order inside a level.
  const questions = getInterviewViews().sort((a, b) => levelIndex(a.level) - levelIndex(b.level));
  const paths = getPaths();
  return (
    <main>
      {/* UX-28 row 6 (2026-12-16): the daily drill and my interviews are header actions, not a line of links. */}
      <InterviewHeader
        current="questions"
        title="AI interview questions"
        lead={`${questions.length} questions AI interviews ask, each with a short answer to say out loud, a deeper answer, follow-ups and common mistakes.`}
        actions={
          <>
            <Link href="/interview/drill" className={secondaryButtonSm}>
              <Icon name="timer" size={15} />
              Daily drill
            </Link>
            <Link href="/interview/reports" className={secondaryButtonSm}>
              <Icon name="book" size={15} />
              My interviews
            </Link>
          </>
        }
      />
      <div className="mx-auto max-w-page px-4 pt-6 pb-16 md:px-6">
        <QuestionsApp questions={questions} roles={paths.map((p) => ({ id: p.id, name: p.name }))} />
      </div>
    </main>
  );
}
