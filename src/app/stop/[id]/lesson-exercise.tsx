"use client";

import { useState } from "react";
import { AiGate, useAiAccess } from "@/components/ai/ai-gate";
import { AiError, AiWorking } from "@/components/ai/ai-working";
import { aiPost } from "@/components/ai/ai-client";
import type { PracticeResult } from "@/lib/ai/features";

type Q = { q: string; a: string };

/**
 * "Try it": answer the questions first, then reveal the answers. AP-1 (pilot): on lessons whose exercise has a
 * marking guide, the learner can type answers and get AI feedback on each; revealing the answers stays free.
 */
export function LessonExercise({ setup, questions, lessonId, graded = false, aiOn = false }: { setup: string; questions: Q[]; lessonId?: string; graded?: boolean; aiOn?: boolean }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <p className="mt-2 leading-7">{setup}</p>
      {graded && lessonId ? (
        <AiPractice lessonId={lessonId} questions={questions} aiOn={aiOn} />
      ) : (
        <>
          <p className="mt-4 text-sm font-medium">Answer these before you check:</p>
          <ol className="mt-2 list-decimal space-y-2 pl-6 leading-7">
            {questions.map((x) => (
              <li key={x.q}>{x.q}</li>
            ))}
          </ol>
        </>
      )}
      {shown ? (
        <div className="mt-5 rounded-2xl bg-white p-4 dark:bg-zinc-950" role="region" aria-label="Answers">
          <p className="font-semibold">Check your answers</p>
          <ol className="mt-2 list-decimal space-y-2 pl-6 leading-7">
            {questions.map((x) => (
              <li key={x.q}>{x.a}</li>
            ))}
          </ol>
          <button type="button" onClick={() => setShown(false)} className="mt-3 text-sm underline underline-offset-2">
            Hide the answers
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setShown(true)} className="mt-5 min-h-11 rounded-full bg-zinc-900 px-5 font-medium text-white hover:bg-zinc-700 dark:bg-white dark:text-black dark:hover:bg-zinc-200">
          Check your answers
        </button>
      )}
    </div>
  );
}

type Feedback = PracticeResult["answers"][number];

function AiPractice({ lessonId, questions, aiOn }: { lessonId: string; questions: Q[]; aiOn: boolean }) {
  const access = useAiAccess(aiOn);
  const [answers, setAnswers] = useState<string[]>(() => questions.map(() => ""));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Feedback[] | null>(null);
  const any = answers.some((a) => a.trim());

  async function check() {
    setBusy(true);
    setError("");
    const res = await aiPost<PracticeResult>("/api/ai/practice", { lessonId, answers });
    setBusy(false);
    if (res.ok) setResult(res.data.answers);
    else setError(res.message);
  }

  return (
    <div className="mt-4">
      <p className="text-sm font-medium">Write your answers, then get feedback from the AI or check ours.</p>
      <ol className="mt-3 space-y-4">
        {questions.map((x, i) => {
          const fb = result?.find((r) => r.question === i + 1);
          return (
            <li key={x.q}>
              <label className="block">
                <span className="leading-7">
                  {i + 1}. {x.q}
                </span>
                <textarea
                  value={answers[i]}
                  onChange={(e) => setAnswers((all) => all.map((a, j) => (j === i ? e.target.value : a)))}
                  maxLength={1500}
                  rows={3}
                  name={`answer-${i + 1}`}
                  autoComplete="off"
                  className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-3 py-2 leading-6 dark:border-zinc-700 dark:bg-zinc-950"
                />
              </label>
              {fb && (
                <div className="mt-2 rounded-2xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-900 dark:bg-brand-950" role="region" aria-label={`Feedback on answer ${i + 1}`}>
                  <p className="font-semibold">
                    {fb.score} out of 5. <span className="font-normal">{fb.verdict}</span>
                  </p>
                  <p className="mt-1 leading-7">{fb.feedback}</p>
                  {fb.missing.length > 0 && (
                    <>
                      <p className="mt-2 text-sm font-medium">Still missing</p>
                      <ul className="mt-1 list-disc space-y-1 pl-5 text-sm leading-6">
                        {fb.missing.map((m) => (
                          <li key={m}>{m}</li>
                        ))}
                      </ul>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-4">
        <AiGate access={access} kind="grade" label="Answer gradings">
          {busy ? (
            <AiWorking steps={["Reading your answers", "Comparing them with the marking guide", "Writing your feedback"]} />
          ) : (
            <button
              type="button"
              onClick={check}
              disabled={!any}
              className="min-h-11 rounded-full bg-brand-800 px-5 font-medium text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-brand-300 dark:text-brand-950 dark:hover:bg-brand-200"
            >
              {result ? "Get feedback again" : "Get AI feedback"}
            </button>
          )}
          {error && (
            <div className="mt-3">
              <AiError message={error} />
            </div>
          )}
        </AiGate>
      </div>
    </div>
  );
}
