import Link from "next/link";
import type { CSSProperties } from "react";
import { ZarinaOrb } from "@/components/interview/zarina";

/**
 * HD-5 (owner, 2026-12-20: "Build the career line"): the hero's route map. Every job someone has today is a line;
 * the lines meet in one trunk that runs through a roadmap, short lessons and a mock interview with Zarina, and ends
 * at a brass station, "Your AI job". From 1024 px it runs left to right (the lines are an SVG, the words are real
 * text placed over it, so they never shrink below their size); on phones and tablets it runs top to bottom.
 * The drawing is aria-hidden; the origins and stations are two plain lists of links.
 * Owner, 20 Dec ("subtle moving animations with the hero lines... like a subtle 3D animation"): the lines draw in once,
 * a short light then runs along each a few times and stops, the map rises flat from a slight angle and leans toward the
 * pointer. All of it lives in globals.css under HD-5 and nothing moves under reduced motion.
 */

export type Origin = { id: string; field: string };
export type Station = { href: string; title: string; note: string; zarina?: boolean };

/** A short label and a line colour for each field (content/switch); a new field falls back to its own name. */
const ORIGIN: Record<string, { label: string; line: string; dot: string }> = {
  "application-support": { label: "Support", line: "text-brand-700 dark:text-brand-300", dot: "bg-brand-700 dark:bg-brand-300" },
  developer: { label: "Developer", line: "text-brand-500", dot: "bg-brand-500" },
  infrastructure: { label: "Cloud and infra", line: "text-brand-400", dot: "bg-brand-400" },
  testing: { label: "Tester", line: "text-brand-300 dark:text-brand-200", dot: "bg-brand-300 dark:bg-brand-200" },
  "other-jobs": { label: "Sales, HR, finance", line: "text-zinc-400 dark:text-zinc-500", dot: "bg-zinc-400 dark:bg-zinc-500" },
  student: { label: "Student", line: "text-zinc-600 dark:text-zinc-300", dot: "bg-zinc-600 dark:bg-zinc-300" },
};
const FALLBACK = { line: "text-zinc-400", dot: "bg-zinc-400" };
const style = (o: Origin) => ORIGIN[o.id] ?? { label: o.field, ...FALLBACK };

// The wide map's drawing space. The trunk runs along TRUNK; stations sit at STATION_X, the brass end at END_X.
const W = 1160;
const H = 380;
const TRUNK = 190;
const MERGE = 440;
const STATION_X = [560, 780, 1000];
const END_X = 1116;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;
/** One job's line: straight out of its station, then a curve into the trunk. */
const originPath = (y: number) => `M24 ${y} H250 C${(250 + MERGE) / 2} ${y} ${(250 + MERGE) / 2} ${TRUNK} ${MERGE} ${TRUNK}`;

const station =
  "group flex flex-col items-center rounded-2xl px-2 py-1 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700";

export function CareerLine({ origins, stations }: { origins: Origin[]; stations: Station[] }) {
  const gap = (H - 80) / Math.max(1, origins.length - 1);
  const ys = origins.map((_, i) => 40 + i * gap);
  return (
    <div data-career-line className="rounded-3xl bg-white p-5 ring-1 ring-zinc-200 sm:p-6 lg:p-8 dark:bg-zinc-900 dark:ring-zinc-800">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
        <p className="font-semibold text-zinc-950 dark:text-white">Your line into AI</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">Lessons in English, Tamil, Hindi, Tanglish and Hinglish. Mock interviews in English.</p>
      </div>

      {/* From 1024 px: left to right. */}
      {/* The map rises flat from a slight 3D angle once, and leans toward the pointer (data-tilt, MO-3). */}
      <div data-tilt="3" className="cl-rise relative mt-4 hidden aspect-[1160/380] lg:block">
        <svg aria-hidden="true" viewBox={`0 0 ${W} ${H}`} className="cl-depth absolute inset-0 size-full" fill="none" strokeLinecap="round">
          {origins.map((o, i) => (
            <path
              key={o.id}
              d={originPath(ys[i])}
              pathLength={1}
              stroke="currentColor"
              strokeWidth="6"
              className={`cl-draw ${style(o).line}`}
              style={{ "--d": `${i * 0.08}s` } as CSSProperties}
            />
          ))}
          <path d={`M${MERGE - 4} ${TRUNK} H${END_X}`} pathLength={1} stroke="currentColor" strokeWidth="12" className="cl-draw text-brand-700 dark:text-brand-300" style={{ "--d": "0.45s" } as CSSProperties} />
          {/* A short light runs from each job to the AI job a few times, one after another, then stops. */}
          {origins.map((o, i) => (
            <path
              key={o.id}
              d={`${originPath(ys[i])} H${END_X}`}
              pathLength={1}
              stroke="currentColor"
              strokeWidth="4"
              className="cl-run text-white"
              style={{ "--d": `${1.6 + i * 0.55}s` } as CSSProperties}
            />
          ))}
          {origins.map((o, i) => (
            <circle key={o.id} cx="24" cy={ys[i]} r="9" strokeWidth="5" stroke="currentColor" className={`${style(o).line} fill-white dark:fill-zinc-900`} />
          ))}
        </svg>
        <ul aria-label="Start from your job">
          {origins.map((o, i) => (
            <li key={o.id} className="absolute -translate-y-full pb-2" style={{ left: pct(44, W), top: pct(ys[i], H) }}>
              <Link href={`/switch/${o.id}`} className="rounded-full text-sm font-semibold whitespace-nowrap text-zinc-900 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-zinc-100">
                {style(o).label}
              </Link>
            </li>
          ))}
        </ul>
        <ol aria-label="The line">
          {stations.map((s, i) => (
            <li key={s.href} className="absolute w-52 -translate-x-1/2 -translate-y-[1.125rem]" style={{ left: pct(STATION_X[i] ?? 0, W), top: pct(TRUNK, H) }}>
              <Link href={s.href} className={station}>
                {s.zarina ? (
                  <span className="grid size-9 place-items-center">
                    <ZarinaOrb size="sm" />
                  </span>
                ) : (
                  <span aria-hidden="true" className="m-1 size-7 rounded-full border-[6px] border-brand-700 bg-white transition-transform duration-150 group-hover:scale-110 dark:border-brand-300 dark:bg-zinc-900" />
                )}
                <span className="mt-2 font-semibold text-zinc-950 group-hover:underline group-hover:underline-offset-4 dark:text-white">{s.title}</span>
                <span className="text-sm text-zinc-600 dark:text-zinc-400">{s.note}</span>
              </Link>
            </li>
          ))}
          {/* The brass end: its words sit above the trunk, so they never meet the last station's note below it. */}
          <li className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: pct(END_X, W), top: pct(TRUNK, H) }}>
            <span aria-hidden="true" className="cl-arrive block size-11 rounded-full border-[7px] border-brass-300 bg-white dark:bg-zinc-900" />
            <span className="absolute right-0 bottom-full mb-3 flex flex-col items-end text-right whitespace-nowrap">
              <span className="font-semibold text-zinc-950 dark:text-white">Your AI job</span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">Interview ready</span>
            </span>
          </li>
        </ol>
      </div>

      {/* Phones and tablets: top to bottom. */}
      <div className="mt-5 lg:hidden">
        <ul aria-label="Start from your job" className="flex flex-wrap gap-2">
          {origins.map((o) => (
            <li key={o.id}>
              <Link
                href={`/switch/${o.id}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-medium text-zinc-900 ring-1 ring-zinc-200 transition-[transform,background-color] duration-100 active:scale-[0.97] active:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700"
              >
                <span aria-hidden="true" className={`size-2.5 rounded-full ${style(o).dot}`} />
                {style(o).label}
              </Link>
            </li>
          ))}
        </ul>
        {/* The lines meet: one from each job, into the trunk on the left. 300 px wide, so the trunk lands on the rail below. */}
        <svg aria-hidden="true" viewBox="0 0 300 48" preserveAspectRatio="none" className="mt-1 h-12 w-[300px] max-w-full" fill="none" strokeLinecap="round">
          {origins.map((o, i) => {
            const x = 30 + (i * 250) / Math.max(1, origins.length - 1);
            return (
              <path
                key={o.id}
                d={`M${x} 2 C${x} 30 10 20 10 48`}
                pathLength={1}
                stroke="currentColor"
                strokeWidth="4"
                vectorEffect="non-scaling-stroke"
                className={`cl-draw ${style(o).line}`}
                style={{ "--d": `${i * 0.08}s` } as CSSProperties}
              />
            );
          })}
        </svg>
        <ol aria-label="The line" className="relative">
          <span aria-hidden="true" className="absolute top-0 bottom-8 left-[7px] w-1.5 overflow-hidden bg-brand-700 dark:bg-brand-300">
            {/* A light runs down the trunk a few times, then stops. */}
            <span className="cl-train absolute inset-x-0 h-12 bg-linear-to-b from-transparent via-brand-200 to-transparent" />
          </span>
          {stations.map((s) => (
            <li key={s.href} className="relative">
              <Link href={s.href} className="group flex min-h-11 items-start gap-4 rounded-2xl py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
                {s.zarina ? (
                  <span className="grid size-[1.375rem] shrink-0 place-items-center">
                    <ZarinaOrb size="sm" />
                  </span>
                ) : (
                  <span aria-hidden="true" className="mt-0.5 size-[1.375rem] shrink-0 rounded-full border-[5px] border-brand-700 bg-white dark:border-brand-300 dark:bg-zinc-900" />
                )}
                <span className="flex flex-col">
                  <span className="font-semibold text-zinc-950 dark:text-white">{s.title}</span>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{s.note}</span>
                </span>
              </Link>
            </li>
          ))}
          <li className="relative flex items-start gap-4 pt-3">
            <span aria-hidden="true" className="cl-arrive -ml-1 size-[1.875rem] shrink-0 rounded-full border-[6px] border-brass-300 bg-white dark:bg-zinc-900" />
            <span className="flex flex-col">
              <span className="font-semibold text-zinc-950 dark:text-white">Your AI job</span>
              <span className="text-sm text-zinc-600 dark:text-zinc-400">Interview ready</span>
            </span>
          </li>
        </ol>
      </div>
    </div>
  );
}
