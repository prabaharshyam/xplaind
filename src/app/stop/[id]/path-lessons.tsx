"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/art/icons";
import { ProTag } from "@/components/pro-tag";
import { useProgress } from "@/lib/browser/hooks";

export type OutlineStage = { title: string; lessons: string[] };

/**
 * Every lesson on the learner's path, with ticks for the ones done on this device. AQ-10: grouped by stage, with only
 * one stage open at a time (the one holding this lesson, until the learner opens another), so the outline fits beside
 * the lesson without a scrollbar of its own.
 */
export function PathLessons({
  pathName,
  stages,
  titles,
  levels,
  current,
  defaultOpen,
}: {
  pathName: string;
  stages: OutlineStage[];
  titles: Record<string, string>;
  /** PAY-23: each lesson's level, for the Pro mark. */
  levels: Record<string, string>;
  current: string;
  defaultOpen: boolean;
}) {
  const { stops } = useProgress();
  const isDone = (id: string) => stops[id]?.status === "done";
  const all = stages.flatMap((s) => s.lessons);
  const done = all.filter(isDone).length;
  const here = Math.max(0, stages.findIndex((s) => s.lessons.includes(current)));
  const [open, setOpen] = useState(here);
  // Lessons keep their number on the whole path, so the first lesson of each stage carries on from the last.
  const starts = stages.map((_, i) => stages.slice(0, i).reduce((n, s) => n + s.lessons.length, 0));
  return (
    <details className="group mt-4 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800" open={defaultOpen}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold [&::-webkit-details-marker]:hidden">
        <span>
          Lessons on {pathName}
          <span className="mt-0.5 block text-xs font-normal text-zinc-600 dark:text-zinc-400">
            {done} of {all.length} done. The expert track comes after these.
          </span>
        </span>
        <span aria-hidden="true" className="transition group-open:rotate-180">
          ▾
        </span>
      </summary>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden="true">
        <div className="h-full bg-emerald-600" style={{ width: `${all.length ? (done / all.length) * 100 : 0}%` }} />
      </div>
      <ol className="mt-3 flex flex-col gap-1 text-sm">
        {stages.map((stage, si) => {
          const first = starts[si];
          const isOpen = stages.length === 1 || open === si;
          const stageDone = stage.lessons.filter(isDone).length;
          const listId = `outline-stage-${si}`;
          return (
            <li key={stage.title + si}>
              {stages.length > 1 && (
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={listId}
                  onClick={() => setOpen(isOpen ? -1 : si)}
                  className="flex min-h-11 w-full items-center justify-between gap-2 rounded-2xl px-2 py-1.5 text-left hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-brand-700 dark:hover:bg-zinc-900"
                >
                  <span className="min-w-0">
                    <span className="block font-medium">{stage.title}</span>
                    <span className="block text-xs text-zinc-600 dark:text-zinc-400">
                      {stageDone} of {stage.lessons.length} done
                    </span>
                  </span>
                  <span aria-hidden="true" className={`shrink-0 transition ${isOpen ? "rotate-180" : ""}`}>
                    ▾
                  </span>
                </button>
              )}
              {isOpen && (
                <ol id={listId} className="mt-0.5 space-y-0.5">
                  {stage.lessons.map((id, i) => {
                    const ticked = isDone(id);
                    const now = id === current;
                    return (
                      <li key={id}>
                        <Link
                          href={`/stop/${id}`}
                          aria-current={now ? "page" : undefined}
                          className={`flex items-start gap-2 rounded-2xl px-2 py-1.5 ${now ? "bg-brand-50 font-semibold text-brand-900 dark:bg-brand-950/60 dark:text-white" : "hover:bg-zinc-100 dark:hover:bg-zinc-900"}`}
                        >
                          <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-xs font-normal ${ticked ? "bg-emerald-600 text-white" : "border border-zinc-300 text-zinc-600 dark:border-zinc-600 dark:text-zinc-400"}`}>
                            {ticked ? <Icon name="check" size={11} strokeWidth={2.5} /> : first + i + 1}
                          </span>
                          <span>
                            {titles[id] ?? id} <ProTag id={id} level={levels[id]} />
                            {ticked && <span className="sr-only"> (done)</span>}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}
      </ol>
    </details>
  );
}
