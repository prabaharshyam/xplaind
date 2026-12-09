"use client";
// XP-1: gradient descent on a 1D loss curve; the learning rate decides whether the ball crawls, settles or flies off.
import { useEffect, useState } from "react";
import { Choice, Lab, Readout, Slider } from "./kit";

export type Curve = "smooth" | "bumpy";
const X_MIN = -3;
const X_MAX = 3;
const Y_MAX: Record<Curve, number> = { smooth: 9, bumpy: 7 };

export function loss(x: number, curve: Curve) {
  return curve === "smooth" ? x * x : 0.5 * x * x + 1.2 * Math.sin(2.2 * x) + 1.3;
}
export function slope(x: number, curve: Curve) {
  return curve === "smooth" ? 2 * x : x + 2.64 * Math.cos(2.2 * x);
}
/** One step downhill: move against the slope, scaled by the learning rate. */
export const step = (x: number, lr: number, curve: Curve) => x - lr * slope(x, curve);

export function status(path: number[], curve: Curve) {
  const x = path[path.length - 1];
  if (!Number.isFinite(x) || Math.abs(x) > 50) return "diverged" as const;
  if (Math.abs(slope(x, curve)) < 0.01) return "settled" as const;
  return "moving" as const;
}

const MAX_STEPS = 60;
const W = 320;
const H = 200;
const sx = (x: number) => ((Math.max(X_MIN, Math.min(X_MAX, x)) - X_MIN) / (X_MAX - X_MIN)) * W;
const CURVES = [
  { value: "smooth", label: "One valley" },
  { value: "bumpy", label: "Bumpy, two valleys" },
] as const;

export default function GradientDescent() {
  const [curve, setCurve] = useState<Curve>("smooth");
  const [lr, setLr] = useState(0.1);
  const [start, setStart] = useState(2.5);
  const [path, setPath] = useState<number[]>([2.5]);
  const [playing, setPlaying] = useState(false);
  const x = path[path.length - 1];
  const st = status(path, curve);
  const done = st !== "moving" || path.length > MAX_STEPS;
  const ymax = Y_MAX[curve];
  const sy = (y: number) => H - (Math.max(0, Math.min(ymax, y)) / ymax) * (H - 10);

  const running = playing && !done;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setPath((p) => (status(p, curve) === "moving" && p.length <= MAX_STEPS ? [...p, step(p[p.length - 1], lr, curve)] : p)), 350);
    return () => clearInterval(t);
  }, [running, lr, curve]);

  const reset = (s = start) => {
    setPlaying(false);
    setPath([s]);
  };
  const one = () => setPath((p) => [...p, step(p[p.length - 1], lr, curve)]);
  const play = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPath((p) => {
        const out = [...p];
        while (status(out, curve) === "moving" && out.length <= MAX_STEPS) out.push(step(out[out.length - 1], lr, curve));
        return out;
      });
    } else setPlaying((v) => !v);
  };

  const line = Array.from({ length: 121 }, (_, i) => {
    const xv = X_MIN + (i / 120) * (X_MAX - X_MIN);
    return `${i ? "L" : "M"}${sx(xv).toFixed(1)},${sy(loss(xv, curve)).toFixed(1)}`;
  }).join(" ");
  const offChart = Math.abs(x) > X_MAX;
  const words =
    st === "diverged" ? "Diverged: each step jumped further than the last and the ball flew off the chart. Lower the learning rate." :
    st === "settled" ? `Settled at the bottom of a valley after ${path.length - 1} steps.` :
    path.length > MAX_STEPS ? `Still crawling after ${MAX_STEPS} steps. A bigger learning rate would get there sooner.` :
    "Press Step or Play to roll the ball downhill.";
  const btn = "min-h-11 flex-1 rounded-full px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-50";

  return (
    <Lab
      controls={
        <>
          <Choice label="Loss curve" value={curve} options={CURVES} onChange={(c) => { setCurve(c); reset(); }} />
          <Slider label="Learning rate" value={lr} min={0.01} max={1.2} step={0.01} onChange={(v) => { setLr(v); reset(); }} format={(v) => v.toFixed(2)} hint="Try 0.02 (crawls), 0.3 (settles) and 1.05 (overshoots)." />
          <Slider label="Start position" value={start} min={-2.8} max={2.8} step={0.1} onChange={(v) => { setStart(v); reset(v); }} format={(v) => v.toFixed(1)} />
          <div className="flex gap-2">
            <button type="button" onClick={one} disabled={done || running} className={`${btn} bg-brand-800 text-white hover:bg-brand-700 dark:bg-brand-300 dark:text-brand-950`}>Step</button>
            <button type="button" onClick={play} disabled={done} aria-pressed={running} className={`${btn} border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900`}>{running ? "Pause" : "Play"}</button>
            <button type="button" onClick={() => reset()} className={`${btn} border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900`}>Reset</button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Steps" value={String(path.length - 1)} />
            <Readout label="Current loss" value={st === "diverged" ? "Huge" : loss(x, curve).toFixed(3)} tone={st === "diverged" ? "warn" : st === "settled" ? "good" : "plain"} />
          </div>
        </>
      }
    >
      <svg viewBox={`-6 -6 ${W + 12} ${H + 12}`} className="w-full" aria-hidden>
        <path d={line} fill="none" className="stroke-zinc-500" strokeWidth={2} />
        <polyline points={path.map((p) => `${sx(p)},${sy(loss(p, curve))}`).join(" ")} fill="none" className="stroke-brand-500" strokeWidth={1.5} strokeDasharray="3 3" />
        {path.slice(0, -1).map((p, i) => (
          <circle key={i} cx={sx(p)} cy={sy(loss(p, curve))} r={3} className="fill-brand-500" />
        ))}
        <g className="transition-transform duration-300 ease-out motion-reduce:transition-none" style={{ transform: `translate(${sx(x)}px, ${sy(loss(x, curve))}px)` }}>
          <circle r={8} className={offChart ? "fill-rose-600" : "fill-brand-800 dark:fill-brand-300"} />
        </g>
      </svg>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">Left and right is the model&apos;s one weight; up and down is the loss. The dots are past steps.</p>
      <p className="mt-3 text-sm leading-6" role="status" aria-live="polite">{words}</p>
      <p className="mt-2 text-sm leading-6">Each step moves the ball against the slope by learning rate × slope. Training a real model is this step repeated millions of times, with millions of weights at once.</p>
    </Lab>
  );
}
