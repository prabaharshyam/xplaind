import Link from "next/link";
import { getStop } from "@/lib/content";
import { LineSection, Stop } from "@/components/home/line";

/** The lesson the sample comes from: the first one a new learner opens. */
const SAMPLE_ID = "what-is-ai";
/** The question from that lesson's flashcards shown here: one a learner has really wondered about. */
const SAMPLE_QUESTION = /hallucination/i;
/** HD-5: what every lesson walks through, in order (the owner's three focus points, 20 Dec). */
const PARTS = ["Plain words first", "A real example", "How to answer it in an interview", "Code to practise", "Ask the tutor"];

/**
 * LT-2, LT-5: one real question and answer from the first lesson, to show how plainly lessons explain things.
 * AQ-6 (owner, 2026-12-19): the hero is the one place that pitches the five languages, so this section shows the
 * English answer only and is about the plain, friendly explanations, not the languages. Hidden if the sample is missing.
 * HD-5: stop 2 on the career line, with the parts of a lesson as a short line of their own.
 */
export function ExplainedSection() {
  const sample = getStop(SAMPLE_ID)?.flashcards?.find((f) => SAMPLE_QUESTION.test(f.q));
  if (!sample) return null;

  return (
    <LineSection id="explained" labelledBy="explained-heading">
      <div className="grid gap-8 md:grid-cols-[1fr_1.3fr] md:items-start md:gap-14">
        <div>
          <Stop n={2} label="Short lessons" />
          <h2 id="explained-heading" className="mt-4 text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            Every lesson, the way you would explain it to a friend
          </h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-zinc-700 dark:text-zinc-300">
            Plain words and a real example first, the technical name after. Here is one from the first lesson.
          </p>
          <ol aria-label="Inside every lesson" className="relative mt-6 hidden md:block">
            <span aria-hidden="true" className="absolute top-3 bottom-3 left-[7px] w-0.5 bg-zinc-300 dark:bg-zinc-700" />
            {PARTS.map((p) => (
              <li key={p} className="relative py-2 pl-9 font-medium text-zinc-900 dark:text-zinc-100">
                <span aria-hidden="true" className="absolute top-3 left-0 size-4 rounded-full border-4 border-brand-700 bg-background dark:border-brand-300" />
                {p}
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl bg-white p-6 ring-1 ring-zinc-200 md:p-8 dark:bg-zinc-900 dark:ring-zinc-800">
          <p className="text-xl leading-8 font-semibold tracking-tight">{sample.q}</p>
          <p className="mt-3 text-lg leading-8 text-zinc-800 dark:text-zinc-200">{sample.a}</p>
          <Link href={`/stop/${SAMPLE_ID}`} className="mt-5 inline-flex min-h-11 items-center gap-1 font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
            Read the first lesson <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </LineSection>
  );
}
