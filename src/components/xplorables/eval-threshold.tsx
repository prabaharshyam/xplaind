"use client";
// XP-1: one cut-off on a judge's scores decides which answers get flagged; moving it trades precision for recall.
import { useState } from "react";
import { Choice, Lab, Readout, Slider } from "./kit";

/** Twenty made-up answers: a judge's score from 0 to 1 and whether the answer was truly good. */
export const ANSWERS: { score: number; good: boolean }[] = [
  ...[0.12, 0.2, 0.28, 0.35, 0.41, 0.48, 0.55, 0.62].map((score) => ({ score, good: false })),
  ...[0.3, 0.44, 0.52, 0.58, 0.66, 0.7, 0.74, 0.79, 0.83, 0.88, 0.92, 0.95].map((score) => ({ score, good: true })),
].sort((a, b) => a.score - b.score);

/** Answers scoring below the threshold are flagged as bad. */
export function confusion(threshold: number, answers = ANSWERS) {
  let caught = 0, missed = 0, wrong = 0;
  for (const a of answers) {
    const flagged = a.score < threshold;
    if (!a.good && flagged) caught++;
    else if (!a.good) missed++;
    else if (flagged) wrong++;
  }
  const precision = caught + wrong ? caught / (caught + wrong) : null;
  const recall = caught + missed ? caught / (caught + missed) : null;
  return { caught, missed, wrong, precision, recall };
}

export type Worse = "miss" | "flag" | "same";

/** The threshold (0.00 to 1.00) that best fits which mistake hurts more. */
export function suggest(worse: Worse, answers = ANSWERS): number {
  let best = 0, bestScore = -Infinity;
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const c = confusion(t, answers);
    // miss: catch every bad answer, then flag as few good ones as possible.
    // flag: flag no good answer, then catch as many bad ones as possible.
    // same: most right calls overall.
    const score = worse === "miss" ? -c.missed * 100 - c.wrong : worse === "flag" ? -c.wrong * 100 + c.caught : c.caught - c.wrong;
    if (score > bestScore) [best, bestScore] = [t, score];
  }
  return best;
}

const WORSE = [
  { value: "miss", label: "Missing a bad answer" },
  { value: "flag", label: "Flagging a good one" },
  { value: "same", label: "Both equally" },
] as const;
const WHY: Record<Worse, string> = {
  miss: "A high line catches every bad answer, at the cost of sending some good ones for review. Think medical or money advice.",
  flag: "A low line never blocks a good answer, but lets several bad ones through. Think a casual chat helper.",
  same: "A middle line makes the most right calls overall.",
};
const pct = (v: number | null) => (v === null ? "n/a" : `${Math.round(v * 100)}%`);

export default function EvalThreshold() {
  const [t, setT] = useState(0.5);
  const [worse, setWorse] = useState<Worse | null>(null);
  const c = confusion(t);
  const x = (s: number) => 16 + s * 368;

  return (
    <Lab
      controls={
        <>
          <Slider label="Threshold" value={t} min={0} max={1} step={0.01} onChange={(v) => { setT(v); setWorse(null); }} format={(v) => v.toFixed(2)} hint="Answers the judge scores below this are flagged as bad." />
          <Choice label="Which mistake is worse?" value={worse ?? ("" as Worse)} options={WORSE} onChange={(v) => { setWorse(v); setT(suggest(v)); }} />
          {worse && <p className="text-sm" role="status">Suggested line: {suggest(worse).toFixed(2)}. {WHY[worse]}</p>}
        </>
      }
    >
      <p className="text-sm font-medium">20 answers, sorted by the judge&apos;s score</p>
      <svg viewBox="0 0 400 112" className="mt-2 w-full" aria-hidden>
        <rect x={0} y={4} width={x(t)} height={84} className="fill-rose-100 dark:fill-rose-950/60" />
        {[0, 0.5, 1].map((s) => (
          <text key={s} x={x(s)} y={106} textAnchor="middle" className="fill-zinc-500 text-[11px]">{s}</text>
        ))}
        <text x={4} y={30} className="fill-zinc-600 text-[11px] dark:fill-zinc-400">good</text>
        <text x={4} y={78} className="fill-zinc-600 text-[11px] dark:fill-zinc-400">bad</text>
        {ANSWERS.map((a, i) => {
          const flagged = a.score < t;
          const right = flagged !== a.good;
          return (
            <circle
              key={i}
              cx={x(a.score)}
              cy={a.good ? 40 : 64}
              r={7}
              strokeWidth={2.5}
              className={`${a.good ? "fill-emerald-600 dark:fill-emerald-400" : "fill-rose-600 dark:fill-rose-400"} ${right ? "stroke-transparent" : "stroke-zinc-950 dark:stroke-white"}`}
            />
          );
        })}
        <line x1={x(t)} x2={x(t)} y1={4} y2={92} strokeWidth={2} strokeDasharray="4 3" className="stroke-brand-800 dark:stroke-brand-300" />
      </svg>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-emerald-600 align-middle dark:bg-emerald-400" />Truly good</span>
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-rose-600 align-middle dark:bg-rose-400" />Truly bad</span>
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full border-2 border-zinc-950 align-middle dark:border-white" />Mistake</span>
        <span>Shaded: flagged as bad</span>
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Readout label="Bad caught" value={`${c.caught} of 8`} tone="good" />
        <Readout label="Bad missed" value={String(c.missed)} tone={c.missed ? "warn" : "plain"} />
        <Readout label="Good flagged" value={String(c.wrong)} tone={c.wrong ? "warn" : "plain"} />
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Readout label="Precision" value={pct(c.precision)} note="Of the flagged answers, how many were bad" />
        <Readout label="Recall" value={pct(c.recall)} note="Of the bad answers, how many were flagged" />
      </div>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The answers and scores are made up to show the idea. Real judges overlap like this too, so no line is perfect.</p>
    </Lab>
  );
}
