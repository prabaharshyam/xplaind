"use client";

import { ProgressBar } from "@/components/app";
import { useProgress } from "@/lib/browser/hooks";

/** UX-28: marks the role chosen on this device, so the learner finds their own roadmap at a glance. */
export function YourPathTag({ pathId }: { pathId: string }) {
  const { path } = useProgress();
  if (path !== pathId) return null;
  return (
    <span className="mt-0.5 shrink-0 rounded-full bg-brand-800 px-2.5 py-1 text-xs font-semibold text-white dark:bg-brand-300 dark:text-brand-950">
      Your path
    </span>
  );
}

/** UX-28: how far the learner is through a role, once they have started one of its lessons on this device. */
export function RoleProgress({ name, lessons }: { name: string; lessons: string[] }) {
  const { stops } = useProgress();
  const started = lessons.some((id) => stops[id]);
  if (!started) return null;
  const done = lessons.filter((id) => stops[id]?.status === "done").length;
  return (
    <div className="mt-4 flex flex-col gap-1.5">
      <ProgressBar value={done} max={lessons.length} label={`${name}: lessons done`} />
      <span className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
        {done} of {lessons.length} lessons done
      </span>
    </div>
  );
}
