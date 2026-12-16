"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ProgressRing } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { primaryButton } from "@/components/ui";
import { useProgress } from "@/lib/browser/hooks";
import { stateCounts } from "@/lib/roadmap/progress";

/**
 * RM-1: a roadmap's main action. A new learner starts the first lesson; a returning one carries on
 * with the first lesson on this roadmap they have not finished or skipped. Before the browser has
 * read the saved progress it shows the first lesson, so the page never jumps.
 * UX-28: it sits in the page header with the roadmap's progress ring and the other header actions.
 */
export function RoadmapStart({ lessons, ids, children }: { lessons: { id: string; title: string }[]; ids: string[]; children?: ReactNode }) {
  const progress = useProgress();
  if (lessons.length === 0) return null;
  const started = lessons.some((l) => progress.stops[l.id]);
  const next = lessons.find((l) => progress.stops[l.id]?.status !== "done") ?? lessons[0];
  const counts = stateCounts(ids, progress.stops);
  return (
    <div className="flex flex-col gap-2 md:items-end">
      <div className="flex items-center gap-3">
        <ProgressRing value={counts.percent} max={100} label="Your progress on this roadmap" />
        <Link href={`/stop/${next.id}`} className={`${primaryButton} max-sm:flex-1 max-sm:px-4`}>
          <Icon name="play" size={18} /> {started ? "Continue learning" : "Start the first lesson"}
        </Link>
        {children}
      </div>
      <p className="text-sm text-zinc-600 md:max-w-xs md:text-right dark:text-zinc-400">
        {started ? "Next up" : "Lesson 1"}: <span className="font-medium text-zinc-900 dark:text-zinc-100">{next.title}</span>
      </p>
    </div>
  );
}
