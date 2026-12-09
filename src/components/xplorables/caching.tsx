"use client";
// XP-1: a cache answers repeat questions without calling the model; see calls saved and average waiting time.
import { useState } from "react";
import { Bar, Choice, Lab, Readout, Slider, Toggle } from "./kit";

/** Example timings, not measurements. */
export const HIT_S = 0.05;
export const MODEL_S = 2.5;

/** Share of repeat questions that still find a fresh saved answer, by expiry. Made up to show the idea. */
const EXPIRY = [
  { value: "1h", label: "1 hour", fresh: 0.5, stale: "Low" },
  { value: "1d", label: "1 day", fresh: 0.85, stale: "Medium" },
  { value: "1w", label: "1 week", fresh: 0.97, stale: "High" },
] as const;
type Expiry = (typeof EXPIRY)[number]["value"];

export function cacheStats(requests: number, repeatShare: number, fresh: number, on = true) {
  const hitRate = on ? repeatShare * fresh : 0;
  const hits = Math.round(requests * hitRate);
  const avgWait = hitRate * HIT_S + (1 - hitRate) * MODEL_S;
  return { hitRate, hits, modelCalls: requests - hits, avgWait, waitSaved: 1 - avgWait / MODEL_S };
}

const STEPS = [100, 300, 1000, 3000, 10000, 30000, 100000];
const fmtN = (n: number) => n.toLocaleString("en-IN");
const pct = (x: number) => `${Math.round(x * 100)}%`;

export default function Caching() {
  const [step, setStep] = useState(4);
  const [repeat, setRepeat] = useState(40);
  const [expiry, setExpiry] = useState<Expiry>("1d");
  const [on, setOn] = useState(true);
  const requests = STEPS[step];
  const e = EXPIRY.find((x) => x.value === expiry)!;
  const s = cacheStats(requests, repeat / 100, e.fresh, on);
  const hitCells = Math.round(s.hitRate * 100);

  return (
    <Lab
      controls={
        <>
          <Toggle label="Cache on" note="Save each answer and reuse it when the same question comes again." checked={on} onChange={setOn} />
          <Slider label="Requests per day" value={step} min={0} max={STEPS.length - 1} onChange={setStep} format={(v) => fmtN(STEPS[v])} />
          <Slider label="Repeat questions" value={repeat} min={0} max={90} step={5} onChange={setRepeat} format={(v) => `${v}%`} hint="Share of questions someone has asked before." />
          <Choice label="Saved answers expire after" value={expiry} options={EXPIRY.map(({ value, label }) => ({ value, label }))} onChange={setExpiry} />
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Readout label="Model calls saved" value={pct(s.hitRate)} note={`${fmtN(s.hits)} of ${fmtN(requests)} a day`} tone={s.hitRate > 0 ? "good" : "plain"} />
        <Readout label="Average wait" value={`${s.avgWait.toFixed(2)} s`} note={`${pct(s.waitSaved)} less than ${MODEL_S} s`} />
        <Readout label="Risk of an out-of-date answer" value={on ? e.stale : "None"} tone={on && e.stale === "High" ? "warn" : "plain"} note="longer expiry, older answers" />
      </div>

      <p className="mt-5 text-sm font-medium">Every 100 requests</p>
      <div className="mt-2 grid max-w-xs grid-cols-10 gap-1" aria-hidden>
        {Array.from({ length: 100 }, (_, i) => (
          <span key={i} className={`aspect-square rounded-sm transition-colors duration-300 motion-reduce:transition-none ${i < hitCells ? "bg-brand-300 dark:bg-brand-600" : "bg-brand-800 dark:bg-brand-200"}`} />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-600 dark:text-zinc-400">
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-brand-300 align-middle dark:bg-brand-600" />From the cache ({hitCells})</span>
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-brand-800 align-middle dark:bg-brand-200" />Calls the model ({100 - hitCells})</span>
      </p>

      <div className="mt-5 flex flex-col gap-2">
        <p className="text-sm font-medium">Model calls a day</p>
        <Bar label="No cache" share={1} value={fmtN(requests)} />
        <Bar label="With cache" share={1 - s.hitRate} value={fmtN(s.modelCalls)} highlight />
        <p className="mt-2 text-sm font-medium">Average wait per question</p>
        <Bar label="No cache" share={1} value={`${MODEL_S} s`} />
        <Bar label="With cache" share={s.avgWait / MODEL_S} value={`${s.avgWait.toFixed(2)} s`} highlight />
      </div>

      <p className="mt-5 text-sm leading-6">
        Savings grow with how often people ask the same thing. Fewer model calls means a smaller bill and less waiting. But a saved answer can go stale when the facts change, so give it an expiry: short keeps answers fresh, long saves more.
      </p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
        Example timings: {HIT_S} s from the cache, {MODEL_S} s for a model call. The share of answers still fresh at each expiry is made up to show the idea.
      </p>
    </Lab>
  );
}
