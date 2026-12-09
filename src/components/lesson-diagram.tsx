// DG-1: the lesson diagram kinds beside the ```flow flowchart (compare, layers, stat, beforeafter, cycle), drawn on
// the server as plain HTML so each one restacks on a phone. No browser JavaScript.
import type { ReactNode } from "react";
import { type Block, type BlockKind, parseBlock } from "@/lib/diagram/blocks";

// The lesson text styles lists, paragraphs and tables inside it (PROSE in lesson-view); a diagram undoes that.
const FRAME = "not-prose my-6 [overflow-wrap:break-word] [&_ol]:list-none! [&_ol]:pl-0! [&_ul]:list-none! [&_ul]:pl-0! [&_li]:mt-0! [&_p]:mt-0! [&_table]:table! [&_td]:border-0! [&_th]:border-0! [&_th]:bg-transparent! rounded-2xl border border-zinc-200 bg-white p-4 md:p-6 dark:border-zinc-800 dark:bg-zinc-950";

/** The shared frame: a title, the drawing, and the one-line takeaway under it. */
export function DiagramFrame({ title, takeaway, label, children }: { title?: string; takeaway?: string; label: string; children: ReactNode }) {
  return (
    <figure className={FRAME} aria-label={title ? `${label}: ${title}` : label}>
      {title && <p className="mb-4 text-sm font-semibold text-zinc-800 dark:text-zinc-200">{title}</p>}
      {children}
      {takeaway && (
        <figcaption className="mt-5 flex gap-2 border-t border-dashed border-brand-300 pt-3 text-sm leading-6 font-medium text-brand-800 dark:border-brand-800 dark:text-brand-200">
          <Arrow className="mt-1 size-4 shrink-0" />
          {takeaway}
        </figcaption>
      )}
    </figure>
  );
}

function Arrow({ className, down = false }: { className?: string; down?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={down ? "M8 2.5v11M3.5 9 8 13.5 12.5 9" : "M2.5 8h11M9 3.5 13.5 8 9 12.5"} />
    </svg>
  );
}

function CompareView({ b }: { b: Extract<Block, { kind: "compare" }> }) {
  return (
    <>
      <div className="hidden sm:block">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b-2 border-brand-700 dark:border-brand-300">
            {b.columns.map((c, i) => (
              <th key={i} scope="col" className={`px-3 py-2 text-left font-semibold text-brand-900 dark:text-brand-100 ${i ? "" : "w-1/4"}`}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {b.rows.map((r, i) => (
            <tr key={i} className="border-b border-zinc-200 last:border-0 dark:border-zinc-800">
              {r.map((c, k) =>
                k === 0 ? (
                  <th key={k} scope="row" className="px-3 py-2.5 text-left align-top font-semibold">
                    {c}
                  </th>
                ) : (
                  <td key={k} className="px-3 py-2.5 align-top leading-6 text-zinc-700 dark:text-zinc-300">
                    {c}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <ul className="flex flex-col gap-3 sm:hidden">
        {b.rows.map((r, i) => (
          <li key={i} className="rounded-2xl bg-zinc-50 p-3 dark:bg-zinc-900">
            <p className="font-semibold">{r[0]}</p>
            <dl className="mt-1 flex flex-col gap-1 text-sm">
              {r.slice(1).map((c, k) => (
                <div key={k} className="flex gap-2">
                  <dt className="w-2/5 shrink-0 text-brand-800 dark:text-brand-300">{b.columns[k + 1]}</dt>
                  <dd className="min-w-0 text-zinc-700 dark:text-zinc-300">{c}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function LayersView({ b }: { b: Extract<Block, { kind: "layers" }> }) {
  return (
    <ol className="flex flex-col gap-1.5">
      {b.layers.map((l, i) => (
        <li
          key={i}
          className={`flex flex-col gap-0.5 rounded-2xl border px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 ${
            l.focus ? "border-brand-800 bg-brand-800 text-white dark:border-brand-300 dark:bg-brand-300 dark:text-brand-950" : "border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900"
          }`}
        >
          <span className="font-semibold">
            {l.label}
            {l.focus && <span className="sr-only"> (this lesson)</span>}
          </span>
          {l.note && <span className={`text-sm sm:text-right ${l.focus ? "text-white/85 dark:text-brand-950/80" : "text-zinc-600 dark:text-zinc-400"}`}>{l.note}</span>}
        </li>
      ))}
    </ol>
  );
}

function StatView({ b }: { b: Extract<Block, { kind: "stat" }> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(13rem,1fr)] sm:items-center sm:gap-8">
      <p>
        <span className={`block font-semibold tracking-tight text-brand-800 tabular-nums dark:text-brand-300 ${b.value.length > 9 ? "text-4xl md:text-5xl" : "text-5xl md:text-6xl"}`}>{b.value}</span>
        {b.label && <span className="mt-1 block text-sm text-zinc-600 dark:text-zinc-400">{b.label}</span>}
      </p>
      {b.parts.length > 0 && (
        <dl className="grid gap-2 sm:border-l sm:border-dashed sm:border-brand-300 sm:pl-8 dark:sm:border-brand-800">
          {b.parts.map((p, i) => (
            <div key={i} className="flex items-baseline justify-between gap-4 border-b border-zinc-100 pb-2 last:border-0 dark:border-zinc-900">
              <dt className="text-sm text-zinc-700 dark:text-zinc-300">{p.label}</dt>
              {p.note && <dd className="font-semibold tabular-nums">{p.note}</dd>}
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

function Side({ heading, items, after }: { heading: string; items: string[]; after: boolean }) {
  return (
    <div className={`rounded-2xl p-4 ${after ? "bg-brand-50 dark:bg-brand-950" : "bg-zinc-100 dark:bg-zinc-900"}`}>
      <p className={`text-xs font-semibold ${after ? "text-brand-800 dark:text-brand-300" : "text-zinc-600 dark:text-zinc-400"}`}>{after ? "After" : "Before"}</p>
      <p className="mt-0.5! font-semibold">{heading}</p>
      <ul className="mt-2! flex flex-col gap-1.5 text-sm leading-6">
        {items.map((x, i) => (
          <li key={i} className="flex gap-2">
            <span aria-hidden className={`mt-2.5 size-1.5 shrink-0 rounded-full ${after ? "bg-brand-700 dark:bg-brand-300" : "bg-zinc-400"}`} />
            {x}
          </li>
        ))}
      </ul>
    </div>
  );
}

function BeforeAfterView({ b }: { b: Extract<Block, { kind: "beforeafter" }> }) {
  return (
    <div className="grid items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-4">
      <Side {...b.before} after={false} />
      <span className="flex justify-center text-brand-700 dark:text-brand-300">
        <Arrow className="hidden size-6 sm:block" />
        <Arrow down className="size-6 sm:hidden" />
      </span>
      <Side {...b.after} after />
    </div>
  );
}

function CycleView({ b }: { b: Extract<Block, { kind: "cycle" }> }) {
  const n = b.steps.length;
  const pos = b.steps.map((_, i) => {
    const a = (-90 + (i * 360) / n) * (Math.PI / 180);
    return { left: 50 + 37 * Math.cos(a), top: 50 + 38 * Math.sin(a) };
  });
  const box = (s: (typeof b.steps)[number], i: number) => (
    <>
      <span className="text-xs font-semibold text-brand-800 dark:text-brand-300">{i + 1}</span>
      <span className="block font-semibold leading-5">{s.label}</span>
      {s.note && <span className="mt-0.5 block text-xs leading-4 text-zinc-600 dark:text-zinc-400">{s.note}</span>}
    </>
  );
  return (
    <>
      <div className="relative mx-auto hidden aspect-[6/5] w-full max-w-xl sm:block">
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full text-brand-400 dark:text-brand-700">
          <ellipse cx="50" cy="50" rx="37" ry="38" fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        </svg>
        {b.center && (
          <p className="absolute top-1/2 left-1/2 w-40 -translate-x-1/2 -translate-y-1/2 text-center text-sm font-semibold text-brand-800 dark:text-brand-300">↻ {b.center}</p>
        )}
        <ol>
          {b.steps.map((s, i) => (
            <li
              key={i}
              style={{ left: `${pos[i].left}%`, top: `${pos[i].top}%` }}
              className="absolute w-40 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-zinc-200 bg-white p-3 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              {box(s, i)}
            </li>
          ))}
        </ol>
      </div>
      <ol className="sm:hidden">
        {b.steps.map((s, i) => (
          <li key={i}>
            <div className="rounded-2xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">{box(s, i)}</div>
            <span className="flex justify-center py-1 text-brand-700 dark:text-brand-300">
              <Arrow down className="size-4" />
            </span>
          </li>
        ))}
        <li className="text-center text-sm font-medium text-brand-800 dark:text-brand-300">↻ Back to {b.steps[0].label}{b.center ? `: ${b.center}` : ""}</li>
      </ol>
    </>
  );
}

const LABEL: Record<BlockKind, string> = { compare: "Comparison", layers: "Layers", stat: "Key number", beforeafter: "Before and after", cycle: "Loop" };

export function LessonDiagram({ kind, source }: { kind: BlockKind; source: string }) {
  let b: Block;
  try {
    b = parseBlock(kind, source);
  } catch {
    // content:validate stops a bad diagram before release; never break the page over one.
    return <pre className="whitespace-pre-wrap">{source}</pre>;
  }
  return (
    <DiagramFrame title={b.title} takeaway={b.takeaway} label={LABEL[kind]}>
      {b.kind === "compare" && <CompareView b={b} />}
      {b.kind === "layers" && <LayersView b={b} />}
      {b.kind === "stat" && <StatView b={b} />}
      {b.kind === "beforeafter" && <BeforeAfterView b={b} />}
      {b.kind === "cycle" && <CycleView b={b} />}
    </DiagramFrame>
  );
}
