"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Figure } from "@/components/notebook";
import { PRODUCT_SHOTS, type ShotName } from "@/lib/product-shots";

type Tab = { id: string; label: string; shot?: ShotName; caption: string; note: string; phone?: boolean };

/** HD-6: the hero's figure, "xplaind, explained": the parts of the product as real screens, one tab each. HD-7 adds the resume review. */
const TABS: Tab[] = [
  { id: "roadmap", label: "Roadmap", shot: "roadmap", caption: "fig. 1  the GenAI Engineer roadmap, stage 1 to 2", note: "Every topic in order, up to interview day." },
  { id: "lesson", label: "Lesson", shot: "lesson-phone", caption: "fig. 1  a short lesson on a phone: what is AI", note: "Plain words first, then how to answer it in an interview.", phone: true },
  { id: "interview", label: "Interview", shot: "report", caption: "fig. 1  a sample mock interview report", note: "Scored like a real interview, with a 4-week plan." },
  // HD-7 brings back the $1M review's resume showcase, which the HD-5 home page dropped.
  { id: "resume", label: "Resume", caption: "fig. 1  a resume review for an AI Engineer role", note: "Your resume matched to the role, with the fixes in order." },
];

export function HeroFigure({ resume }: { resume: ReactNode }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const t = TABS[active];
  const s = t.shot ? PRODUCT_SHOTS[t.shot] : null;

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const to = e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : step === undefined ? null : (active + step + TABS.length) % TABS.length;
    if (to === null) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <Figure caption={t.caption} land>
      <div className="p-4 md:p-6">
        <p className="hidden font-mono text-xs text-zinc-600 sm:block dark:text-zinc-400">xplaind, explained</p>
        <div role="tablist" aria-label="See the product" onKeyDown={onKey} className="flex gap-2 sm:mt-3">
          {TABS.map((x, i) => {
            const on = i === active;
            return (
              <button
                key={x.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`hero-tab-${x.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="hero-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={`min-h-11 flex-1 rounded-2xl px-3 font-mono text-xs ring-1 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 sm:flex-none sm:px-5 sm:text-sm ${
                  on
                    ? "bg-zinc-950 text-white ring-zinc-950 dark:bg-white dark:text-zinc-950 dark:ring-white"
                    : "bg-white text-zinc-900 ring-zinc-300 hover:ring-zinc-950 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-600 dark:hover:ring-white"
                }`}
              >
                {x.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="border-t border-dashed border-zinc-300 dark:border-zinc-700" />
      <div id="hero-panel" role="tabpanel" aria-labelledby={`hero-tab-${t.id}`} className="p-4 md:p-6">
        <div key={t.id} className="nb-flip relative aspect-[16/11] overflow-hidden rounded-2xl bg-zinc-50 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">
          {s ? (
          <div className={t.phone ? "mx-auto h-full w-[44%] pt-4" : "h-full"}>
            <div className={t.phone ? "h-full overflow-hidden rounded-t-2xl ring-4 ring-zinc-950" : "h-full"}>
              <Image
                src={s.light}
                alt={s.alt}
                width={s.width}
                height={s.height}
                sizes="(min-width: 1280px) 34rem, (min-width: 768px) 50vw, 100vw"
                unoptimized
                priority={active === 0}
                className={`block h-full w-full object-cover ${t.phone ? "object-top" : "object-left-top"} dark:hidden`}
              />
              <Image
                src={s.dark}
                alt={s.alt}
                width={s.width}
                height={s.height}
                sizes="(min-width: 1280px) 34rem, (min-width: 768px) 50vw, 100vw"
                unoptimized
                className={`hidden h-full w-full object-cover ${t.phone ? "object-top" : "object-left-top"} dark:block`}
              />
            </div>
          </div>
          ) : (
            <div className="grid h-full place-items-center p-3 sm:p-6">
              <p className="sr-only">Example resume review for an AI Engineer role: a match score of 78 and three fixes in order.</p>
              <div className="w-full max-w-sm origin-center scale-[0.78] sm:scale-90 lg:scale-100">{resume}</div>
            </div>
          )}
        </div>
        <p className="mt-4 flex items-start gap-2 text-sm font-medium text-zinc-950 md:text-base dark:text-white">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-brand-700 dark:text-brand-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {t.note}
        </p>
      </div>
    </Figure>
  );
}
