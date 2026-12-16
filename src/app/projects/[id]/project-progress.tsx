"use client";

import type { ReactNode } from "react";
import { useContentLocked } from "@/components/account/content-gate";
import { ProgressRing } from "@/components/app";
import { primaryButtonSm } from "@/components/ui";
import { useProgress } from "@/lib/browser/hooks";
import { guideKey } from "@/lib/roadmap/view";

/**
 * UX-28 backlog row 10 (2026-12-16): the project's progress header, under the title in both frames. A ring for the
 * steps ticked on this device, the rubric count, the project's facts and one button to the next open step.
 */
export function ProjectProgress({ id, steps, criteria, children }: { id: string; steps: number; criteria: number; children: ReactNode }) {
  const record = useProgress().projects?.[guideKey(id)];
  const locked = useContentLocked();
  const ticked = new Set(record?.steps ?? []);
  const done = record?.status === "done";
  const next = Array.from({ length: steps }, (_, i) => i).find((i) => !ticked.has(i));
  const status = done
    ? "Project done"
    : !record
      ? "Not started"
      : next === undefined
        ? "Every step ticked: submit your link"
        : `Building: ${ticked.size} of ${steps} steps`;
  return (
    <section aria-label="Your progress" className="flex flex-col gap-4 rounded-2xl bg-white p-4 ring-1 ring-zinc-900/[0.06] sm:flex-row sm:items-center sm:gap-5 md:p-5 dark:bg-zinc-900 dark:ring-white/10">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <ProgressRing value={done ? steps : ticked.size} max={steps} label="Steps ticked" size="lg" />
        <div className="min-w-0">
          <p className="text-base font-semibold">{status}</p>
          <p className="mt-0.5 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
            {ticked.size} of {steps} steps · meets {record?.rubric?.length ?? 0} of {criteria} checks
          </p>
          <div className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{children}</div>
        </div>
      </div>
      {!locked && (
        <a href={done || next === undefined ? "#submit-h" : `#step-${next + 1}`} className={`${primaryButtonSm} shrink-0 self-start sm:self-center`}>
          {done ? "See your link" : next === undefined ? "Submit the project" : record ? "Continue" : "Start the first step"}
        </a>
      )}
    </section>
  );
}
