"use client";
// XP-1: one neuron, weighted sum plus bias through an activation, with its decision line over the input square.
import { useState } from "react";
import { Choice, Lab, Readout, Slider } from "./kit";

export type Activation = "step" | "sigmoid" | "relu";

export const weightedSum = (x1: number, x2: number, w1: number, w2: number, b: number) => w1 * x1 + w2 * x2 + b;

export function activate(z: number, act: Activation) {
  if (act === "step") return z >= 0 ? 1 : 0;
  if (act === "sigmoid") return 1 / (1 + Math.exp(-z));
  return Math.max(0, z);
}

/** Where the line w1·x1 + w2·x2 + b = 0 crosses the unit square, or null if it misses. */
export function lineInSquare(w1: number, w2: number, b: number): [number, number][] | null {
  const pts: [number, number][] = [];
  const add = (p: [number, number]) => {
    if (p[0] < -1e-9 || p[0] > 1 + 1e-9 || p[1] < -1e-9 || p[1] > 1 + 1e-9) return;
    if (!pts.some((q) => Math.abs(q[0] - p[0]) < 1e-6 && Math.abs(q[1] - p[1]) < 1e-6)) pts.push(p);
  };
  if (w2 !== 0) for (const x1 of [0, 1]) add([x1, -(w1 * x1 + b) / w2]);
  if (w1 !== 0) for (const x2 of [0, 1]) add([-(w2 * x2 + b) / w1, x2]);
  return pts.length >= 2 ? [pts[0], pts[1]] : null;
}

const ACTS = [
  { value: "step", label: "Step" },
  { value: "sigmoid", label: "Sigmoid" },
  { value: "relu", label: "ReLU" },
] as const;
const PRESETS = [
  { name: "AND gate", w1: 2, w2: 2, b: -3 },
  { name: "OR gate", w1: 2, w2: 2, b: -1 },
];
const SIZE = 240;
const CELLS = 24;
const f2 = (n: number) => (Math.abs(n) < 0.005 ? "0.00" : n.toFixed(2));

export default function Neuron() {
  const [x1, setX1] = useState(0.7);
  const [x2, setX2] = useState(0.4);
  const [w1, setW1] = useState(1.5);
  const [w2, setW2] = useState(-1);
  const [b, setB] = useState(-0.2);
  const [act, setAct] = useState<Activation>("step");
  const z = weightedSum(x1, x2, w1, w2, b);
  const out = activate(z, act);

  const cells: { i: number; j: number; v: number }[] = [];
  for (let i = 0; i < CELLS; i++)
    for (let j = 0; j < CELLS; j++) cells.push({ i, j, v: activate(weightedSum((i + 0.5) / CELLS, (j + 0.5) / CELLS, w1, w2, b), act) });
  const top = act === "relu" ? Math.max(1e-9, ...cells.map((c) => c.v)) : 1;
  const line = lineInSquare(w1, w2, b);
  const px = (v: number) => v * SIZE;
  const py = (v: number) => (1 - v) * SIZE;
  const cell = SIZE / CELLS;

  const preset = (p: (typeof PRESETS)[number]) => {
    setW1(p.w1);
    setW2(p.w2);
    setB(p.b);
    setAct("step");
  };

  return (
    <Lab
      controls={
        <>
          <Slider label="Input x1" value={x1} min={0} max={1} step={0.01} onChange={setX1} format={f2} />
          <Slider label="Input x2" value={x2} min={0} max={1} step={0.01} onChange={setX2} format={f2} />
          <Slider label="Weight w1" value={w1} min={-3} max={3} step={0.1} onChange={setW1} format={(v) => v.toFixed(1)} hint="How much x1 matters, and in which direction." />
          <Slider label="Weight w2" value={w2} min={-3} max={3} step={0.1} onChange={setW2} format={(v) => v.toFixed(1)} />
          <Slider label="Bias b" value={b} min={-3} max={3} step={0.1} onChange={setB} format={(v) => v.toFixed(1)} hint="Slides the line without turning it." />
          <Choice label="Activation" value={act} options={ACTS} onChange={setAct} />
          <fieldset>
            <legend className="text-sm font-medium">Presets</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {PRESETS.map((p) => (
                <button key={p.name} type="button" onClick={() => preset(p)} className="min-h-11 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-medium hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900">
                  {p.name}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-2">
        <Readout label="Weighted sum z" value={f2(z)} note={`${w1.toFixed(1)} × ${f2(x1)} + ${w2.toFixed(1)} × ${f2(x2)} + ${b.toFixed(1)}`} />
        <Readout label="Output" value={f2(out)} note={act === "step" ? "1 if z ≥ 0, else 0" : act === "sigmoid" ? "1 ÷ (1 + e^(−z)), between 0 and 1" : "z if z > 0, else 0"} tone={out > 0.5 ? "good" : "plain"} />
      </div>
      <div className="mt-4 flex flex-col items-center gap-2 sm:flex-row sm:items-start sm:gap-5">
        <svg viewBox={`-24 -8 ${SIZE + 32} ${SIZE + 32}`} className="w-full max-w-72 shrink-0" aria-hidden>
          {cells.map((c) => (
            <rect key={`${c.i}-${c.j}`} x={c.i * cell} y={(CELLS - 1 - c.j) * cell} width={cell + 0.5} height={cell + 0.5} className="fill-brand-700 dark:fill-brand-300" fillOpacity={0.08 + 0.6 * (c.v / top)} />
          ))}
          <rect x={0} y={0} width={SIZE} height={SIZE} fill="none" className="stroke-zinc-400" />
          {line && <line x1={px(line[0][0])} y1={py(line[0][1])} x2={px(line[1][0])} y2={py(line[1][1])} className="stroke-zinc-900 dark:stroke-white" strokeWidth={2.5} strokeDasharray="6 4" />}
          {[0, 1].flatMap((a) => [0, 1].map((c) => <circle key={`${a}${c}`} cx={px(a)} cy={py(c)} r={4} className="fill-zinc-500" />))}
          <circle cx={px(x1)} cy={py(x2)} r={8} className="fill-white stroke-zinc-900 dark:fill-zinc-900 dark:stroke-white" strokeWidth={2.5} />
          <text x={SIZE / 2} y={SIZE + 20} textAnchor="middle" className="fill-zinc-600 text-[12px] dark:fill-zinc-400">x1 →</text>
          <text x={-10} y={SIZE / 2} textAnchor="middle" className="fill-zinc-600 text-[12px] dark:fill-zinc-400" transform={`rotate(-90 -10 ${SIZE / 2})`}>x2 →</text>
          <text x={-6} y={SIZE + 4} textAnchor="end" className="fill-zinc-500 text-[10px]">0</text>
          <text x={SIZE} y={SIZE + 20} textAnchor="end" className="fill-zinc-500 text-[10px]">1</text>
        </svg>
        <div className="text-sm leading-6">
          <p>Darker squares are inputs where the neuron gives a bigger output. The dashed line is where z = 0: {line ? "one side says yes, the other says no." : "right now it misses the square, so every input lands on the same side."}</p>
          <p className="mt-2">The ring is your input ({f2(x1)}, {f2(x2)}). It sits on the {z >= 0 ? "yes" : "no"} side. The four grey dots are the corners (0,0), (1,0), (0,1) and (1,1); try a preset and see which corners end up on the yes side.</p>
        </div>
      </div>
    </Lab>
  );
}
