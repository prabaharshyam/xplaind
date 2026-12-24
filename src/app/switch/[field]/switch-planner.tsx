"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { goButtonLg } from "@/components/ui";
import { setPath } from "@/lib/browser/progress-store";
import { WEEKLY_HOUR_CHOICES } from "@/lib/placement/estimate";
import { SWITCH_HOURS, roughly, switchPlan, type RoleLessons } from "@/lib/switch";

type Role = { pathId: string; name: string; why: string; coding: string; tone: string };

/** The longest bar stands for this many weeks, so bars stay comparable as the hours change. */
const SCALE_WEEKS = 80;

/**
 * SW-1: the roles that fit, with how long each would take at the learner's hours a week.
 * SW-5 (2026-12-03): the hours are a row of buttons, and each role shows its time as a bar that shrinks as the
 * hours go up, so the trade-off is seen, not read. The best fit is the large card.
 */
export function SwitchPlanner({ roles, lessons, known }: { roles: Role[]; lessons: Record<string, RoleLessons>; known: string[] }) {
  const [hours, setHours] = useState<number>(SWITCH_HOURS);
  const router = useRouter();
  const plans = switchPlan(
    roles.map((r) => ({ pathId: r.pathId, why: r.why })),
    known,
    lessons,
    hours,
  );
  const start = (pathId: string) => {
    setPath(pathId);
    router.push(`/roadmap/${pathId}`);
  };
  return (
    <section aria-labelledby="roles-h">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2 id="roles-h" className="text-2xl font-semibold tracking-tight text-zinc-950 md:text-3xl dark:text-white">
            AI roles that fit you
          </h2>
          <p className="mt-1 text-zinc-700 dark:text-zinc-300">Best fit first. Pick your hours to see how long each takes.</p>
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Hours a week I can give:</legend>
          <div className="mt-2 flex gap-1 rounded-full bg-white p-1 max-[359px]:gap-0 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
            {WEEKLY_HOUR_CHOICES.map((h) => (
              <label key={h} className="relative">
                <input type="radio" name="hours" value={h} checked={hours === h} onChange={() => setHours(h)} className="peer sr-only" />
                <span className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-full px-3 text-sm max-[359px]:px-2 font-medium text-zinc-700 transition-colors peer-checked:bg-zinc-950 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-700 hover:text-zinc-950 dark:text-zinc-300 dark:peer-checked:bg-white dark:peer-checked:text-zinc-950 dark:hover:text-white">
                  {h}
                  <span className="sr-only"> hours</span>
                  <span aria-hidden="true" className="ml-0.5 text-xs opacity-70">
                    h
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <ol className="mt-8 grid gap-4 md:grid-cols-2">
        {plans.map((p, i) => {
          const role = roles.find((r) => r.pathId === p.pathId)!;
          const best = i === 0;
          return (
            <li
              key={p.pathId}
              style={{ "--tone": role.tone } as CSSProperties}
              className={`flex flex-col rounded-3xl bg-white p-5 ring-1 ring-zinc-200 md:p-7 dark:bg-zinc-900 dark:ring-zinc-800 ${best ? "md:col-span-2 md:grid md:grid-cols-12 md:gap-x-10" : ""}`}
            >
              <div className={best ? "md:col-span-7" : ""}>
                <p className="flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-[var(--tone)]" />
                  {best ? "Best fit" : i === 1 ? "Also a good fit" : "Another option"}
                </p>
                <h3 className={`mt-2 font-semibold tracking-tight text-zinc-950 dark:text-white ${best ? "text-2xl md:text-3xl" : "text-xl"}`}>{role.name}</h3>
                <p className="mt-3 leading-7 text-zinc-800 dark:text-zinc-200">{p.why}</p>
              </div>
              <div className={`mt-6 flex flex-1 flex-col ${best ? "md:col-span-5 md:mt-0 md:justify-end" : ""}`}>
                <p className="flex items-baseline justify-between gap-3">
                  <span className={`font-semibold tracking-tight text-zinc-950 dark:text-white ${best ? "text-3xl" : "text-2xl"}`}>{roughly(p.weeks)}</span>
                  <span className="text-right text-sm text-zinc-600 dark:text-zinc-400">at {hours} hours a week</span>
                </p>
                <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                  <div
                    style={{ transform: `scaleX(${Math.min(1, Math.max(0.04, p.weeks / SCALE_WEEKS))})` }}
                    className="h-full origin-left rounded-full bg-[var(--tone)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:brightness-150"
                  />
                </div>
                <p className="mt-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                  <span className="font-medium">{role.coding}</span> · {p.lessons} lessons, about {p.hours} hours
                  {p.skipped > 0 ? ` after skipping ${p.skipped} you likely know` : ""}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-auto md:pt-6">
                  <button type="button" onClick={() => start(p.pathId)} className={goButtonLg}>
                    Start this roadmap
                  </button>
                  <Link href={`/roadmap/${p.pathId}`} className="inline-flex min-h-11 items-center text-sm font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
                    See the roadmap first
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Hours count each lesson, its best course or video, and the practice. People learn at different speeds; it is a guide, not a promise.</p>
    </section>
  );
}
