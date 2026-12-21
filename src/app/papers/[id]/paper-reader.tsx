"use client";

// EX-7: a guided reading. Each section says what to read and the claim it makes, then asks a question or
// two; the learner then explains the idea in their own words, marked by key points on the device, with Pro
// feedback on request. Stars stay on the device (EX-4).
import { useState } from "react";
import type { GuidedPaper } from "@/lib/content/schema";
import { coveredPoints, paperQuestions, paperStars } from "@/lib/practice/paper";
import { saveStars, useStars } from "@/lib/browser/practice-stars";
import { starKey } from "@/lib/practice/stars";
import { Prose, Stars } from "@/components/practice/prose";
import { PracticeReview } from "@/components/practice/practice-review";
import { fieldControl } from "@/components/app";
import { card, choice, muted, primaryButton, secondaryButton } from "@/components/ui";

type Question = GuidedPaper["sections"][number]["questions"][number];

function QuestionCard({ q, answer, onAnswer }: { q: Question; answer: string | undefined; onAnswer: (id: string) => void }) {
  const done = answer !== undefined;
  return (
    <fieldset disabled={done} className="flex flex-col gap-2">
      <legend className="font-semibold leading-7">{q.stem}</legend>
      {q.options.map((o) => (
        <label key={o.id} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-4 py-3 ${choice(answer === o.id)}`}>
          <input type="radio" name={q.stem} className="sr-only" checked={answer === o.id} onChange={() => onAnswer(o.id)} />
          <span aria-hidden="true" className="mt-0.5">{answer === o.id ? "●" : "○"}</span>
          <span>{o.text}</span>
        </label>
      ))}
      {done && (
        <p aria-live="polite" className="text-sm leading-6">
          <strong>{answer === q.correct ? "Right." : `Not quite: the answer is ${q.options.find((o) => o.id === q.correct)?.text.toLowerCase()}.`}</strong> {q.explanation}
        </p>
      )}
    </fieldset>
  );
}

export function PaperReader({ paper, aiOn }: { paper: GuidedPaper; aiOn: boolean }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [hints, setHints] = useState(0);
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<string | null>(null);
  const best = useStars().best[starKey("paper", paper.id)];
  const questions = paperQuestions(paper);
  const correct = questions.filter((q) => answers[q.stem] === q.correct).length;
  const allAnswered = questions.every((q) => answers[q.stem] !== undefined);
  const covered = checked === null ? [] : coveredPoints(paper.explain.points, checked);
  const stars = checked === null ? 0 : paperStars(paper, correct, checked);

  const check = () => {
    setChecked(text);
    saveStars("paper", paper.id, paperStars(paper, correct, text));
  };

  return (
    <div className="flex flex-col gap-8">
      <ol className="flex flex-col gap-6">
        {paper.sections.map((s, i) => (
          <li key={s.id} className={card}>
            <p className={`font-mono text-xs lowercase ${muted}`}>
              part {i + 1} of {paper.sections.length}
            </p>
            <h3 className="mt-1 text-card font-semibold">{s.title}</h3>
            <p className="mt-2 leading-7">
              <strong>Read:</strong> {s.read}
            </p>
            <div className="mt-4 flex flex-col gap-5">
              {s.questions.map((q) => (
                <QuestionCard key={q.stem} q={q} answer={answers[q.stem]} onAnswer={(id) => setAnswers((a) => ({ ...a, [q.stem]: id }))} />
              ))}
            </div>
            {s.questions.every((q) => answers[q.stem] !== undefined) && (
              <p className="mt-4 rounded-2xl bg-brand-50 px-4 py-3 text-sm leading-6 dark:bg-brand-950/60">
                <strong>The claim in this part:</strong> {s.claim}
              </p>
            )}
          </li>
        ))}
      </ol>

      {hints > 0 && (
        <ol className={`${card} flex list-decimal flex-col gap-2 pl-9 text-sm leading-6`}>
          {paper.hints.slice(0, hints).map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      )}
      {hints < paper.hints.length && (
        <div>
          <button type="button" className={secondaryButton} onClick={() => setHints((h) => h + 1)}>
            Show a reading tip ({paper.hints.length - hints} left)
          </button>
        </div>
      )}

      <section aria-labelledby="explain-h" className="flex flex-col gap-3">
        <h2 id="explain-h" className="text-h2">
          Explain it in your own words
        </h2>
        <p className="leading-7">{paper.explain.prompt}</p>
        <label className="block">
          <span className="sr-only">Your explanation</span>
          <textarea className={`${fieldControl} min-h-40 w-full`} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" className={primaryButton} disabled={!allAnswered || text.trim().length < 40} onClick={check}>
            Check my reading
          </button>
          {!allAnswered && <span className={`text-sm ${muted}`}>Answer every question above first.</span>}
          {best !== undefined && (
            <span className={`text-sm ${muted}`}>
              Your best: <Stars won={best} />
            </span>
          )}
        </div>
      </section>

      {checked !== null && (
        <section aria-live="polite" className="flex flex-col gap-5">
          <div className={card}>
            <p className="text-lg">
              {correct} of {questions.length} questions right · {covered.length} of {paper.explain.points.length} key points explained <Stars won={stars} />
            </p>
            <p className={`mt-1 text-sm ${muted}`}>One star for two thirds of the questions, one for all of them, one for an explanation that covers most key points.</p>
            <ul className="mt-3 flex flex-col gap-1.5 text-sm leading-6">
              {paper.explain.points.map((p) => (
                <li key={p.point}>
                  <span aria-hidden="true">{covered.includes(p.point) ? "✓ " : "○ "}</span>
                  <span className="sr-only">{covered.includes(p.point) ? "Covered: " : "Not covered yet: "}</span>
                  {p.point}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <h3 className="text-card font-semibold">What an expert takes away</h3>
            <Prose text={paper.debrief} />
          </div>
          <PracticeReview kind="paper" id={paper.id} aiOn={aiOn} prompt="Paste or improve your explanation above, and a senior engineer will say what is right, what is missing and what to read next." />
        </section>
      )}
    </div>
  );
}
