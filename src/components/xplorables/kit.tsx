"use client";
// XP-1: the shared parts every Xplorable is built from, so twenty-odd labs look like one family: a two-panel
// layout (controls, then what you see), labelled sliders, option buttons and large readouts. 44 px targets,
// visible focus, readable at 360 px.
import { type ReactNode, useId } from "react";

/** Controls on the left (top on phones), the moving picture on the right. */
export function Lab({ controls, children }: { controls: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] lg:gap-6">
      <div className="flex flex-col gap-5 rounded-2xl border border-zinc-200 bg-white p-4 md:p-5 dark:border-zinc-800 dark:bg-zinc-950">{controls}</div>
      <div className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 md:p-5 dark:border-zinc-800 dark:bg-zinc-900">{children}</div>
    </div>
  );
}

export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => String(v),
  hint,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        <output htmlFor={id} className="text-sm font-semibold text-brand-800 tabular-nums dark:text-brand-300">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-11 w-full cursor-pointer accent-brand-700 dark:accent-brand-300"
      />
      {hint && <p className="text-xs text-zinc-600 dark:text-zinc-400">{hint}</p>}
    </div>
  );
}

export function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={o.value === value}
            onClick={() => onChange(o.value)}
            className="min-h-11 rounded-full border border-zinc-200 bg-white px-3.5 text-sm font-medium hover:border-brand-700 aria-pressed:border-brand-800 aria-pressed:bg-brand-800 aria-pressed:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:aria-pressed:border-brand-300 dark:aria-pressed:bg-brand-300 dark:aria-pressed:text-brand-950"
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({ label, note, checked, onChange }: { label: string; note?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-start gap-3">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand-700 dark:accent-brand-300" />
      <span>
        <span className="text-sm font-medium">{label}</span>
        {note && <span className="block text-xs text-zinc-600 dark:text-zinc-400">{note}</span>}
      </span>
    </label>
  );
}

/** A big number with its label; tone "warn" for a result to worry about. */
export function Readout({ label, value, note, tone = "plain" }: { label: string; value: string; note?: string; tone?: "plain" | "good" | "warn" }) {
  const colour = tone === "good" ? "text-emerald-800 dark:text-emerald-300" : tone === "warn" ? "text-rose-800 dark:text-rose-300" : "text-brand-800 dark:text-brand-300";
  return (
    <div className="rounded-2xl bg-white p-3 dark:bg-zinc-950" role="status" aria-live="polite">
      <p className="text-xs text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className={`text-2xl font-semibold tracking-tight tabular-nums ${colour}`}>{value}</p>
      {note && <p className="text-xs text-zinc-600 dark:text-zinc-400">{note}</p>}
    </div>
  );
}

/** A horizontal bar for a share from 0 to 1, with its label and value. */
export function Bar({ label, share, value, highlight = false }: { label: string; share: number; value: string; highlight?: boolean }) {
  return (
    <div className="grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_auto] items-center gap-2 text-sm">
      <span className={`truncate ${highlight ? "font-semibold" : ""}`}>{label}</span>
      <span className="h-3 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
        <span className={`block h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${highlight ? "bg-brand-800 dark:bg-brand-300" : "bg-brand-400 dark:bg-brand-600"}`} style={{ width: `${Math.max(0, Math.min(1, share)) * 100}%` }} />
      </span>
      <span className="w-14 text-right tabular-nums">{value}</span>
    </div>
  );
}

/** GL-1: whole US dollars, "$1,234". */
export const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
