"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import { useParts } from "@/lib/browser/hooks";
import { partsOf } from "@/lib/roadmap/parts";

/**
 * MF-1 (2026-12-18, owner: "in mobile, when I go through lessons, it feels like there is so much text, going on and
 * on"): below 1024 px a lesson shows one part at a time, and the videos and the optional extras fold into one row
 * each. Folded text stays in the page (search, find in page after opening, print), it is only hidden. Wide screens see
 * everything open, as before: every toggle here is `lg:hidden` and every fold is `max-lg:hidden`.
 */

const Chevron = ({ open }: { open: boolean }) => (
  <svg aria-hidden viewBox="0 0 16 16" className={`size-4 shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3.5 6 8 10.5 12.5 6" />
  </svg>
);

/** After the fold changes, bring the heading the learner tapped to the top, so they never land mid-page. */
function bringIntoView(id: string) {
  requestAnimationFrame(() => {
    const el = document.getElementById(id);
    if (!el || el.getBoundingClientRect().top >= 0) return;
    el.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });
}

const PartsContext = createContext<{ open: number | null; toggle: (i: number, id: string) => void; done: readonly number[] }>({ open: 0, toggle: () => {}, done: [] });

/** MF-1: which part is open. It follows the first part not marked done, and a link to a part opens it. */
export function PartsFold({ stopId, ids, children }: { stopId: string; ids: string[]; children: ReactNode }) {
  const { done, current } = partsOf(useParts(), stopId, ids.length);
  // The learner's own pick holds until the next part to read changes (they marked one done); then that part opens.
  const [pick, setPick] = useState<{ after: number | null; open: number | null } | null>(null);
  const open = pick && pick.after === current ? pick.open : current;
  const currentRef = useRef(current);
  useEffect(() => {
    currentRef.current = current;
  }, [current]);
  useEffect(() => {
    const fromHash = () => {
      const at = ids.indexOf(decodeURIComponent(location.hash.slice(1)));
      if (at >= 0) setPick({ after: currentRef.current, open: at });
    };
    const frame = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [ids]);
  const toggle = (i: number, id: string) => {
    setPick({ after: current, open: open === i ? null : i });
    bringIntoView(id);
  };
  return <PartsContext.Provider value={{ open, toggle, done }}>{children}</PartsContext.Provider>;
}

/** MF-1: one lesson part. Wide screens get the plain heading; phones get it as a button that opens the part. */
export function FoldPart({ index, id, minutes, heading, children, className }: { index: number; id: string; minutes: number; heading: ReactNode; children: ReactNode; className: string }) {
  const { open, toggle, done } = useContext(PartsContext);
  const isOpen = open === index;
  const isDone = done.includes(index);
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={className}>
      <h2 id={`${id}-h`} className="text-xl font-semibold">
        <span className="flex items-center gap-3 max-lg:hidden">{heading}</span>
        <button type="button" aria-expanded={isOpen} aria-controls={`${id}-body`} onClick={() => toggle(index, id)} className="-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-2xl px-2 py-1 text-left focus-visible:outline-2 focus-visible:outline-brand-700 lg:hidden">
          {heading}
          <span className="ml-auto flex shrink-0 items-center gap-2 text-sm font-normal text-zinc-600 dark:text-zinc-400">
            {isDone ? (
              <span className="grid size-6 place-items-center rounded-full bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950">
                <Icon name="check" size={14} strokeWidth={2.5} />
                <span className="sr-only">(done)</span>
              </span>
            ) : (
              !isOpen && <span>{minutes} min</span>
            )}
            <Chevron open={isOpen} />
          </span>
        </button>
      </h2>
      <div id={`${id}-body`} className={isOpen ? "" : "max-lg:hidden"}>
        {children}
      </div>
    </section>
  );
}

/** MF-1: a block that phones see as one row until tapped (the videos, the optional extras). */
export function PhoneFold({ id, label, note, children, className = "" }: { id: string; label: string; note: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    // A link into the folded block (#tutor, #courses) opens it.
    const fromHash = () => {
      const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target && document.getElementById(`${id}-body`)?.contains(target)) setOpen(true);
    };
    const frame = requestAnimationFrame(fromHash);
    window.addEventListener("hashchange", fromHash);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", fromHash);
    };
  }, [id]);
  return (
    <div id={id} className={`scroll-mt-24 ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-body`}
        onClick={() => {
          setOpen(!open);
          bringIntoView(id);
        }}
        className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 lg:hidden dark:border-zinc-800 dark:bg-zinc-900"
      >
        <span className="min-w-0">
          <span className="block font-semibold">{label}</span>
          <span className="block text-sm text-zinc-600 dark:text-zinc-400">{note}</span>
        </span>
        <span className="ml-auto">
          <Chevron open={open} />
        </span>
      </button>
      <div id={`${id}-body`} className={open ? "max-lg:mt-4" : "max-lg:hidden"}>
        {children}
      </div>
    </div>
  );
}
