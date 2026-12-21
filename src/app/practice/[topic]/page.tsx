import type { Metadata } from "next";
import { pageMeta, titleCase } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getInterviewViews, quizPoolFor } from "@/lib/content/interview";
import { INTERVIEW_TOPIC_IDS, type InterviewTopicId, interviewTopicLabel } from "@/lib/interview-topics";
import Link from "next/link";
import { AppPageHeader } from "@/components/app";
import { secondaryButtonSm } from "@/components/ui";
import { PracticeView } from "../practice-view";

const asTopic = (v: string): InterviewTopicId | null =>
  (INTERVIEW_TOPIC_IDS as readonly string[]).includes(v) ? (v as InterviewTopicId) : null;

export function generateStaticParams() {
  return INTERVIEW_TOPIC_IDS.map((topic) => ({ topic }));
}

export async function generateMetadata({ params }: PageProps<"/practice/[topic]">): Promise<Metadata> {
  const topic = asTopic((await params).topic);
  return topic
    ? pageMeta({
        title: [`${titleCase(interviewTopicLabel(topic))} Interview Questions: Practice Flashcards`, `${titleCase(interviewTopicLabel(topic))} Interview Questions Practice`, `${titleCase(interviewTopicLabel(topic))} Interview Practice`],
        description: `Practise ${interviewTopicLabel(topic)} interview questions with flashcards: answer out loud, check the model answer and rate yourself. Missed ones come back first.`,
        path: `/practice/${topic}`,
      })
    : {};
}

export default async function TopicPracticePage({ params }: PageProps<"/practice/[topic]">) {
  const topic = asTopic((await params).topic);
  if (!topic) notFound();
  const all = getInterviewViews();
  const questions = all.filter((q) => q.topic === topic);
  const counts: Record<string, number> = { all: all.length };
  for (const q of all) counts[q.topic] = (counts[q.topic] ?? 0) + 1;
  return (
    // UX-28 row 5 (2026-12-16): the same app canvas and header as /practice, with this topic as the title.
    <main className="mx-auto flex w-full max-w-[72rem] flex-col gap-6 px-4 pt-6 pb-16 md:px-8 md:pt-8 md:pb-24">
      <AppPageHeader label="practice · flashcards"
        title={interviewTopicLabel(topic)}
        subtitle="Answer out loud, check yourself, and be honest with the rating. Questions you miss come back first."
        actions={
          <Link href={`/interview?topic=${topic}`} className={secondaryButtonSm}>
            Browse these questions
          </Link>
        }
      />
      <PracticeView topic={topic} questions={questions} quizPool={quizPoolFor(topic)} counts={counts} />
    </main>
  );
}
