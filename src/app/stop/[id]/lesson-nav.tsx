"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/art/icons";
import type { IconName } from "@/lib/themes";
import { useParts } from "@/lib/browser/hooks";
import { partsOf } from "@/lib/roadmap/parts";
import { pressCard } from "@/components/ui";
import { StickyFit } from "@/components/sticky-fit";

/** `part` is the lesson part's index (LS-6); `optional` puts the link in the outline's Optional group (LS-7). */
export type SectionLink = { id: string; title: string; icon: IconName; part?: number; optional?: boolean };

/** The sections the learner has reached or scrolled past, and the one at the reading line. */
function useSectionsRead(sections: SectionLink[]) {
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    // A section counts as read once the learner has scrolled to or past it, so every section above the
    // reading line is ticked, even when they jumped or scrolled fast. (Watching only the sections on
    // screen missed any that went by between two frames.) A tick is never taken back.
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.5;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      let now: string | null = null;
      const passed: string[] = [];
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        if (atEnd || el.getBoundingClientRect().top <= line) {
          passed.push(s.id);
          now = s.id;
        }
      }
      if (now) setCurrent(now);
      setSeen((prev) => (passed.every((id) => prev.has(id)) ? prev : new Set([...prev, ...passed])));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  return { seen, current };
}

/**
 * RM-15: "On this page", sticky in the LEFT column on big screens (owner request, 7 Nov 2026), so a
 * learner jumps straight to a section instead of scrolling. Every section the learner has reached or scrolled
 * past gets a tick. Phone: a slim reading bar under the header.
 */
export function LessonNav({ stopId, sections, course }: { stopId: string; sections: SectionLink[]; course?: React.ReactNode }) {
  const { seen, current } = useSectionsRead(sections);
  const percent = sections.length ? Math.round((seen.size / sections.length) * 100) : 0;
  // LS-6 and LS-7: the outline counts the lesson's parts the learner marked done, not every block scrolled past.
  const partCount = sections.filter((s) => s.part !== undefined).length;
  const parts = partsOf(useParts(), stopId, partCount);
  const core = sections.filter((s) => !s.optional);
  const extras = sections.filter((s) => s.optional);
  const shown = partCount ? Math.round((parts.done.length / partCount) * 100) : percent;
  const item = (s: SectionLink) => {
    const done = s.part !== undefined ? parts.done.includes(s.part) : seen.has(s.id);
    const next = s.part !== undefined && s.part === parts.current && parts.done.length > 0;
    return (
      <li key={s.id}>
        <a
          href={`#${s.id}`}
          aria-current={current === s.id ? "location" : undefined}
          className={`flex items-center gap-2 rounded-2xl px-2 py-1.5 hover:bg-zinc-100 dark:hover:bg-zinc-900 ${pressCard} ${current === s.id ? "bg-zinc-100 font-medium dark:bg-zinc-900" : ""} ${s.optional ? "text-zinc-600 dark:text-zinc-400" : ""}`}
        >
          <span
            className={`grid size-5 shrink-0 place-items-center rounded-full ${done ? "bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950" : next ? "ring-[1.5px] ring-brand-700 ring-inset text-brand-800 dark:ring-brand-300 dark:text-brand-300" : "border border-zinc-300 text-zinc-600 dark:text-zinc-400 dark:border-zinc-600"}`}
          >
            {/* VC-2: the lesson's parts are numbered, so "0 of 5 parts done" above counts rows the reader can see. */}
            {done ? <Icon name="check" size={11} strokeWidth={2.5} /> : s.part !== undefined ? <span aria-hidden="true" className="font-mono text-[0.6875rem] leading-none">{s.part + 1}</span> : <Icon name={s.icon} size={11} />}
          </span>
          {s.title}
          {done && <span className="sr-only">{s.part !== undefined ? " (done)" : " (read)"}</span>}
        </a>
      </li>
    );
  };

  return (
    <>
      <div className="sticky top-16 md:top-[4.25rem] z-30 -mx-4 h-1 bg-zinc-200 lg:hidden dark:bg-zinc-800" aria-hidden="true">
        <div className="h-full bg-brand-700 transition-[width] duration-500 dark:bg-brand-300" style={{ width: `${percent}%` }} />
      </div>
      <div className="hidden lg:block lg:h-full lg:pt-10">
        {/* AQ-10: no scrollbar of its own; if the outline is taller than the window it scrolls with the page. */}
        <StickyFit top={80} className="top-20 flex flex-col gap-4 pb-4">
          {/* RS-3: the roadmap's lessons first, like a course sidebar, then this lesson's sections. */}
          {course}
          <nav aria-label="On this page" className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
            <p className="text-sm font-semibold">On this page</p>
            <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
              {partCount ? `${parts.done.length} of ${partCount} parts done` : `${seen.size} of ${sections.length} sections read`}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden="true">
              <div className="h-full bg-brand-700 transition-[width] duration-500 dark:bg-brand-300" style={{ width: `${shown}%` }} />
            </div>
            <ol className="mt-3 flex flex-col gap-1 text-sm">{core.map(item)}</ol>
            {extras.length > 0 && (
              <>
                <p className="mt-4 px-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">Optional</p>
                <ol className="mt-1 flex flex-col gap-1 text-sm">{extras.map(item)}</ol>
              </>
            )}
          </nav>
        </StickyFit>
      </div>
    </>
  );
}
