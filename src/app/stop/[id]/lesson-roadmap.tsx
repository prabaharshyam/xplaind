"use client";

import { FocusTimer } from "@/components/focus-timer";
import { FocusMode } from "./focus-mode";
import Link from "next/link";
import { type ReactNode, createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { muted, pressCard } from "@/components/ui";
import { lastRoadmap, markReturn } from "@/lib/browser/roadmap-return";
import { useContentLocked } from "@/components/account/content-gate";
import { ProTag } from "@/components/pro-tag";
import { type OutlineStage, PathLessons } from "./path-lessons";
import { TopicStatus } from "@/components/roadmap/topic-status";

/** A roadmap this lesson is on: its name, page and lesson order. */
export type LessonRoadmap = { id: string; name: string; href: string; lessons: string[]; stages: OutlineStage[]; crumbs?: { href: string; label: string }[] };

const noop = () => () => {};

type Ctx = { roadmap: LessonRoadmap | null; titles: Record<string, string>; levels: Record<string, string>; current: string };
const RoadmapContext = createContext<Ctx>({ roadmap: null, titles: {}, levels: {}, current: "" });

/**
 * RM-16: a lesson can sit on several roadmaps. It follows the one the learner opened it from in this
 * visit (back link, lesson list, previous and next); otherwise its first roadmap, which is also what the
 * server renders, so search engines and first paints see a stable page.
 */
export function LessonRoadmapProvider({ roadmaps, titles, levels, current, children }: { roadmaps: LessonRoadmap[]; titles: Record<string, string>; levels: Record<string, string>; current: string; children: ReactNode }) {
  // Read after hydration only: the server and the first paint use the first roadmap.
  const last = useSyncExternalStore(noop, lastRoadmap, () => null);
  const roadmap = roadmaps.find((r) => r.id === last) ?? roadmaps[0] ?? null;
  return <RoadmapContext.Provider value={{ roadmap, titles, levels, current }}>{children}</RoadmapContext.Provider>;
}

/** The first link of the breadcrumb: back to the roadmap, where the learner left it. */
export function RoadmapCrumbs() {
  const { roadmap } = useContext(RoadmapContext);
  if (!roadmap)
    return (
      <Link href="/paths" className="underline underline-offset-2">
        Paths
      </Link>
    );
  const back = () => markReturn(roadmap.id);
  if (roadmap.crumbs?.length)
    return (
      <>
        {roadmap.crumbs.map((c, i) => (
          <span key={c.href}>
            {i > 0 && <span> / </span>}
            <Link href={c.href} onClick={i === 0 ? back : undefined} className="underline underline-offset-2">
              {c.label}
            </Link>
          </span>
        ))}
      </>
    );
  return (
    <Link href={roadmap.href} onClick={back} className="underline underline-offset-2">
      ← {roadmap.name} roadmap
    </Link>
  );
}

/** Every lesson on the roadmap, by stage, with ticks for the ones done. Closed until the learner opens it (owner, 2026-12-21). */
export function RoadmapLessons({ open }: { open?: boolean }) {
  const { roadmap, titles, levels, current } = useContext(RoadmapContext);
  if (!roadmap) return null;
  return <PathLessons key={roadmap.id} pathName={roadmap.name} stages={roadmap.stages} titles={titles} levels={levels} current={current} defaultOpen={open ?? false} />;
}

/** Previous and next topic on the roadmap, and the way back to it. */
export function RoadmapPrevNext() {
  const { roadmap, titles, levels, current } = useContext(RoadmapContext);
  if (!roadmap) return null;
  const at = roadmap.lessons.indexOf(current);
  const prev = at > 0 ? roadmap.lessons[at - 1] : null;
  const next = at >= 0 && at < roadmap.lessons.length - 1 ? roadmap.lessons[at + 1] : null;
  const card = `rounded-2xl border border-zinc-200 p-4 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900 ${pressCard}`;
  return (
    <nav aria-label={`Lessons on the ${roadmap.name} roadmap`} className="mt-12">
      <div className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={`/stop/${prev}`} className={card}>
            <span className={`block text-sm ${muted}`}>← Previous topic</span>
            <span className="font-medium">{titles[prev]}</span> <ProTag id={prev} level={levels[prev]} />
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={`/stop/${next}`} className={`${card} text-right`}>
            <span className={`block text-sm ${muted}`}>Next topic on this roadmap →</span>
            <span className="font-medium">{titles[next]}</span> <ProTag id={next} level={levels[next]} />
          </Link>
        )}
      </div>
      <p className="mt-3 text-center text-sm">
        <Link href={roadmap.href} onClick={() => markReturn(roadmap.id)} className="inline-flex min-h-11 items-center font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
          ← Back to the {roadmap.name} roadmap
        </Link>
      </p>
    </nav>
  );
}

/**
 * RS-3 (2026-12-09, owner: "Something is not feeling we are a great platform"; after the Fanout comparison): the
 * lesson bar, on every screen. Previous and next lesson on the roadmap, where this lesson sits, and Learning, Done
 * and Skip, so the next step is always one tap away. Glass, floating at the bottom.
 * VC-2: it stays out of the way until the reader starts to scroll, so the first screen shows the lesson and not a bar
 * over its first lines. Keyboard focus inside it, focus mode and a running focus timer show it straight away.
 * A visitor who cannot read the lesson yet has nothing to mark, so they get where they are and the way on instead.
 */
export function LessonBar({ stopId, title }: { stopId: string; title: string }) {
  const { roadmap, titles, current } = useContext(RoadmapContext);
  const locked = useContentLocked();
  const at = roadmap ? roadmap.lessons.indexOf(current) : -1;
  const prev = roadmap && at > 0 ? roadmap.lessons[at - 1] : null;
  const next = roadmap && at >= 0 && at < roadmap.lessons.length - 1 ? roadmap.lessons[at + 1] : null;
  const started = useStartedReading();
  const step = "grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-100 hover:bg-zinc-900/5 active:scale-95 active:bg-zinc-900/10 focus-visible:outline-2 focus-visible:outline-brand-700 dark:hover:bg-white/10 dark:active:bg-white/15";
  return (
    <div data-idle={!started || undefined} className="lx-trackbar xp-glass-strong fixed inset-x-1 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-30 rounded-3xl px-1 py-1.5 sm:inset-x-auto sm:px-2 sm:left-1/2 sm:-translate-x-1/2 print:hidden">
      <div className="flex items-center justify-between sm:justify-start sm:gap-2 [&_[role=group]]:flex-nowrap [&_[role=group]]:gap-1 max-sm:[&_[role=group]_button]:gap-1 max-sm:[&_[role=group]_button]:px-1.5 max-[359px]:[&_[role=group]_svg]:hidden">
        {prev ? (
          <Link href={`/stop/${prev}`} aria-label={`Previous topic: ${titles[prev] ?? prev}`} className={step}>
            <Chevron back />
          </Link>
        ) : (
          <span className="size-11 shrink-0" aria-hidden />
        )}
        {roadmap && at >= 0 && (
          <span className={`px-1 text-xs text-zinc-700 dark:text-zinc-300 ${locked ? "min-w-0 truncate" : "hidden whitespace-nowrap md:inline"}`}>
            Lesson {at + 1} of {roadmap.lessons.length} · {roadmap.name}
          </span>
        )}
        {!locked && <TopicStatus stopId={stopId} title={title} size="sm" label={`Track ${title}`} />}
        {/* FM-1: focus mode sits in this bar, which stays put whether it is on or off. FM-3: wide screens only. */}
        <span aria-hidden="true" className="hidden h-6 w-px shrink-0 bg-zinc-900/10 lg:block dark:bg-white/15" />
        <FocusMode />
        <FocusTimer />
        {next ? (
          <Link href={`/stop/${next}`} aria-label={`Next topic: ${titles[next] ?? next}`} className={`${step} sm:flex sm:w-auto sm:items-center sm:gap-2 sm:bg-brand-800 sm:px-4 sm:text-sm sm:font-medium sm:text-white sm:hover:bg-brand-700 dark:sm:bg-brand-300 dark:sm:text-brand-950`}>
            <span className="hidden sm:inline">Next</span>
            <Chevron />
          </Link>
        ) : (
          <span className="size-11 shrink-0" aria-hidden />
        )}
      </div>
    </div>
  );
}

/** True once the reader has scrolled, and for good: also when a reload opens part-way down, or the page is too short to scroll. */
function useStartedReading(): boolean {
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const check = () => {
      if (window.scrollY > 40 || document.documentElement.scrollHeight <= window.innerHeight + 40) setStarted(true);
    };
    const frame = requestAnimationFrame(check);
    window.addEventListener("scroll", check, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
    };
  }, []);
  return started;
}

const Chevron = ({ back = false }: { back?: boolean }) => (
  <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={back ? "M10 3.5 5.5 8 10 12.5" : "M6 3.5 10.5 8 6 12.5"} />
  </svg>
);
