"use client";
// XP-1: a toy cost model for batched decoding: bigger batches raise GPU throughput but slow each user's answer.
import { useState } from "react";
import { Choice, Lab, Readout, Slider } from "./kit";

/** Illustrative model: one decoding step for the whole batch takes BASE_MS + PER_REQUEST_MS × batch size. */
export const BASE_MS = 20;
export const PER_REQUEST_MS = 0.6;
const MAX = 64;

export function batchStats(batch: number, tokensPerRequest: number) {
  const stepMs = BASE_MS + PER_REQUEST_MS * batch;
  const throughput = (batch * 1000) / stepMs;
  const waitS = (tokensPerRequest * stepMs) / 1000;
  return { stepMs, throughput, perUser: 1000 / stepMs, waitS, perMinute: (throughput * 60) / tokensPerRequest };
}

const LENGTHS = [
  { value: "100", label: "Short (100 tokens)" },
  { value: "400", label: "Medium (400)" },
  { value: "1000", label: "Long (1,000)" },
] as const;
const SIZES = Array.from({ length: MAX }, (_, i) => i + 1);
const fmt = (n: number, d = 0) => n.toLocaleString("en-IN", { maximumFractionDigits: d });

function MiniChart({ title, values, current, unit }: { title: string; values: number[]; current: number; unit: string }) {
  const W = 300, H = 120, P = 8;
  const top = Math.max(...values);
  const x = (b: number) => P + ((b - 1) / (MAX - 1)) * (W - 2 * P);
  const y = (v: number) => H - P - (v / top) * (H - 2 * P);
  const points = values.map((v, i) => `${x(i + 1)},${y(v)}`).join(" ");
  const v = values[current - 1];
  return (
    <div className="min-w-0 rounded-2xl bg-white p-3 dark:bg-zinc-950">
      <p className="text-sm font-medium">{title}</p>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-2 w-full" aria-hidden>
        <line x1={P} x2={W - P} y1={H - P} y2={H - P} className="stroke-zinc-300 dark:stroke-zinc-700" />
        <polyline points={points} fill="none" strokeWidth={2.5} className="stroke-brand-400 dark:stroke-brand-600" />
        <line x1={x(current)} x2={x(current)} y1={P} y2={H - P} strokeDasharray="3 3" className="stroke-zinc-400 dark:stroke-zinc-600" />
        <circle cx={x(current)} cy={y(v)} r={6} className="fill-brand-800 dark:fill-brand-300" />
      </svg>
      <p className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400">
        <span>batch 1</span>
        <span>top: {fmt(top, 1)} {unit}</span>
        <span>64</span>
      </p>
    </div>
  );
}

export default function Batching() {
  const [batch, setBatch] = useState(8);
  const [len, setLen] = useState<string>("400");
  const tokens = Number(len);
  const s = batchStats(batch, tokens);
  const solo = batchStats(1, tokens);
  const all = SIZES.map((b) => batchStats(b, tokens));

  return (
    <Lab
      controls={
        <>
          <Slider label="Batch size" value={batch} min={1} max={MAX} onChange={setBatch} format={(v) => `${v} user${v === 1 ? "" : "s"}`} hint="How many people's requests the GPU works on together." />
          <Choice label="Answer length" value={len} options={LENGTHS} onChange={setLen} />
          <p className="text-sm leading-6">
            Each step writes one token for every request in the batch. Here a step takes {BASE_MS} ms plus {PER_REQUEST_MS} ms per request: {fmt(s.stepMs, 1)} ms now.
          </p>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <Readout label="GPU throughput" value={`${fmt(s.throughput)} tok/s`} tone="good" note={`${fmt(s.throughput / solo.throughput, 1)}× one user alone`} />
        <Readout label="Each user waits" value={`${fmt(s.waitS, 1)} s`} tone={s.waitS > solo.waitS * 1.5 ? "warn" : "plain"} note={`alone: ${fmt(solo.waitS, 1)} s`} />
        <Readout label="Speed each user sees" value={`${fmt(s.perUser, 1)} tok/s`} />
        <Readout label="Answers per minute" value={fmt(s.perMinute)} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <MiniChart title="Throughput rises" values={all.map((a) => a.throughput)} current={batch} unit="tok/s" />
        <MiniChart title="Each user waits longer" values={all.map((a) => a.waitS)} current={batch} unit="s" />
      </div>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">An illustrative model with made-up timings, not measurements from a real GPU. Real servers also run out of memory as batches grow.</p>
    </Lab>
  );
}
