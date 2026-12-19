"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { IconTile, StatRow } from "@/components/app";
import { Flashcard } from "@/components/interview/flashcard";
import { McqQuiz, type McqQuestion } from "@/components/mcq-quiz";
import { muted, primaryButton, secondaryButton, secondaryButtonSm } from "@/components/ui";
import { usePractice, useToday } from "@/lib/browser/hooks";
import { rate } from "@/lib/browser/practice-store";
import { todayInIST } from "@/lib/dates";
import { INTERVIEW_TOPICS } from "@/lib/interview-topics";
import type { InterviewView } from "@/lib/interview/types";
import type { IconName } from "@/lib/themes";
import type { Tone } from "@/lib/tones";
import { type Rating, practiceOrder, summarise } from "@/lib/practice/queue";

const QUIZ_SIZE = 5;
/** Rough minutes a learner spends on one flashcard (answer out loud, flip, read, rate) and on one quiz question. */
const CARD_MINUTES = 2;
const QUIZ_MINUTES = 0.6;

/** Picks n random items. Called from event handlers only, so server and client renders match. */
function sample<T>(items: readonly T[], n: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

/**
 * UX-28 backlog row 5 (2026-12-16, owner: "make it look like a top 1% app design"): progress first as a stat row, the
 * topics as one scrolling row with their counts (in place of a wall of 19 chips), then the two ways to practise as
 * two large panels. A mode that is under way takes the full width.
 */
export function PracticeView({
  topic,
  questions,
  quizPool,
  counts,
}: {
  topic: string | null;
  questions: InterviewView[];
  quizPool: McqQuestion[];
  /** Questions per topic id, and "all" for the whole bank. */
  counts: Record<string, number>;
}) {
  const practice = usePractice();
  const summary = summarise(
    questions.map((q) => q.id),
    practice.ratings,
  );
  const review = summary.partly + summary.missed;
  return (
    <div className="flex flex-col gap-6">
      <TopicScroller topic={topic} counts={counts} />
      <StatRow
        items={[
          {
            label: "Practised",
            value: (
              <>
                {summary.rated}
                <span className="text-base font-normal text-zinc-500 dark:text-zinc-400"> / {summary.total}</span>
              </>
            ),
            hint: summary.rated ? "Saved on this device" : "Start a round below",
          },
          { label: "Got it", value: summary.gotIt, hint: summary.rated ? `${Math.round((summary.gotIt / summary.rated) * 100)}% of those practised` : "Rate a card to count it" },
          { label: "To review", value: review, hint: review ? `${summary.partly} partly · ${summary.missed} missed` : "Missed cards come back first" },
        ]}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        <Flashcards questions={questions} rated={summary.rated} />
        {quizPool.length > 0 && <QuickQuiz pool={quizPool} />}
      </div>
    </div>
  );
}

/** The topics as links in one row that scrolls sideways, each with its question count; the open one is scrolled into view. */
function TopicScroller({ topic, counts }: { topic: string | null; counts: Record<string, number> }) {
  const row = useRef<HTMLUListElement>(null);
  useEffect(() => {
    // The row scrolls itself sideways (never the page, NV-4) so the open topic is in view.
    const ul = row.current;
    const on = ul?.querySelector('[aria-current="page"]');
    if (!ul || !on) return;
    const a = on.getBoundingClientRect();
    const b = ul.getBoundingClientRect();
    ul.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
  }, []);
  const scroll = (dir: 1 | -1) => row.current?.scrollBy({ left: dir * row.current.clientWidth * 0.8, behavior: "smooth" });
  const step = "hidden size-11 shrink-0 place-items-center rounded-full text-zinc-600 ring-1 ring-zinc-900/[0.08] transition-[color,transform] duration-150 hover:text-zinc-950 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:grid dark:text-zinc-400 dark:ring-white/10 dark:hover:text-white";
  return (
    <nav aria-label="Practice topics" className="flex min-w-0 items-center gap-2">
      <ul ref={row} className="-mx-4 flex min-w-0 flex-1 snap-x gap-2 overflow-x-auto scroll-px-4 px-4 py-1 no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:mx-0 md:scroll-px-0 md:px-0.5">
        {[{ id: null, label: "All topics" }, ...INTERVIEW_TOPICS].map((t) => {
          const active = t.id === topic;
          return (
            <li key={t.id ?? "all"} className="shrink-0 snap-start">
              <Link
                href={t.id ? `/practice/${t.id}` : "/practice"}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-[background-color,color,transform] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
                  active ? "bg-brand-700 text-white" : "bg-white text-zinc-800 ring-1 ring-zinc-900/[0.08] hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-white/10 dark:hover:bg-zinc-800"
                }`}
              >
                {t.label}
                <span className={`tabular-nums ${active ? "text-brand-100" : "text-zinc-500 dark:text-zinc-400"}`}>{counts[t.id ?? "all"] ?? 0}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <button type="button" className={step} aria-label="Scroll topics back" onClick={() => scroll(-1)}>
        <span aria-hidden="true">‹</span>
      </button>
      <button type="button" className={step} aria-label="Scroll topics forward" onClick={() => scroll(1)}>
        <span aria-hidden="true">›</span>
      </button>
    </nav>
  );
}

/** A way to practise: a large panel with its icon, name, count and time, or, once started, the full width for the round. */
function Mode({ id, icon, tone, title, meta, text, started, onEnd, endLabel, children }: { id: string; icon: IconName; tone: Tone; title: string; meta: ReactNode; text: ReactNode; started: boolean; onEnd: () => void; endLabel: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} className={`flex min-w-0 flex-col gap-5 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/[0.06] md:p-7 dark:bg-zinc-900 dark:ring-white/10 ${started ? "md:col-span-2" : ""}`}>
      <div className="flex items-start gap-4">
        <IconTile icon={icon} tone={tone} size="lg" />
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-heading`} className="text-lg leading-7 font-semibold">
            {title}
          </h2>
          <p className={`text-sm tabular-nums ${muted}`}>{meta}</p>
        </div>
        {started && (
          <button type="button" className={`${secondaryButtonSm} max-sm:hidden`} onClick={onEnd}>
            {endLabel}
          </button>
        )}
      </div>
      {!started && <p className="leading-7 text-zinc-700 dark:text-zinc-300">{text}</p>}
      <div className={`flex min-w-0 flex-col gap-4 ${started ? "w-full max-w-3xl self-center" : "mt-auto"}`}>
        {children}
        {started && (
          <button type="button" className={`${secondaryButtonSm} self-start sm:hidden`} onClick={onEnd}>
            {endLabel}
          </button>
        )}
      </div>
    </section>
  );
}

/** IQ-4: question, think, short answer, deeper answer, then a rating. */
function Flashcards({ questions, rated }: { questions: InterviewView[]; rated: number }) {
  const practice = usePractice();
  const today = useToday();
  const [queue, setQueue] = useState<string[] | null>(null);
  const [index, setIndex] = useState(0);
  const ids = questions.map((q) => q.id);
  const byId = new Map(questions.map((q) => [q.id, q]));

  function start() {
    setQueue(practiceOrder(ids, practice.ratings));
    setIndex(0);
  }

  function next(rating: Rating) {
    const id = queue![index];
    if (!rate(id, { rating, updatedOn: today ?? todayInIST() })) return; // SU-2: the sign-up prompt opens
    setIndex(index + 1); // the new card takes focus itself
  }

  return (
    <Mode
      id="flashcards"
      icon="check"
      tone="sky"
      title="Flashcards"
      meta={`${questions.length} ${questions.length === 1 ? "card" : "cards"} · about ${CARD_MINUTES} min each`}
      text="Answer each interview question out loud, flip the card, then rate yourself honestly. Questions you miss come back first."
      started={queue !== null}
      onEnd={() => setQueue(null)}
      endLabel="End this round"
    >
      {queue === null ? (
        <button type="button" className={`${primaryButton} self-start`} onClick={start}>
          {rated > 0 ? "Continue practicing" : "Start practicing"}
        </button>
      ) : index >= queue.length ? (
        <div className="flex flex-col items-start gap-3" role="status">
          <p className="text-lg font-medium">Round done. Missed and partly-known questions come first next time.</p>
          <button type="button" className={secondaryButton} onClick={start}>
            Start another round
          </button>
        </div>
      ) : (
        <Flashcard key={queue[index]} q={byId.get(queue[index])!} index={index} total={queue.length} onRate={next} />
      )}
    </Mode>
  );
}

/** IQ-5: a standalone MCQ set drawn from the lessons behind this topic. */
function QuickQuiz({ pool }: { pool: McqQuestion[] }) {
  const [round, setRound] = useState<McqQuestion[] | null>(null);
  const [key, setKey] = useState(0);
  const size = Math.min(QUIZ_SIZE, pool.length);
  const newRound = () => {
    setRound(sample(pool, QUIZ_SIZE));
    setKey((k) => k + 1);
  };

  return (
    <Mode
      id="quiz"
      icon="target"
      tone="emerald"
      title="Quick quiz"
      meta={`${size} questions · about ${Math.max(1, Math.round(size * QUIZ_MINUTES))} min`}
      text={`${size} multiple-choice questions at a time, from ${pool.length} on the lessons behind these topics.`}
      started={round !== null}
      onEnd={() => setRound(null)}
      endLabel="Close the quiz"
    >
      {round === null ? (
        <button type="button" className={`${secondaryButton} self-start`} onClick={newRound}>
          Start a quiz
        </button>
      ) : (
        <>
          <McqQuiz
            key={key}
            questions={round}
            intro="Pick one answer for each question."
            verdict={(p) => (p >= 80 ? "Strong." : p >= 50 ? "Getting there." : "Worth revisiting the lessons.")}
            retryLabel="Try these again"
          />
          <button type="button" className={`${secondaryButton} self-start`} onClick={newRound}>
            New questions
          </button>
        </>
      )}
    </Mode>
  );
}
