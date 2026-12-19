import Link from "next/link";
import { getStop } from "@/lib/content";

/** The lesson the sample comes from: the first one a new learner opens. */
const SAMPLE_ID = "what-is-ai";
/** The question from that lesson's flashcards shown here: one a learner has really wondered about. */
const SAMPLE_QUESTION = /hallucination/i;

/**
 * LT-2, LT-5: one real question and answer from the first lesson, to show how plainly lessons explain things.
 * AQ-6 (owner, 2026-12-19): the hero is the one place that pitches the five languages, so this section shows the
 * English answer only and is about the plain, friendly explanations, not the languages. Hidden if the sample is missing.
 */
export function ExplainedSection() {
  const sample = getStop(SAMPLE_ID)?.flashcards?.find((f) => SAMPLE_QUESTION.test(f.q));
  if (!sample) return null;

  return (
    <section id="explained" aria-labelledby="explained-heading" className="bg-brand-50 py-12 md:py-28 dark:bg-brand-950/40">
      {/* HD-3 (2026-12-05): a mint field, so the page steps light, mint, dark, light instead of one long ground. */}
      <div className="mx-auto grid max-w-page gap-8 px-4 md:grid-cols-[1fr_1.3fr] md:items-start md:gap-14 md:px-6">
        <div>
          <h2 id="explained-heading" className="text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            Every lesson, the way you would explain it to a friend
          </h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-zinc-700 dark:text-zinc-300">
            Plain words and a real example first, the technical name after. Here is one from the first lesson.
          </p>
        </div>
        <div className="rounded-3xl bg-white p-6 md:p-8 dark:bg-zinc-900">
          <p className="text-xl leading-8 font-semibold tracking-tight">{sample.q}</p>
          <p className="mt-3 text-lg leading-8 text-zinc-800 dark:text-zinc-200">{sample.a}</p>
          <Link href={`/stop/${SAMPLE_ID}`} className="mt-5 inline-flex min-h-11 items-center gap-1 font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
            Read the first lesson <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
