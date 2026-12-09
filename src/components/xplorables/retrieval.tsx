"use client";
// XP-1: one question, three ranked top-3 lists from a made-up handbook: keyword search, meaning search and a hybrid of both.
import { useState } from "react";
import { Choice, Lab } from "./kit";

/** A made-up handbook for an imaginary Pune company. */
export const PASSAGES = [
  { id: "leave", title: "Leave", text: "Employees get 18 days of earned leave each year. Apply on the HR portal at least a week before." },
  { id: "wfh", title: "Working from home", text: "You may work from home twice a week with your manager's approval." },
  { id: "travel", title: "Work travel", text: "For work travel, book trains and flights through the travel desk. Keep all tickets and bills." },
  { id: "claims", title: "Claims", text: "To claim money back for travel, fill form HR-12 within 30 days and attach the bills." },
  { id: "salary", title: "Salary", text: "Salary is credited to your bank account on the last working day of each month." },
  { id: "laptop", title: "Laptops", text: "If your laptop breaks, raise a ticket with IT. A spare laptop is given within one day." },
  { id: "health", title: "Health cover", text: "Health insurance covers you, your spouse, children and parents. Bills are settled cashless at network hospitals." },
  { id: "exit", title: "Leaving", text: "When you resign, serve a notice period of 60 days. Your manager can shorten it. Final settlement uses form HR-7." },
] as const;

/** Meaning scores are hand-assigned per passage (same order as PASSAGES) to show the idea. */
export const QUESTIONS = [
  { id: "q1", label: "Earned leave", q: "How many days of earned leave do I get each year?", answer: "leave", meaning: [0.91, 0.42, 0.22, 0.18, 0.3, 0.1, 0.25, 0.48], note: "Both searches find it: the question and the passage share words and meaning." },
  { id: "q2", label: "Job from my house", q: "Can I do my job from my house?", answer: "wfh", meaning: [0.55, 0.88, 0.2, 0.12, 0.18, 0.3, 0.15, 0.35], note: "Keyword search finds nothing: the passage says \"work from home\", not \"job\" or \"house\". Meaning search knows they are the same idea." },
  { id: "q3", label: "Form HR-12", q: "What is form HR-12 for?", answer: "claims", meaning: [0.52, 0.2, 0.25, 0.34, 0.15, 0.22, 0.41, 0.61], note: "Meaning search misses it: a code like HR-12 carries little meaning, so it looks like any other form. Keyword search matches the exact code." },
  { id: "q4", label: "Broken computer", q: "My computer stopped working, what should I do?", answer: "laptop", meaning: [0.1, 0.33, 0.15, 0.12, 0.28, 0.86, 0.2, 0.18], note: "Keyword search is fooled by \"working\" in the salary passage. Meaning search knows a computer and a laptop are close." },
  { id: "q5", label: "Salary day", q: "When is my salary paid into my bank account?", answer: "salary", meaning: [0.25, 0.1, 0.18, 0.4, 0.93, 0.12, 0.22, 0.36], note: "Both searches agree, so the hybrid list is confident too." },
] as const;

const STOP = new Set("a an the i my me do does can is are am of to in on for from and or what when where how which who each into your you it at with be if should".split(" "));

export const terms = (s: string) => [...new Set(s.toLowerCase().split(/[^a-z0-9-]+/).filter((w) => w && !STOP.has(w)))];

/** How many of the question's words appear in each passage. */
export function keywordScores(question: string) {
  const qs = terms(question);
  return PASSAGES.map((p) => {
    const ps = new Set(terms(p.text));
    return qs.filter((w) => ps.has(w)).length;
  });
}

type Ranked = { i: number; score: number }[];
export const rank = (scores: readonly number[], keepZero: boolean): Ranked =>
  scores
    .map((score, i) => ({ i, score }))
    .filter((x) => keepZero || x.score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i);

/** Reciprocal rank fusion: each list gives 1 / (60 + rank); add them up. */
export function fuse(lists: Ranked[], k = 60): Ranked {
  const total = new Map<number, number>();
  for (const list of lists) list.forEach((x, r) => total.set(x.i, (total.get(x.i) ?? 0) + 1 / (k + r + 1)));
  return [...total].map(([i, score]) => ({ i, score })).sort((a, b) => b.score - a.score || a.i - b.i);
}

function List({ title, how, items, answer, fmt }: { title: string; how: string; items: Ranked; answer: number; fmt: (n: number) => string }) {
  const top = items.slice(0, 3);
  const found = top.some((x) => x.i === answer);
  return (
    <section className="min-w-0 rounded-2xl bg-white p-3 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${found ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200" : "bg-rose-100 text-rose-900 dark:bg-rose-900/50 dark:text-rose-200"}`}>
          {found ? "Found it" : "Missed it"}
        </span>
      </div>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">{how}</p>
      {top.length === 0 ? (
        <p className="mt-2 text-sm">No passage shares a word with the question.</p>
      ) : (
        <ol className="mt-2 flex flex-col gap-1.5">
          {top.map((x, r) => (
            <li key={x.i} className={`rounded-sm border-l-4 px-2 py-1.5 text-sm ${x.i === answer ? "border-brand-800 bg-brand-50 dark:border-brand-300 dark:bg-brand-950" : "border-zinc-200 dark:border-zinc-800"}`}>
              <span className="flex justify-between gap-2">
                <span className="font-medium">
                  {r + 1}. {PASSAGES[x.i].title}
                  {x.i === answer && <span className="sr-only"> (the right passage)</span>}
                </span>
                <span className="tabular-nums">{fmt(x.score)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default function Retrieval() {
  const [qid, setQid] = useState<string>("q2");
  const q = QUESTIONS.find((x) => x.id === qid)!;
  const answer = PASSAGES.findIndex((p) => p.id === q.answer);
  const kw = rank(keywordScores(q.q), false);
  const mean = rank(q.meaning, true);
  const hybrid = fuse([kw, mean]);

  return (
    <Lab
      controls={
        <>
          <Choice label="Ask a question" value={qid} options={QUESTIONS.map((x) => ({ value: x.id, label: x.label }))} onChange={setQid} />
          <div className="rounded-2xl bg-zinc-50 p-3 text-sm dark:bg-zinc-900">
            <p className="text-xs text-zinc-600 dark:text-zinc-400">Question</p>
            <p className="font-semibold">&ldquo;{q.q}&rdquo;</p>
            <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">Right passage</p>
            <p>{PASSAGES[answer].text}</p>
          </div>
        </>
      }
    >
      <div className="grid gap-2 md:grid-cols-3">
        <List title="Keyword search" how="Score: question words found in the passage" items={kw} answer={answer} fmt={(n) => `${n} word${n === 1 ? "" : "s"}`} />
        <List title="Meaning search" how="Score: similarity of meaning, 0 to 1" items={mean} answer={answer} fmt={(n) => n.toFixed(2)} />
        <List title="Hybrid" how="Both lists merged by rank (reciprocal rank fusion)" items={hybrid} answer={answer} fmt={(n) => n.toFixed(3)} />
      </div>
      <p className="mt-4 text-sm leading-6" role="status">
        {q.note}
      </p>
      <p className="mt-2 text-sm leading-6">The right passage is marked with a coloured edge. Real apps run both searches and merge them, because each one misses what the other catches.</p>
      <details className="mt-4 text-sm">
        <summary className="min-h-11 cursor-pointer py-2 font-medium">Read the whole handbook</summary>
        <ul className="flex flex-col gap-1.5">
          {PASSAGES.map((p) => (
            <li key={p.id}>
              <span className="font-semibold">{p.title}:</span> {p.text}
            </li>
          ))}
        </ul>
      </details>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The handbook is made up. Keyword scores are counted for real; meaning scores are hand-picked for illustration, not from a real model.</p>
    </Lab>
  );
}
