"use client";
// XP-1: polynomial fits of rising degree on fixed noisy data; training error keeps falling while test error turns up.
import { useState } from "react";
import { Lab, Readout, Slider } from "./kit";

type Pt = { x: number; y: number };

/** A small seeded random generator, so the made-up data is the same on every visit. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const truth = (x: number) => 0.8 * Math.sin(2.4 * x) + 0.3 * x;

function makeData(): { train: Pt[]; test: Pt[] } {
  const rnd = seeded(2026);
  const noise = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()) * 0.22;
  const pts = (count: number, offset: number) =>
    Array.from({ length: count }, (_, i) => {
      const x = -0.95 + ((i + offset) / (count - 0.5)) * 1.9;
      return { x, y: truth(x) + noise() };
    });
  // 11 training points, so degree 10 can pass through every one of them.
  return { train: pts(11, 0), test: pts(12, 0.5) };
}
export const DATA = makeData();

/** Chebyshev polynomials 1, x, 2x² − 1, ...: the same curves as plain powers, but far steadier to solve with. */
export function basis(x: number, n: number) {
  const t = [1, x];
  while (t.length < n) t.push(2 * x * t[t.length - 1] - t[t.length - 2]);
  return t.slice(0, n);
}

/** Least squares polynomial fit (x already in [-1, 1]) via the normal equations with a tiny ridge term. */
export function fit(points: Pt[], degree: number, ridge = 1e-6): number[] {
  const n = degree + 1;
  const A = Array.from({ length: n }, () => new Array<number>(n + 1).fill(0));
  for (const { x, y } of points) {
    const pw = basis(x, n);
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) A[r][c] += pw[r] * pw[c];
      A[r][n] += pw[r] * y;
    }
  }
  for (let r = 0; r < n; r++) A[r][r] += ridge;
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    [A[col], A[piv]] = [A[piv], A[col]];
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const f = A[r][col] / A[col][col];
      for (let c = col; c <= n; c++) A[r][c] -= f * A[col][c];
    }
  }
  return A.map((row, r) => row[n] / row[r]);
}

export const predict = (coef: number[], x: number) => basis(x, coef.length).reduce((s, b, k) => s + coef[k] * b, 0);
export const mse = (coef: number[], points: Pt[]) => points.reduce((s, p) => s + (predict(coef, p.x) - p.y) ** 2, 0) / points.length;

const DEGREES = Array.from({ length: 10 }, (_, i) => i + 1);
export const ERRORS = DEGREES.map((d) => {
  const c = fit(DATA.train, d);
  return { d, train: mse(c, DATA.train), test: mse(c, DATA.test) };
});
const BEST = ERRORS.reduce((b, e) => (e.test < b.test ? e : b));

const W = 320;
const H = 220;
const sx = (x: number) => ((x + 1) / 2) * W;
const sy = (y: number) => H / 2 - (y / 2) * (H / 2);

export default function Overfitting() {
  const [degree, setDegree] = useState(3);
  const coef = fit(DATA.train, degree);
  const { train, test } = ERRORS[degree - 1];
  const curve = Array.from({ length: 161 }, (_, i) => {
    const x = -1 + i / 80;
    return `${i ? "L" : "M"}${sx(x).toFixed(1)},${sy(Math.max(-2.5, Math.min(2.5, predict(coef, x)))).toFixed(1)}`;
  }).join(" ");

  const cw = 300;
  const ch = 110;
  const lo = Math.log10(Math.min(...ERRORS.map((e) => e.train)));
  const hi = Math.log10(Math.max(...ERRORS.map((e) => e.test)));
  const ex = (d: number) => 16 + ((d - 1) / 9) * (cw - 32);
  const ey = (v: number) => 8 + (1 - (Math.log10(v) - lo) / (hi - lo)) * (ch - 24);
  const pl = (k: "train" | "test") => ERRORS.map((e) => `${ex(e.d)},${ey(e[k])}`).join(" ");
  const verdict = degree < BEST.d ? "Too stiff: the curve misses the shape, so both errors are high." : degree === BEST.d ? "About right: this degree has the lowest test error." : "Too flexible: it bends to hit the noise in the training points, and does worse on the test points.";

  return (
    <Lab
      controls={
        <>
          <Slider label="Curve flexibility (polynomial degree)" value={degree} min={1} max={10} onChange={setDegree} hint="1 is a straight line. 10 can bend nine times." />
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Training error" value={train.toFixed(3)} note="mean squared error" tone={train < 0.01 ? "warn" : "plain"} />
            <Readout label="Test error" value={test < 10 ? test.toFixed(3) : test.toFixed(1)} note="on points it never saw" tone={degree === BEST.d ? "good" : test > 2 * BEST.test ? "warn" : "plain"} />
          </div>
          <p className="text-sm leading-6" role="status">{verdict}</p>
        </>
      }
    >
      <svg viewBox={`-4 -4 ${W + 8} ${H + 8}`} className="w-full" aria-hidden>
        <defs>
          <clipPath id="xp-overfit-clip"><rect x={0} y={0} width={W} height={H} /></clipPath>
        </defs>
        <rect x={0} y={0} width={W} height={H} fill="none" className="stroke-zinc-300 dark:stroke-zinc-700" />
        <path d={curve} fill="none" clipPath="url(#xp-overfit-clip)" className="stroke-brand-800 dark:stroke-brand-300" strokeWidth={2.5} />
        {DATA.train.map((p, i) => <circle key={i} cx={sx(p.x)} cy={sy(p.y)} r={5} className="fill-zinc-900 dark:fill-white" />)}
        {DATA.test.map((p, i) => <rect key={i} x={sx(p.x) - 4.5} y={sy(p.y) - 4.5} width={9} height={9} fill="none" strokeWidth={2} className="stroke-rose-700 dark:stroke-rose-300" />)}
      </svg>
      <p className="mt-2 flex flex-wrap gap-4 text-xs text-zinc-600 dark:text-zinc-400">
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-full bg-zinc-900 align-middle dark:bg-white" />Training points (the fit sees these)</span>
        <span><span aria-hidden className="mr-1 inline-block size-2.5 rounded-sm border-2 border-rose-700 align-middle dark:border-rose-300" />Test points (held back)</span>
      </p>
      <p className="mt-5 text-sm font-medium">Error at every degree</p>
      <svg viewBox={`0 0 ${cw} ${ch}`} className="mt-1 w-full max-w-md" aria-hidden>
        <line x1={ex(degree)} x2={ex(degree)} y1={4} y2={ch - 14} className="stroke-zinc-400" strokeDasharray="3 3" />
        <polyline points={pl("train")} fill="none" strokeWidth={2} className="stroke-zinc-900 dark:stroke-white" />
        <polyline points={pl("test")} fill="none" strokeWidth={2} className="stroke-rose-700 dark:stroke-rose-300" />
        {DEGREES.map((d) => <text key={d} x={ex(d)} y={ch - 2} textAnchor="middle" className={`text-[10px] ${d === degree ? "fill-zinc-900 font-semibold dark:fill-white" : "fill-zinc-500"}`}>{d}</text>)}
      </svg>
      <p className="text-xs text-zinc-600 dark:text-zinc-400">Black line: training error. Red line: test error. Log scale; lower is better.</p>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The points are made up: a gentle curve plus fixed random noise, the same on every visit.</p>
    </Lab>
  );
}
