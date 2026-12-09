"use client";
// XP-1: temperature and top-p reshape one made-up list of next-word scores; the learner draws words from it.
import { useState } from "react";
import { Bar, Lab, Readout, Slider } from "./kit";

const PROMPT = "Chai tastes best with";
/** Made-up scores (logits) for the next word, to show the idea. */
const LOGITS: [string, number][] = [
  ["ginger", 3.1],
  ["biscuits", 2.7],
  ["friends", 2.5],
  ["rain", 2.0],
  ["elaichi", 1.8],
  ["samosa", 1.3],
  ["music", 0.6],
  ["cheese", -0.6],
  ["cement", -2.0],
];

export function shape(temperature: number, topP: number) {
  const t = Math.max(temperature, 0.05);
  const exps = LOGITS.map(([w, l]) => [w, Math.exp(l / t)] as const);
  const sum = exps.reduce((s, [, e]) => s + e, 0);
  const probs = exps.map(([w, e]) => ({ word: w, p: e / sum })).sort((a, b) => b.p - a.p);
  let run = 0;
  const kept = probs.map((x) => {
    const inside = run < topP;
    run += x.p;
    return { ...x, kept: inside };
  });
  const keptSum = kept.filter((x) => x.kept).reduce((s, x) => s + x.p, 0);
  return kept.map((x) => ({ ...x, final: x.kept ? x.p / keptSum : 0 }));
}

export default function Temperature() {
  const [temp, setTemp] = useState(1);
  const [topP, setTopP] = useState(1);
  const [draws, setDraws] = useState<string[]>([]);
  const dist = shape(temp, topP);
  const kept = dist.filter((d) => d.kept).length;

  const draw = () => {
    const out: string[] = [];
    for (let i = 0; i < 10; i++) {
      let r = Math.random();
      const pick = dist.find((d) => d.kept && (r -= d.final) <= 0) ?? dist[0];
      out.push(pick.word);
    }
    setDraws(out);
  };

  return (
    <Lab
      controls={
        <>
          <Slider label="Temperature" value={temp} min={0.1} max={2} step={0.1} onChange={(v) => { setTemp(v); setDraws([]); }} format={(v) => v.toFixed(1)} hint="Low: safe and repetitive. High: varied, sometimes odd." />
          <Slider label="Top-p" value={topP} min={0.1} max={1} step={0.05} onChange={(v) => { setTopP(v); setDraws([]); }} format={(v) => v.toFixed(2)} hint="Keep only the likeliest words that add up to this share." />
          <button type="button" onClick={draw} className="min-h-11 rounded-full bg-brand-800 px-5 font-medium text-white hover:bg-brand-700 dark:bg-brand-300 dark:text-brand-950">
            Draw 10 next words
          </button>
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Top word's chance" value={`${Math.round(dist[0].final * 100)}%`} />
            <Readout label="Words still possible" value={`${kept} of ${dist.length}`} />
          </div>
        </>
      }
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Prompt</p>
      <p className="text-lg font-semibold">“{PROMPT} …”</p>
      <div className="mt-4 flex flex-col gap-2">
        {dist.map((d) => (
          <div key={d.word} className={d.kept ? "" : "opacity-40"}>
            <Bar label={d.word} share={d.final} value={d.kept ? `${(d.final * 100).toFixed(d.final < 0.01 ? 1 : 0)}%` : "cut"} highlight={d.word === dist[0].word} />
          </div>
        ))}
      </div>
      {draws.length > 0 && (
        <div className="mt-5" role="status">
          <p className="text-sm font-medium">Ten draws</p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {draws.map((w, i) => (
              <li key={i} className="rounded-full bg-white px-3 py-1 text-sm dark:bg-zinc-950">
                {w}
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The scores are made up to show the idea; a real model scores every word it knows.</p>
    </Lab>
  );
}
