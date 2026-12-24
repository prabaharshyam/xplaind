"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { track } from "@/lib/browser/analytics";
import { announceNavigation } from "@/lib/nav-feedback";
import {
  clearTest,
  parseTest,
  rawTest,
  saveAttempt,
  saveTest,
  serverSnapshot,
  subscribe,
} from "@/lib/browser/attempt-store";
import { useProgress } from "@/lib/browser/hooks";
import { setPath } from "@/lib/browser/progress-store";
import { todayInIST } from "@/lib/dates";
import { DEFAULT_WEEKLY_HOURS, WEEKLY_HOUR_CHOICES } from "@/lib/placement/estimate";
import { currentQuestion, lengthOf, QUICK_LENGTH, startTest, submitAnswer, TEST_LENGTH, undoAnswer } from "@/lib/placement/select";
import type { PublicQuestion } from "@/lib/placement/types";
import { splitStem } from "@/lib/text";
import { roadmapHref } from "@/lib/paths";
import { fieldControl } from "@/components/app";
import { primaryButton, secondaryButton } from "@/components/ui";

const IDK = "__idk__";

const button = primaryButton;

type Role = { id: string; name: string; /** Whether this role has a level check. */ tested: boolean };

/**
 * PL-2 and PL-9: the learner sees which role the check is for and can change it here. It starts on the page's role, else
 * the one they already chose, else the first in the list, and it never changes the role they chose.
 */
export function PlacementTest({ roles, asked, bank }: { roles: Role[]; asked?: string; bank: PublicQuestion[] }) {
  const router = useRouter();
  const chosen = useProgress().path;
  const [picked, setPicked] = useState<string | null>(null);
  const testable = roles.filter((r) => r.tested);
  const goalId = picked ?? asked ?? chosen;
  const goal = roles.find((r) => r.id === goalId) ?? testable[0];
  // The test lives in the browser's storage, so a refresh keeps the learner's place.
  const raw = useSyncExternalStore(subscribe, rawTest, serverSnapshot);
  const test = useMemo(() => parseTest(raw), [raw]);
  const [weeklyHours, setWeeklyHours] = useState<number>(DEFAULT_WEEKLY_HOURS);
  const [selected, setSelected] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question = test ? currentQuestion(test.state, bank) : null;
  const answered = test?.state.answers.length ?? 0;
  const total = test ? lengthOf(test.state) : TEST_LENGTH;

  // Move focus to the new question so keyboard and screen-reader users land on it.
  useEffect(() => {
    if (question) headingRef.current?.focus();
  }, [question?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function begin(length: number) {
    saveTest({ goal: goal.id, weeklyHours, state: startTest(bank, Math.random, length) });
    setSelected(null);
    track("quiz_started", { goal: goal.id, weekly_hours: weeklyHours, quick: length < TEST_LENGTH }); // AN-2
  }

  function next() {
    if (!test || !question || selected === null) return;
    const state = submitAnswer(test.state, bank, selected === IDK ? null : selected, Math.random);
    setSelected(null);
    if (state.done) {
      saveAttempt({
        version: 1,
        goal: test.goal,
        weeklyHours: test.weeklyHours,
        completedOn: todayInIST(),
        answers: state.answers,
        ...(lengthOf(state) < TEST_LENGTH ? { quick: true } : {}),
      });
      clearTest();
      track("quiz_completed", { goal: test.goal, questions: state.answers.length, quick: lengthOf(state) < TEST_LENGTH }); // AN-2
      if (!chosen) setPath(test.goal); // PL-9: a role already chosen stays chosen
      announceNavigation(); // UX-2, AQ-5: the thin top bar
      router.push("/result");
    } else {
      saveTest({ ...test, state });
    }
  }

  /** VC-2: back to the last question with its answer still picked; from the first question, back to the role and hours. */
  function back() {
    if (!test) return;
    const last = test.state.answers.at(-1);
    if (!last) {
      clearTest();
      setSelected(null);
      return;
    }
    saveTest({ ...test, state: undoAnswer(test.state) });
    setSelected(last.choice ?? IDK);
  }

  // ---- step 1: goal and weekly hours --------------------------------------
  if (!test || !question) {
    return (
      <div className="flex flex-col gap-6">
        <div>
          <p aria-hidden="true" className="mb-3 flex items-center gap-3 font-mono text-xs text-brand-800 lowercase dark:text-brand-300">
            <span className="nb-rule" />
            level check
          </p>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-balance md:text-4xl">Find my level</h1>
          {/* UX-22: one line and three chips instead of a paragraph. */}
          <p className="mt-3 leading-7 text-zinc-700 dark:text-zinc-300">
            A 2-minute check of {QUICK_LENGTH} questions, or the full test of about {TEST_LENGTH} (five to ten minutes). It starts easy, then moves to
            Python and building with AI.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {["Adapts to your answers", "Fine to say \u201cI don\u2019t know\u201d", "Answers stay on this device"].map((t) => (
              <li key={t} className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="test-role" className="font-medium">
            Which role is it for?
          </label>
          <select id="test-role" value={goal.id} onChange={(e) => setPicked(e.target.value)} className={`${fieldControl} min-h-12`}>
            <optgroup label="With a level check">
              {testable.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Starts from lesson 1, no check needed">
              {roles
                .filter((r) => !r.tested)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
            </optgroup>
          </select>
        </div>

        {!goal.tested ? (
          <div className="flex flex-col items-start gap-4 rounded-2xl bg-brand-50 p-5 dark:bg-brand-950/40">
            <p className="leading-7">
              {goal.name} needs no level check. Its roadmap starts from lesson 1 for everyone, and you can skip any lesson you already know.
            </p>
            <Link href={roadmapHref(goal.id)} className={button}>
              Open the roadmap
            </Link>
          </div>
        ) : (
          <>
            <fieldset>
              <legend className="font-medium">How many hours a week can you study?</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {WEEKLY_HOUR_CHOICES.map((h) => (
                  <label
                    key={h}
                    className="flex min-h-12 min-w-16 cursor-pointer items-center justify-center rounded-2xl border border-zinc-300 px-4 py-2 has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700 dark:border-zinc-700 dark:has-[:checked]:bg-brand-950"
                  >
                    <input
                      type="radio"
                      name="weekly-hours"
                      className="sr-only"
                      checked={weeklyHours === h}
                      onChange={() => setWeeklyHours(h)}
                    />
                    {h} hours
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" className={button} onClick={() => begin(QUICK_LENGTH)} disabled={bank.length === 0}>
                Start the 2-minute check
              </button>
              <button type="button" className={secondaryButton} onClick={() => begin(TEST_LENGTH)} disabled={bank.length === 0}>
                Take the full 10-minute test
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  // ---- step 2: one question at a time -------------------------------------
  const { text, code } = splitStem(question.stem);
  const options = [...question.options.map((o) => ({ id: o.id, text: o.text })), { id: IDK, text: "I don't know" }];

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
        Question {answered + 1} of up to {total}
      </p>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
        role="progressbar"
        aria-label="Test progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answered}
      >
        <div className="h-full bg-brand-700" style={{ width: `${(answered / total) * 100}%` }} />
      </div>

      <fieldset className="flex min-w-0 flex-col gap-3" key={question.id}>
        <legend className="mb-3">
          <h1 ref={headingRef} tabIndex={-1} className="text-xl leading-8 font-semibold outline-none">
            {text}
          </h1>
        </legend>
        {code && (
          <pre
            tabIndex={0}
            aria-label="Code"
            className="overflow-x-auto rounded-2xl bg-zinc-100 p-3 font-mono text-sm leading-6 dark:bg-zinc-900"
          >
            <code>{code}</code>
          </pre>
        )}
        {options.map((o) => (
          <label
            key={o.id}
            className="flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border border-zinc-300 p-3 has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700 dark:border-zinc-700 dark:has-[:checked]:bg-brand-950"
          >
            <input
              type="radio"
              name="answer"
              className="mt-1.5 size-4 shrink-0 accent-brand-700"
              checked={selected === o.id}
              onChange={() => setSelected(o.id)}
            />
            <span className={o.id === IDK ? "text-zinc-600 dark:text-zinc-400" : undefined}>{o.text}</span>
          </label>
        ))}
      </fieldset>

      <div className="flex gap-3">
        <button type="button" className={secondaryButton} onClick={back}>
          Back
        </button>
        <button type="submit" className={`${button} flex-1`} disabled={selected === null}>
          {answered + 1 >= total ? "Finish" : "Next"}
        </button>
      </div>
    </form>
  );
}
