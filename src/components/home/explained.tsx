import Link from "next/link";
import type { ReactNode } from "react";
import { getStop } from "@/lib/content";
import { FigNo, Figure, Mark, NbSection } from "@/components/notebook";
import { arrowLink } from "@/components/ui";

/** The lesson the sample comes from: the first one a new learner opens. */
const SAMPLE_ID = "what-is-ai";
/** The question from that lesson's flashcards shown here: one a learner has really wondered about. */
const SAMPLE_QUESTION = /hallucination/i;
/** The phrase in the answer that gets the hand-drawn line, when the answer has it. */
const KEY_PHRASE = "wrong or made up";
/** What every lesson walks through, in order (the owner's three focus points, 20 Dec), with a line on each. */
const PARTS: [string, string][] = [
  ["Plain words first", "Then the technical name."],
  ["A real example", "From work, not a textbook."],
  ["How to answer it in an interview", "Your one-minute answer."],
  ["Code to practise", "Where the topic needs it. Run it, change it."],
  ["Ask the tutor", "Anything you didn't get."],
];

/**
 * LT-2, LT-5: one real question and answer from the first lesson, to show how plainly lessons explain things.
 * AQ-6: English only here; the hero is the one place that names the five languages. HD-6: section 02 of the notebook,
 * the sample as a figure and the parts of a lesson as a numbered list. Hidden if the sample is missing.
 */
export function ExplainedSection() {
  const sample = getStop(SAMPLE_ID)?.flashcards?.find((f) => SAMPLE_QUESTION.test(f.q));
  if (!sample) return null;
  const at = sample.a.indexOf(KEY_PHRASE);
  const answer: ReactNode =
    at < 0 ? (
      sample.a
    ) : (
      <>
        {sample.a.slice(0, at)}
        <Mark>{KEY_PHRASE}</Mark>
        {sample.a.slice(at + KEY_PHRASE.length)}
      </>
    );

  return (
    <NbSection id="explained" labelledBy="explained-heading" n={2} eyebrow="short lessons, about 25 min">
      <h2 id="explained-heading" className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
        Every lesson, the way you would explain it to a friend
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">
        Plain words and a real example first, the technical name after. Here is one from the first lesson.
      </p>
      <div className="mt-8 grid gap-10 md:mt-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
        <Figure caption={<><FigNo below={3} md={3} lg={4} /> from the first lesson</>}>
          <div className="p-5 md:p-8">
            <p className="font-mono text-xs text-zinc-600 md:text-sm dark:text-zinc-400">lesson 1 · what is ai</p>
            <p className="mt-4 font-display text-2xl leading-tight font-bold tracking-tight md:text-3xl">{sample.q}</p>
            <p className="mt-4 text-lg leading-8 text-zinc-900 md:text-xl md:leading-9 dark:text-zinc-100">{answer}</p>
            <Link href={`/stop/${SAMPLE_ID}`} className={`${arrowLink} mt-5`}>
              Read the first lesson <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Figure>
        {/* From 768 px; phones keep the sample and the page stays short. */}
        <div className="hidden md:block">
          <p className="font-mono text-xs text-zinc-600 md:text-sm dark:text-zinc-400">inside every lesson</p>
          <ol aria-label="Inside every lesson" className="mt-3 border-t border-zinc-200 dark:border-zinc-800">
            {PARTS.map(([t, d], i) => (
              <li key={t} className="group flex gap-4 border-b border-zinc-200 py-2.5 md:py-4 dark:border-zinc-800">
                <span aria-hidden="true" className="w-6 shrink-0 pt-0.5 font-mono text-sm text-brand-800 tabular-nums transition-transform duration-300 group-hover:translate-x-1 dark:text-brand-300">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-semibold text-zinc-950 md:text-lg dark:text-white">{t}</span>
                  <span className="hidden text-sm text-zinc-600 sm:block md:text-base dark:text-zinc-400">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </NbSection>
  );
}
