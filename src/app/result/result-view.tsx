"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { clearAttempt, parseAttempt, rawAttempt, serverSnapshot, subscribe } from "@/lib/browser/attempt-store";
import { NextStepsCard } from "@/components/next-steps-card";
import { LOWEST_LEVEL, type LevelId, levelIndex, levelText } from "@/lib/levels";
import { useContentLocked } from "@/components/account/content-gate";
import { ProTag } from "@/components/pro-tag";
import { isFreeLesson } from "@/lib/lesson-access";
import { DEFAULT_PATH_ID, type PathRef, currentPathId, testHref } from "@/lib/paths";
import { weeksAtPace } from "@/lib/placement/estimate";
import { roughly } from "@/lib/switch";
import { useProgress } from "@/lib/browser/hooks";
import { completedIds } from "@/lib/roadmap/progress";
import { formatDay } from "@/lib/roadmap/cost";
import { scoreAnswers } from "@/lib/placement/score";
import { nextSteps, reviewStopFor } from "@/lib/roadmap/next-steps";
import type { PublicQuestion } from "@/lib/placement/types";
import { splitStem, tagLabel } from "@/lib/text";
import { goButtonLg, primaryButton, secondaryButton } from "@/components/ui";

type LevelInfo = { id: LevelId; name: string; can_do: string };
type StopInfo = { id: string; title: string; level: LevelId; hours: number; gap_tags: string[] };

export function ResultView({
  levels,
  paths,
  stopsByPath,
  bank,
}: {
  levels: LevelInfo[];
  /** Paths that use the level test. */
  paths: PathRef[];
  stopsByPath: Record<string, StopInfo[]>;
  bank: PublicQuestion[];
}) {
  const raw = useSyncExternalStore(subscribe, rawAttempt, serverSnapshot);
  const attempt = useMemo(() => parseAttempt(raw), [raw]);
  const result = useMemo(() => (attempt ? scoreAnswers(attempt.answers) : null), [attempt]);
  const progress = useProgress();
  const signedOut = useContentLocked();

  if (raw === null && attempt === null) {
    // Nothing saved, or still reading the browser's storage on first paint.
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Your level</h1>
        <p className="leading-7 text-zinc-700 dark:text-zinc-300">
          There is no saved result on this device yet. The quick check takes about 2 minutes.
        </p>
        <Link href="/start" className={primaryButton}>
          Find my level
        </Link>
      </div>
    );
  }
  if (!attempt || !result) {
    return (
      <div className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">Your level</h1>
        <p className="leading-7">We could not read the saved result. Please take the test again.</p>
        <Link href="/start" className={primaryButton}>
          Find my level
        </Link>
      </div>
    );
  }

  // The result follows the path the test was taken for.
  const pathId = currentPathId(paths.map((p) => p.id), null, attempt.goal);
  const path = paths.find((p) => p.id === pathId);
  const stops = stopsByPath[pathId] ?? [];
  const byId = new Map(levels.map((l) => [l.id, l]));
  const start = byId.get(result.startLevel);
  const passed = result.passedLevel ? byId.get(result.passedLevel) : null;
  const hours = Math.round(stops.filter((s) => levelIndex(s.level) >= levelIndex(result.startLevel)).reduce((n, s) => n + s.hours, 0));
  const weeks = weeksAtPace(hours, attempt.weeklyHours);
  const questions = new Map(bank.map((q) => [q.id, q]));
  const missed = attempt.answers.filter((a) => !a.correct && questions.has(a.questionId));

  /** The first stop at or below the start level that covers a gap tag: on this path, else on the default path. */
  const stopFor = (tag: string) =>
    reviewStopFor(stops, result.startLevel, tag) ?? reviewStopFor(stopsByPath[DEFAULT_PATH_ID] ?? [], result.startLevel, tag);
  // Each lesson once, with every topic it covers (PL-9): two gaps often point to the same lesson.
  const reviews = new Map<string, { stop: StopInfo; tags: string[] }>();
  const fromTheStart = result.startLevel === LOWEST_LEVEL;
  for (const tag of fromTheStart ? [] : result.gaps) {
    const stop = stopFor(tag);
    if (stop) reviews.set(stop.id, { stop, tags: [...(reviews.get(stop.id)?.tags ?? []), tag] });
  }
  // The same first step as the list below, as the page's one main button.
  const step = nextSteps({ stops, startLevel: result.startLevel, gapTags: result.gaps, completed: completedIds(progress.stops) })[0];
  const first = step && stops.find((s) => s.id === step.stopId);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="result-heading" className="flex flex-col gap-3">
        <p className="flex items-center gap-3 font-mono text-xs text-brand-800 lowercase dark:text-brand-300">
          <span aria-hidden="true" className="nb-rule" />
          Your result{path ? ` for the ${path.name} path` : ""}
        </p>
        <h1 id="result-heading" className="text-3xl font-semibold tracking-[-0.03em] text-balance md:text-4xl">
          {result.topOfLadder
            ? `You are at the top of the ladder: ${start?.name}`
            : `Start at ${levelText(result.startLevel).replace(" ", "\u00a0")}: ${start?.name}`}
        </h1>
        <p className="leading-7 text-zinc-700 dark:text-zinc-300">
          {passed
            ? `You already know ${levelText(passed.id)}: ${passed.name}. `
            : "Your roadmap begins with the basics, in plain words. "}
          {result.topOfLadder
            ? "There is no level above it, so use this path to sharpen what you know and practise for interviews."
            : passed
              ? "Your roadmap skips what comes before."
              : ""}
        </p>
        {first && (
          <div className="flex flex-col items-start gap-2">
            <Link href={`/stop/${first.id}`} className={goButtonLg}>
              {first.id === stops[0]?.id ? "Start lesson 1" : "Start your first lesson"}
            </Link>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              {first.title} <ProTag id={first.id} level={first.level} />
              {signedOut && isFreeLesson(first) && " · Free with an account, no card needed."}
            </p>
          </div>
        )}
        {attempt.quick && (
          <p className="rounded-2xl border border-brand-200 bg-brand-50 p-4 leading-7 dark:border-brand-900 dark:bg-brand-950/30">
            This comes from the 2-minute check, so it is a first guess.{" "}
            <Link href={testHref(pathId)} className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Take the full test
            </Link>{" "}
            any time for a sharper start point.
          </p>
        )}
        {start && (
          <p className="rounded-2xl bg-zinc-100 p-4 leading-7 dark:bg-zinc-900">
            <span className="font-medium">At {levelText(start.id)} you work towards:</span> {start.can_do}.
          </p>
        )}
      </section>

      <section aria-labelledby="time-heading" className="flex flex-col gap-2">
        <h2 id="time-heading" className="text-xl font-semibold">
          How long it takes
        </h2>
        <p className="leading-7">
          About <strong>{hours} hours</strong> from here to the end of the {path?.name ?? ""} roadmap. At {attempt.weeklyHours} hours a week, that is{" "}
          <strong>{roughly(weeks)}</strong>.
        </p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Hours count each lesson, its best course or video, and the practice. People learn at different speeds, so take it as a guide.
        </p>
      </section>

      {!fromTheStart && (
        <section aria-labelledby="gaps-heading" className="flex flex-col gap-3">
          <h2 id="gaps-heading" className="text-xl font-semibold">
            What to review first
          </h2>
          {reviews.size === 0 ? (
            <p className="leading-7">No gaps stood out. Go straight to your first step.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {[...reviews.values()].map(({ stop, tags }) => (
                <li key={stop.id} className="rounded-2xl border border-zinc-200 p-3 dark:border-zinc-800">
                  <p className="font-medium">{tags.map((t, i) => (i ? tagLabel(t).toLowerCase() : tagLabel(t))).join(", ")}</p>
                  <Link href={`/stop/${stop.id}`} className="text-brand-800 underline underline-offset-2 dark:text-brand-300">
                    Review: {stop.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <NextStepsCard stops={stops} startLevel={result.startLevel} gapTags={result.gaps} pathId={pathId} />

      {missed.length > 0 && (
        <section aria-labelledby="missed-heading" className="flex flex-col gap-3">
          <h2 id="missed-heading" className="text-xl font-semibold">
            Questions to learn from
          </h2>
          {missed.map((a) => {
            const q = questions.get(a.questionId)!;
            const { text } = splitStem(q.stem);
            const right = q.options.find((o) => o.id === q.correct);
            return (
              <details key={a.questionId} className="group rounded-2xl border border-zinc-200 px-4 py-1 dark:border-zinc-800">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
                  {text}
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180">
                    <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </summary>
                <p className="mt-1">
                  <span className="font-medium">Answer:</span> {right?.text}
                </p>
                <p className="mt-1 pb-3 leading-7 text-zinc-700 dark:text-zinc-300">{q.explanation}</p>
              </details>
            );
          })}
        </section>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <Link
          href={testHref(pathId)}
          onClick={() => clearAttempt()}
          className={secondaryButton}
        >
          {attempt.quick ? "Take the check again" : "Take the test again"}
        </Link>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Taken on {formatDay(attempt.completedOn)}. This result is saved on this device only.
      </p>
    </div>
  );
}
