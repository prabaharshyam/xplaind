"use client";
// XP-1: two arrows from the origin; the angle between them, their dot product and cosine similarity update live.
import { useState } from "react";
import { Lab, Readout, Slider } from "./kit";

export const toVec = (deg: number, len: number) => {
  const r = (deg * Math.PI) / 180;
  return { x: len * Math.cos(r), y: len * Math.sin(r) };
};

export const dot = (a: { x: number; y: number }, b: { x: number; y: number }) => a.x * b.x + a.y * b.y;

export function cosine(a: { x: number; y: number }, b: { x: number; y: number }) {
  return dot(a, b) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y));
}

/** Smallest angle between two directions, 0 to 180 degrees. */
export const angleBetween = (degA: number, degB: number) => {
  const d = Math.abs(degA - degB) % 360;
  return d > 180 ? 360 - d : d;
};

export function verdict(cos: number) {
  if (cos > 0.8) return "very similar";
  if (cos > 0.3) return "somewhat similar";
  if (cos > -0.3) return "unrelated";
  if (cos > -0.8) return "somewhat opposite";
  return "opposite";
}

const S = 20; // pixels per unit in the drawing

function Arrow({ v, cls, label }: { v: { x: number; y: number }; cls: string; label: string }) {
  const x = v.x * S;
  const y = -v.y * S;
  const a = Math.atan2(y, x);
  const head = (d: number) => `${x - 6 * Math.cos(a + d)},${y - 6 * Math.sin(a + d)}`;
  return (
    <g className={cls}>
      <line x1={0} y1={0} x2={x} y2={y} strokeWidth={2.5} className="stroke-current" />
      <polygon points={`${x},${y} ${head(0.45)} ${head(-0.45)}`} className="fill-current" />
      <text x={x * 1.12} y={y * 1.12 + 4} textAnchor="middle" fontSize={11} fontWeight={700} className="fill-current">
        {label}
      </text>
    </g>
  );
}

export default function Similarity() {
  const [angA, setAngA] = useState(30);
  const [lenA, setLenA] = useState(2);
  const [angB, setAngB] = useState(75);
  const [lenB, setLenB] = useState(1.5);
  const a = toVec(angA, lenA);
  const b = toVec(angB, lenB);
  const cos = cosine(a, b);
  const shown = Math.abs(cos) < 0.005 ? 0 : cos;
  const tone = cos > 0.8 ? "good" : cos < -0.3 ? "warn" : "plain";
  const grid = [-3, -2, -1, 1, 2, 3];

  return (
    <Lab
      controls={
        <>
          <Slider label="Arrow A direction" value={angA} min={0} max={360} step={5} onChange={setAngA} format={(v) => `${v}°`} />
          <Slider label="Arrow A length" value={lenA} min={0.5} max={3} step={0.1} onChange={setLenA} format={(v) => v.toFixed(1)} />
          <Slider label="Arrow B direction" value={angB} min={0} max={360} step={5} onChange={setAngB} format={(v) => `${v}°`} />
          <Slider label="Arrow B length" value={lenB} min={0.5} max={3} step={0.1} onChange={setLenB} format={(v) => v.toFixed(1)} hint="Change a length and watch the cosine stay the same." />
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Readout label="Angle between" value={`${Math.round(angleBetween(angA, angB))}°`} />
        <Readout label="Dot product" value={dot(a, b).toFixed(2)} note="grows with length too" />
        <Readout label="Cosine similarity" value={shown.toFixed(2)} note={verdict(cos)} tone={tone} />
      </div>
      <svg viewBox="-75 -75 150 150" className="mx-auto mt-4 aspect-square w-full max-w-sm rounded-2xl bg-white dark:bg-zinc-950" aria-hidden>
        {grid.map((g) => (
          <g key={g} className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth={0.5}>
            <line x1={g * S} y1={-70} x2={g * S} y2={70} />
            <line x1={-70} y1={g * S} x2={70} y2={g * S} />
          </g>
        ))}
        <line x1={-70} y1={0} x2={70} y2={0} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={0.8} />
        <line x1={0} y1={-70} x2={0} y2={70} className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth={0.8} />
        <Arrow v={a} label="A" cls="text-brand-800 dark:text-brand-300" />
        <Arrow v={b} label="B" cls="text-amber-600 dark:text-amber-400" />
      </svg>
      <p className="mt-4 text-sm leading-6">
        Cosine similarity looks only at direction. Same way scores 1, right angles 0, opposite ways −1. The dot product also grows when an arrow gets longer, which is why search tools usually prefer cosine: a long document and a short one about the same thing still match.
      </p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">Real embeddings have hundreds of numbers each; the maths is the same, just with more terms to add up.</p>
    </Lab>
  );
}
