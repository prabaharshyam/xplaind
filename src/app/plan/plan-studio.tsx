"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { Icon } from "@/components/art/icons";
import { primaryButton, secondaryButton } from "@/components/ui";
import { ProTag } from "@/components/pro-tag";
import { useCurrentPathId, useProgress, useToday } from "@/lib/browser/hooks";
import { parsePlan, rawPlan, savePlan } from "@/lib/browser/plan-store";
import { setPath } from "@/lib/browser/progress-store";
import { serverSnapshot, subscribe } from "@/lib/browser/storage";
import { currentPlan, googleCalendarLink, HOUR_CHOICES, nextMonday, type PlanLesson, planWeek, reminderIcs, weekOf } from "@/lib/plan/weekly";
import { studyTime } from "@/lib/text";
import { Skeleton } from "@/components/skeleton";
import { Callout, Field, fieldControl, IconTile, Panel, ProgressRing } from "@/components/app";
import { CommitCard } from "./commit-card";
import { DEFAULT_WEEKLY_HOURS } from "@/lib/placement/estimate";

const DEFAULT_HOURS = DEFAULT_WEEKLY_HOURS;
const fmt = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" });

/** WP-1 to WP-3 and CM-90, together as "Stay on track" (FOCUS-2): this week's lessons for the chosen role, sized to the learner's hours, with a weekly reminder. */
export function PlanStudio({ paths, lessons, planUrl }: { paths: { id: string; name: string }[]; lessons: Record<string, PlanLesson[]>; planUrl: string }) {
  const today = useToday();
  const progress = useProgress();
  const pathId = useCurrentPathId(paths.map((p) => p.id));
  const saved = parsePlan(useSyncExternalStore(subscribe, rawPlan, serverSnapshot));
  const hours = saved?.hours ?? DEFAULT_HOURS;
  const week = today ? weekOf(today) : null;
  const byId = useMemo(() => new Map(Object.values(lessons).flat().map((l) => [l.id, l])), [lessons]);

  const state = useCallback(
    (id: string) => {
      const s = progress.stops[id]?.status;
      return s === "done" || s === "in_progress" ? s : undefined;
    },
    [progress.stops],
  );
  const plan = useMemo(() => {
    if (!week) return null;
    return currentPlan(saved, week.start, pathId, hours, () => planWeek(lessons[pathId] ?? [], state, hours).items.map((l) => l.id));
  }, [week, saved, pathId, hours, lessons, state]);

  // Keep this week's plan fixed once made, so finishing a lesson ticks it instead of swapping it.
  useEffect(() => {
    if (plan && plan !== saved) savePlan(plan);
  }, [plan, saved]);

  if (!week || !plan) return <Skeleton label="Making your plan…" rows={4} />;

  const items = plan.lessonIds.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  const done = items.filter((l) => progress.stops[l.id]?.status === "done").length;
  const total = items.reduce((n, l) => n + l.hours, 0);
  const remindFrom = nextMonday(today!);

  const downloadIcs = () => {
    const url = URL.createObjectURL(new Blob([reminderIcs(remindFrom, planUrl)], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "xplaind-weekly-plan.ics" });
    a.click();
    URL.revokeObjectURL(url);
  };

  // UX-32 (audit row 11): the week as one list with a progress ring, settings and the reminder as one panel.
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
      <section aria-labelledby="week-heading" className="flex min-w-0 flex-col gap-4">
        <div className="flex items-center gap-4">
          <ProgressRing value={done} max={items.length} label="This week's lessons done" size="lg" />
          <div className="min-w-0">
            <h2 id="week-heading" className="text-xl font-semibold">
              Your week
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {fmt(week.start)} – {fmt(week.end)} · {done} of {items.length} lessons done · about {total} h + 30 min practice
            </p>
          </div>
        </div>

        <ol className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
          {items.map((l, i) => {
            const isDone = progress.stops[l.id]?.status === "done";
            const started = progress.stops[l.id]?.status === "in_progress";
            return (
              <li key={l.id} className="flex min-h-14 items-center gap-3 px-4 py-3 md:px-5">
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums ${isDone ? "bg-brass-100 text-brass-800 dark:bg-brass-900/60 dark:text-brass-200" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}
                >
                  {isDone ? <Icon name="tick" size={16} strokeWidth={2.5} label="Done" /> : i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <Link href={`/stop/${l.id}`} className={`text-card font-medium hover:underline ${isDone ? "text-zinc-600 line-through dark:text-zinc-400" : ""}`}>
                    {l.title}
                  </Link>{" "}
                  <ProTag id={l.id} level={l.level} />
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">
                    {studyTime(l.hours)}
                    {started && !isDone ? " · started" : ""}
                  </p>
                </div>
              </li>
            );
          })}
          <li className="flex min-h-14 items-center gap-3 px-4 py-3 md:px-5">
            <IconTile icon="check" tone="sky" />
            <div className="min-w-0 flex-1">
              <Link href="/practice" className="text-card font-medium hover:underline">
                Practice interview flashcards
              </Link>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">30 minutes, any day this week</p>
            </div>
          </li>
        </ol>
        {items.length === 0 && <Callout>You have finished every lesson on this roadmap. Pick another role to keep going.</Callout>}
        {items.length > 0 && done === items.length && <Callout>Week done. Next week&apos;s plan appears on Monday.</Callout>}
        {/* PREP-4: the interview date now lives in Interview prep, which plans questions day by day. */}
        <section aria-labelledby="interview-prep-heading" className="mt-4 flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 sm:flex-row sm:items-center dark:bg-zinc-900 dark:ring-white/10">
          <IconTile icon="target" tone="rose" />
          <div className="min-w-0 flex-1">
            <h2 id="interview-prep-heading" className="text-base font-semibold">
              Got an interview coming up?
            </h2>
            <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">Give us the date and your role: the questions to cover each day, mock interviews and a readiness score.</p>
          </div>
          <Link href="/interview/prep" className={`${secondaryButton} shrink-0`}>
            Plan my interview prep
          </Link>
        </section>
      </section>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
        <Panel title="Your settings">
          <div className="flex flex-col gap-4">
            <Field id="plan-path" label="Role">
              <select id="plan-path" value={pathId} onChange={(e) => setPath(e.target.value)} className={fieldControl}>
                {paths.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="plan-hours" label="Hours a week" hint="Changing these makes a new plan for this week. Saved on this device.">
              <select
                id="plan-hours"
                aria-describedby="plan-hours-hint"
                value={hours}
                onChange={(e) => savePlan({ week: week.start, pathId, hours: Number(e.target.value), lessonIds: [] })}
                className={fieldControl}
              >
                {HOUR_CHOICES.map((h) => (
                  <option key={h} value={h}>
                    {h} hours
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-5 border-t border-zinc-100 pt-5 dark:border-white/10">
            <h2 className="text-base font-semibold">Calendar reminder</h2>
            <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">Every Monday at 9 am, opening this plan. No account needed.</p>
            <div className="mt-3 flex flex-col gap-2">
              <a href={googleCalendarLink(remindFrom, planUrl)} target="_blank" rel="noopener noreferrer" className={primaryButton}>
                Add to Google Calendar
              </a>
              <button type="button" onClick={downloadIcs} className={secondaryButton}>
                Add to iPhone or Outlook (.ics)
              </button>
            </div>
          </div>
        </Panel>

        <CommitCard paths={paths} defaultPath={pathId} />
      </aside>
    </div>
  );
}
