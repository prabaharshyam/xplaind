"use client";
// XP-1: words hand-placed on a 2D map of meaning; pick one to see its three nearest neighbours by distance.
import { useState } from "react";
import { Lab, Readout } from "./kit";

type Group = "food" | "money" | "travel" | "tech" | "feelings" | "nature";
type Word = { w: string; x: number; y: number; g: Group };

/** Hand-placed positions on a 0-100 square, made up to show the idea. */
export const WORDS: Word[] = [
  { w: "dosa", x: 12, y: 14, g: "food" },
  { w: "idli", x: 17, y: 10, g: "food" },
  { w: "biryani", x: 8, y: 22, g: "food" },
  { w: "chai", x: 22, y: 20, g: "food" },
  { w: "samosa", x: 16, y: 26, g: "food" },
  { w: "salary", x: 78, y: 14, g: "money" },
  { w: "rupee", x: 86, y: 10, g: "money" },
  { w: "loan", x: 82, y: 22, g: "money" },
  { w: "bank", x: 72, y: 28, g: "money" },
  { w: "UPI", x: 90, y: 20, g: "money" },
  { w: "train", x: 14, y: 76, g: "travel" },
  { w: "flight", x: 8, y: 86, g: "travel" },
  { w: "auto", x: 22, y: 84, g: "travel" },
  { w: "metro", x: 18, y: 70, g: "travel" },
  { w: "ticket", x: 28, y: 74, g: "travel" },
  { w: "python", x: 80, y: 78, g: "tech" },
  { w: "laptop", x: 88, y: 86, g: "tech" },
  { w: "server", x: 76, y: 88, g: "tech" },
  { w: "code", x: 86, y: 72, g: "tech" },
  { w: "app", x: 72, y: 70, g: "tech" },
  { w: "happy", x: 46, y: 44, g: "feelings" },
  { w: "angry", x: 54, y: 56, g: "feelings" },
  { w: "tired", x: 44, y: 56, g: "feelings" },
  { w: "excited", x: 54, y: 42, g: "feelings" },
  { w: "river", x: 60, y: 34, g: "nature" },
  { w: "monsoon", x: 52, y: 30, g: "nature" },
  { w: "tiffin", x: 32, y: 30, g: "food" },
  { w: "fare", x: 40, y: 72, g: "money" },
  { w: "online", x: 62, y: 64, g: "tech" },
  { w: "holiday", x: 36, y: 62, g: "feelings" },
];

const FILL: Record<Group, string> = {
  food: "fill-amber-600 dark:fill-amber-400",
  money: "fill-emerald-700 dark:fill-emerald-400",
  travel: "fill-sky-700 dark:fill-sky-400",
  tech: "fill-violet-700 dark:fill-violet-400",
  feelings: "fill-rose-700 dark:fill-rose-400",
  nature: "fill-brand-700 dark:fill-brand-300",
};

export const distance = (a: Word, b: Word) => Math.hypot(a.x - b.x, a.y - b.y);

/** The k words closest to `word` by straight-line (Euclidean) distance. */
export function nearest(word: string, k = 3) {
  const me = WORDS.find((x) => x.w === word)!;
  return WORDS.filter((x) => x.w !== word)
    .map((x) => ({ ...x, d: distance(me, x) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, k);
}

export default function EmbeddingsMap() {
  const [pick, setPick] = useState("bank");
  const me = WORDS.find((x) => x.w === pick)!;
  const near = nearest(pick);
  const nearSet = new Set(near.map((n) => n.w));

  return (
    <Lab
      controls={
        <>
          <fieldset>
            <legend className="text-sm font-medium">Pick a word</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {WORDS.map((x) => (
                <button
                  key={x.w}
                  type="button"
                  aria-pressed={x.w === pick}
                  onClick={() => setPick(x.w)}
                  className="min-h-11 rounded-full border border-zinc-200 bg-white px-3 text-sm hover:border-brand-700 aria-pressed:border-brand-800 aria-pressed:bg-brand-800 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:aria-pressed:border-brand-300 dark:aria-pressed:bg-brand-300 dark:aria-pressed:text-brand-950"
                >
                  {x.w}
                </button>
              ))}
            </div>
          </fieldset>
          <Readout label={`Closest to "${pick}"`} value={near[0].w} note={`${near.map((n) => n.w).join(", ")} are its three nearest neighbours`} />
        </>
      }
    >
      <svg viewBox="-4 -4 108 108" className="aspect-square w-full max-w-xl rounded-2xl bg-white dark:bg-zinc-950" aria-hidden>
        {near.map((n) => (
          <line key={n.w} x1={me.x} y1={me.y} x2={n.x} y2={n.y} className="stroke-brand-800 dark:stroke-brand-300" strokeWidth={0.5} strokeDasharray="1.5 1" />
        ))}
        {WORDS.map((x) => {
          const on = x.w === pick || nearSet.has(x.w);
          return (
            <g key={x.w} className="cursor-pointer" onClick={() => setPick(x.w)} opacity={on ? 1 : 0.55}>
              <circle cx={x.x} cy={x.y} r={x.w === pick ? 2.4 : 1.5} className={FILL[x.g]} />
              <text x={x.x} y={x.y - 2.6} textAnchor="middle" fontSize={x.w === pick ? 4 : 3.2} fontWeight={on ? 700 : 400} className="fill-zinc-900 dark:fill-zinc-100">
                {x.w}
              </text>
            </g>
          );
        })}
      </svg>
      <div role="status">
      <ol className="mt-4 flex flex-col gap-1 text-sm">
        {near.map((n, i) => (
          <li key={n.w} className="flex justify-between gap-3 rounded-sm bg-white px-3 py-2 dark:bg-zinc-950">
            <span>
              {i + 1}. <span className="font-semibold">{n.w}</span> <span className="text-zinc-600 dark:text-zinc-400">({n.g})</span>
            </span>
            <span className="tabular-nums">distance {n.d.toFixed(1)}</span>
          </li>
        ))}
      </ol>
      </div>
      <p className="mt-4 text-sm leading-6">
        Words about the same thing sit together, whatever their spelling. Words like &ldquo;bank&rdquo;, &ldquo;fare&rdquo; or &ldquo;tiffin&rdquo; sit between groups because they belong to two topics at once.
      </p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
        The positions are hand-made for illustration. A real embedding has hundreds of numbers per word; this map squashes it to two.
      </p>
    </Lab>
  );
}
