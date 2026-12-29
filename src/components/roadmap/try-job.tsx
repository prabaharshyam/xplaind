"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/art/icons";
import { RoleCover } from "@/components/art/role-scenes";
import { textLink } from "@/components/ui";
import type { JobTry } from "@/lib/content/schema";

/**
 * HD-14: one decision from the role's working day, beside the roadmap's title. The role's 3D scene starts unfinished and
 * the right call finishes it. Any answer gets a plain reason, and nothing is scored, saved or sent.
 */
export function TryJob({ role, job, lesson }: { role: string; job: JobTry; lesson?: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const answer = picked === null ? null : job.options[picked];
  return (
    <section aria-labelledby="try-job-h" className="nb-card overflow-hidden rounded-2xl bg-white max-lg:max-w-xl max-sm:mr-2 lg:mr-2 dark:bg-zinc-900">
      <div className="iso-player relative">
        {/* The key replays the scene for every answer. */}
        <RoleCover key={picked} role={role} done={answer?.right ?? false} wrong={answer ? !answer.right : false} live paused={paused} />
        {/* The packets keep moving, so they can be stopped (WCAG 2.2.2). Shown only while a scene has some. */}
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play the animation" : "Pause the animation"}
          className="iso-pause absolute bottom-0 left-0 size-11 place-items-center rounded-full text-zinc-700 hover:text-brand-700 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-brand-700 motion-reduce:hidden dark:text-zinc-300 dark:hover:text-brand-300"
        >
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current">{paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" />}</svg>
        </button>
      </div>
      <div className="p-4 sm:p-5">
        <h2 id="try-job-h" className="text-sm font-semibold text-brand-800 dark:text-brand-300">
          Try the job
        </h2>
        <p id="try-job-q" className="mt-1 text-card leading-6 font-medium text-zinc-900 dark:text-zinc-100">{job.question}</p>
        <div role="group" aria-labelledby="try-job-q" className="mt-3 flex flex-col gap-2">
          {job.options.map((o, i) => {
            const on = picked === i;
            const look = !on
              ? "ring-1 ring-zinc-300 hover:ring-brand-700 dark:ring-zinc-700 dark:hover:ring-brand-300"
              : o.right
                ? "bg-emerald-50 ring-2 ring-emerald-700 dark:bg-emerald-950/50 dark:ring-emerald-400"
                : "bg-rose-50 ring-2 ring-rose-700 dark:bg-rose-950/50 dark:ring-rose-400";
            return (
              <button
                key={o.label}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked(i)}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-2xl px-4 py-2 text-left text-sm leading-5 text-zinc-900 transition-[box-shadow,background-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:scale-[0.98] dark:text-zinc-100 ${look}`}
              >
                {o.label}
                {on && <Icon name={o.right ? "tick" : "close"} size={16} className={`shrink-0 ${o.right ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"}`} />}
              </button>
            );
          })}
        </div>
        <div aria-live="polite" className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          {answer && <p className="mt-3">{answer.reply}</p>}
          {answer?.right && lesson && (
            <Link href={`/stop/${job.lesson}`} className={`${textLink} mt-1 inline-flex min-h-11 items-center font-medium`}>
              Learn it: {lesson}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
