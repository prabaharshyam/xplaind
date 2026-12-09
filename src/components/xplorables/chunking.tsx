"use client";
// XP-1: split a made-up leave policy into chunks by size and overlap; see repeated words and sentences cut in half.
import { useId, useState } from "react";
import { Choice, Lab, Readout, Slider } from "./kit";

const POLICY = `Every full-time employee gets 18 days of paid earned leave in a calendar year. Earned leave is added at 1.5 days at the end of each month you work.

You may carry forward up to 30 days of unused earned leave into the next year. Anything above 30 days lapses on 31 December and cannot be paid out.

Casual leave is 8 days a year and is meant for short personal needs. You cannot take more than 3 days of casual leave in a row.

Sick leave is 10 days a year. If you are on sick leave for more than 2 days in a row, share a doctor's note with your manager when you return.

Apply for planned leave at least 7 days in advance on the HR portal. For festivals like Diwali, Eid, Onam or Pongal, apply 15 days ahead so your team can plan cover.`;

export type Chunk = { words: string[]; overlap: number; cut: boolean };

const endsSentence = (w: string) => /[.?!]["')]?$/.test(w);

/** Fixed-size word chunks; each new chunk starts `overlap` words before the previous one ended. */
export function chunkByWords(text: string, size: number, overlap: number): Chunk[] {
  const words = text.split(/\s+/).filter(Boolean);
  const step = Math.max(1, size - overlap);
  const out: Chunk[] = [];
  for (let start = 0; start < words.length; start += step) {
    const part = words.slice(start, start + size);
    out.push({ words: part, overlap: start === 0 ? 0 : Math.min(overlap, part.length), cut: !endsSentence(part[part.length - 1]) });
    if (start + size >= words.length) break;
  }
  return out;
}

export function chunkByParagraph(text: string): Chunk[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.split(/\s+/).filter(Boolean))
    .filter((w) => w.length > 0)
    .map((w) => ({ words: w, overlap: 0, cut: !endsSentence(w[w.length - 1]) }));
}

const COLOURS = ["bg-brand-100 dark:bg-brand-900", "bg-amber-100 dark:bg-amber-900/50", "bg-sky-100 dark:bg-sky-900/50", "bg-violet-100 dark:bg-violet-900/50"];

export default function Chunking() {
  const id = useId();
  const [text, setText] = useState(POLICY);
  const [size, setSize] = useState(40);
  const [overlapPct, setOverlapPct] = useState(10);
  const [mode, setMode] = useState<"words" | "paragraph">("words");
  const overlap = Math.round((size * overlapPct) / 100);
  const chunks = mode === "words" ? chunkByWords(text, size, overlap) : chunkByParagraph(text);
  const cuts = chunks.filter((c) => c.cut).length;
  const repeated = chunks.reduce((s, c) => s + c.overlap, 0);

  return (
    <Lab
      controls={
        <>
          <div>
            <label htmlFor={id} className="text-sm font-medium">
              Document
            </label>
            <textarea id={id} value={text} onChange={(e) => setText(e.target.value)} rows={8} className="mt-1 w-full rounded-2xl border border-zinc-200 bg-white p-3 text-sm leading-6 focus-visible:outline-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900" />
          </div>
          <Choice label="Split by" value={mode} options={[{ value: "words", label: "Word count" }, { value: "paragraph", label: "Paragraph" }]} onChange={setMode} />
          {mode === "words" && (
            <>
              <Slider label="Chunk size" value={size} min={20} max={150} step={5} onChange={setSize} format={(v) => `${v} words`} />
              <Slider label="Overlap" value={overlapPct} min={0} max={50} step={5} onChange={setOverlapPct} format={(v) => `${v}% (${Math.round((size * v) / 100)} words)`} hint="Words repeated from the end of the previous chunk." />
            </>
          )}
        </>
      }
    >
      <div className="grid gap-2 sm:grid-cols-3">
        <Readout label="Chunks" value={String(chunks.length)} />
        <Readout label="Cut mid-sentence" value={`${cuts} of ${chunks.length}`} tone={cuts > 0 ? "warn" : "good"} />
        <Readout label="Words repeated" value={String(repeated)} note="from overlap" />
      </div>
      <ol className="mt-4 flex flex-col gap-2">
        {chunks.map((c, i) => (
          <li key={i} className={`rounded-2xl p-3 text-sm leading-6 ${COLOURS[i % COLOURS.length]}`}>
            <p className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span>Chunk {i + 1}, {c.words.length} words</span>
              {c.cut && <span className="rounded-full bg-rose-700 px-2 py-0.5 text-white dark:bg-rose-300 dark:text-rose-950">Cuts a sentence</span>}
            </p>
            <p className="break-words">
              {c.overlap > 0 && <mark className="rounded-sm bg-zinc-900/15 px-0.5 text-inherit underline decoration-dotted dark:bg-white/20">{c.words.slice(0, c.overlap).join(" ")}</mark>} {c.words.slice(c.overlap).join(" ")}
              {c.cut && <span aria-hidden className="font-semibold text-rose-700 dark:text-rose-300"> …</span>}
            </p>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm leading-6">
        Small chunks lose the context around a fact: &ldquo;You cannot take more than 3 days&rdquo; means little without &ldquo;casual leave&rdquo;. Overlap (the shaded words) repeats a little text so a fact on a boundary still lands whole in one chunk.
      </p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">The leave policy is made up to show the idea.</p>
    </Lab>
  );
}
