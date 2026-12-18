"use client";

import { Icon } from "@/components/art/icons";
import { useParts } from "@/lib/browser/hooks";
import { markPart } from "@/lib/browser/parts-store";
import { partsOf } from "@/lib/roadmap/parts";

/**
 * LS-6: one dot a part. Filled teal is done, a teal ring is the part to read next, a grey ring is not started.
 * The dots are drawn for the eye; screen readers get the count in words.
 */
export function PartDots({ of, done, current }: { of: number; done: readonly number[]; current: number | null }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        {Array.from({ length: of }, (_, i) => (
          <span
            key={i}
            className={`size-2 rounded-full ${
              done.includes(i)
                ? "bg-brand-700 dark:bg-brand-300"
                : i === current
                  ? "ring-[1.5px] ring-brand-700 ring-inset dark:ring-brand-300"
                  : "ring-1 ring-zinc-300 ring-inset dark:ring-zinc-600"
            }`}
          />
        ))}
      </span>
      <span className="sr-only">
        {done.length} of {of} parts done
      </span>
    </span>
  );
}

/** LS-6: the lesson's parts in its header: how many there are, then "Part 2 of 5" once the learner has started. */
export function LessonPartsLine({ stopId, of }: { stopId: string; of: number }) {
  const { done, current } = partsOf(useParts(), stopId, of);
  const text = done.length === 0 ? `${of} ${of === 1 ? "part" : "parts"}` : current === null ? `All ${of} parts done` : `Part ${current + 1} of ${of}`;
  return (
    <span className="inline-flex items-center gap-2">
      <span>{text}</span>
      <PartDots of={of} done={done} current={done.length ? current : null} />
    </span>
  );
}

/**
 * LS-6 (from the grasp.study review, owner yes 2026-12-18): a full-width bar at the end of each lesson part. Marking
 * fills it quietly and brings the next part's heading into view; there is no confetti. Tapping again takes it back.
 */
export function PartDoneBar({ stopId, index, of, nextId }: { stopId: string; index: number; of: number; nextId: string }) {
  const { done } = partsOf(useParts(), stopId, of);
  const isDone = done.includes(index);
  const allDone = done.length === of;
  const onClick = () => {
    markPart(stopId, index, of);
    if (isDone) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Let the fill show first, then move on.
    window.setTimeout(() => document.getElementById(nextId)?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" }), still ? 0 : 350);
  };
  return (
    <div className="mt-8">
      <button
        type="button"
        aria-pressed={isDone}
        onClick={onClick}
        className="group relative flex min-h-14 w-full items-center overflow-hidden rounded-2xl border border-zinc-300 bg-white text-left transition-colors hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-brand-300"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 left-0 bg-brand-50 transition-[width] duration-500 ease-out motion-reduce:transition-none dark:bg-brand-950/60 ${isDone ? "w-full" : "w-0"}`}
        />
        <span
          aria-hidden="true"
          className={`relative m-1.5 grid size-11 shrink-0 place-items-center rounded-full ${isDone ? "bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950" : "bg-brand-700 text-white group-hover:bg-brand-800 dark:bg-brand-300 dark:text-brand-950"}`}
        >
          {isDone ? (
            <Icon name="check" size={18} strokeWidth={2.25} />
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          )}
        </span>
        <span className="relative flex-1 px-3 text-center font-medium">{isDone ? `Part ${index + 1} of ${of} done` : "Mark this part done"}</span>
        <span className="relative mr-4 w-11 text-right text-sm text-zinc-600 dark:text-zinc-400">{isDone ? "Undo" : ""}</span>
      </button>
      {allDone && index === of - 1 && (
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          All {of} parts done. The{" "}
          <a href="#check" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
            quick check
          </a>{" "}
          finishes the lesson.
        </p>
      )}
    </div>
  );
}
