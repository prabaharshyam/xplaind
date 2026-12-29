import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { getPaths, getProjects, getSampleReport } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import type { Pickable } from "@/lib/interview/setup";
import { aiEnabled } from "@/lib/ai/settings";
import { proOpen } from "@/lib/billing/config";
import { ToolGuide } from "@/components/tool-guide";
import { Simulator } from "./simulator";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Mock Interview for AI Jobs: Practise Out Loud, Get a Scored Report", "AI Mock Interview for AI Jobs, With a Scored Report"],
  description:
    "Practise an AI job interview out loud with an AI interviewer. Get a hiring verdict, a score for each skill and a 4-week plan for what to fix.",
  path: "/interview/simulator",
  ownImage: true,
});

const STEPS = [
  { title: "Pick your role", text: "Choose one of the AI roles and your experience, or paste a job post with Pro." },
  { title: "Answer out loud", text: "Zarina asks, listens and follows up on what you just said. You can type instead." },
  { title: "Read your report", text: "See a hiring verdict, a score for each skill and a 4-week plan for what to fix." },
];

const BENEFITS = [
  { title: "Get used to follow-ups", text: "Interviewers ask \"why?\" and \"what if?\". Zarina's follow-ups come from your own answer, so a memorised one is not enough." },
  { title: "Know what to fix first", text: "The report quotes your own words and shows where an answer was thin, so you practise the right thing next." },
  { title: "Practise for the job you want", text: "Questions fit your role and experience. With Pro, they can come from a job post or your own resume." },
  { title: "Make your mistakes here", text: "Nobody is watching. Run it again as often as your plan allows, and compare your scores." },
];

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
  const faqs = [
    {
      q: "What is an AI mock interview?",
      a: "It is a practice interview run by software, not a person. On Xplaind, an AI interviewer called Zarina asks a question out loud, listens to your answer, follows up on what you said and scores each skill at the end.",
    },
    {
      q: "Which roles can I practise for?",
      a: `${getPaths().map((p) => p.name).join(", ")}.`,
    },
    {
      q: "What does the report tell me?",
      a: "It gives a hiring verdict, a score for each skill, feedback that quotes your own answers, and a 4-week plan for what to fix. You can read a full sample report before you start.",
    },
    ...(proOpen()
      ? [
          {
            q: "Can I try it before I buy a pass?",
            a: "Yes. A free account includes one interview of 2 questions, with follow-ups and the full report. A Pro pass opens longer interviews, up to 4 a day.",
          },
        ]
      : []),
    {
      q: "What happens to my voice?",
      a: "Your spoken answers go to Sarvam AI to be turned into text, and Xplaind does not keep the recordings. Only the text goes to the AI that writes the follow-ups and your report. The report stays in your account until you delete it.",
    },
    {
      q: "Which language is the interview in?",
      a: "English, as in most AI job interviews. You can read the lessons in Tamil, Hindi, Tanglish or Hinglish first, then practise your answers in English.",
    },
  ];
  return (
    <main>
      {/* VI-12: the page is the interview room; the setup carries its own first screen and title. */}
      <Simulator
        questions={questions}
        paths={getPaths().map((p) => ({ id: p.id, name: p.name }))}
        aiOn={aiEnabled()}
        projectTitles={Object.fromEntries(getProjects().map((p) => [p.id, p.title]))}
        reviewProjects={getProjects().flatMap((p) => (p.design_review ? [{ id: p.id, title: p.title }] : []))}
        guide={
          <ToolGuide
            id="interview-guide"
            eyebrow="how it works"
            title="Knowing the answer is not the same as saying it"
            lead="In an interview you speak, get asked why, and think on your feet. Reading answers doesn't practise that. This does."
            steps={STEPS}
            benefitsTitle="Why practise with an AI interviewer"
            benefits={BENEFITS}
            faqTitle="Questions about the mock interview"
            faqs={faqs}
            cta={{ href: "#setup", label: "Set up my interview" }}
          />
        }
        demoQuestion={process.env.NEXT_PUBLIC_SHOTS === "1" ? (getSampleReport()?.report.questions[0]?.question ?? null) : null}
      />
    </main>
  );
}
