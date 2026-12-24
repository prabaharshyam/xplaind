import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getPaths, getProjects, getSampleReport } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import type { Pickable } from "@/lib/interview/setup";
import { aiEnabled } from "@/lib/ai/settings";
import { Simulator } from "./simulator";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Mock Interview for AI Jobs: Practise Out Loud, Get a Scored Report", "AI Mock Interview Simulator"],
  description:
    "An AI mock interview that gets you ready for the real one. Pick your role or paste the job post, answer out loud, and get a hiring verdict, a score for each skill and a 4-week plan for what to fix.",
  path: "/interview/simulator",
  ownImage: true,
});

/** The mock interview: answers are analysed in the browser; signed-in learners can add an AI review (IQ-7). */
export default function SimulatorPage() {
  const questions: Pickable[] = getInterviewViews().map((q) => ({
    id: q.id,
    question: q.question,
    short_answer: q.short_answer,
    deeper_answer: q.deeper_answer,
    level: q.level,
    topic: q.topic,
    paths: q.paths,
    rubric: q.rubric,
    answer_seconds: q.answer_seconds,
    stop: q.stop,
    kind: q.kind,
  }));
  return (
    <main>
      {/* VI-12: the page is the interview room; the setup carries its own first screen and title. */}
      <Simulator
        questions={questions}
        paths={getPaths().map((p) => ({ id: p.id, name: p.name }))}
        aiOn={aiEnabled()}
        projectTitles={Object.fromEntries(getProjects().map((p) => [p.id, p.title]))}
        reviewProjects={getProjects().flatMap((p) => (p.design_review ? [{ id: p.id, title: p.title }] : []))}
        demoQuestion={process.env.NEXT_PUBLIC_SHOTS === "1" ? (getSampleReport()?.report.questions[0]?.question ?? null) : null}
      />
    </main>
  );
}
