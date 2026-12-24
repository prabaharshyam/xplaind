"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppPageHeader } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { Skeleton } from "@/components/skeleton";
import { muted, primaryButton, secondaryButton, textLink } from "@/components/ui";
import { useProgress, useToday } from "@/lib/browser/hooks";
import { useDrills } from "@/lib/browser/use-drills";
import { drillStreak, pickDrill } from "@/lib/interview/drill";
import type { SavedSummary } from "@/lib/interview/reports";
import { interviewTopicLabel } from "@/lib/interview-topics";

type Q = { id: string; question: string; paths: string[]; topic: string; basic: boolean };

const WHY = {
  today: "Today's question",
  review: "Back for another go: last time it was not quite there",
  weak: "From your last interview report, where it scored low",
  new: "New for your role",
} as const;

const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** DR-1: one question a day, picked from the learner's weak spots, with the streak. */
export function DrillToday({ bank, paths }: { bank: Q[]; paths: { id: string; name: string }[] }) {
  // Read in the browser only: the page is built ahead of time, and "today" must be the learner's day.
  const today = useToday() ?? "";
  const { drills, ready } = useDrills();
  const progress = useProgress();
  const pathId = progress.path ?? null;
  const [weak, setWeak] = useState<string[]>([]);
  // Questions the learner's saved AI interview reports scored 2 of 5 or lower.
  useEffect(() => {
    fetch("/api/interview/reports")
      .then((r) => (r.ok ? r.json() : { reports: [] }))
      .then((d: { reports: SavedSummary[] }) => setWeak(d.reports.flatMap((r) => r.questions.filter((q) => q.score <= 2).map((q) => q.id))))
      .catch(() => undefined);
  }, []);
  const pick = useMemo(() => (today ? pickDrill(bank, { today, pathId, history: drills, weak }) : null), [bank, today, pathId, drills, weak]);
  const q = bank.find((x) => x.id === pick?.questionId) ?? null;
  const doneToday = drills.find((d) => d.day === today);
  const streak = today ? drillStreak(drills, today) : 0;
  const week = today ? Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)) : [];
  const days = new Set(drills.map((d) => d.day));
  const role = paths.find((p) => p.id === pathId)?.name;

  // UX-32 (audit row 12): an app header instead of tracked capitals; the streak as week dots with today marked.
  return (
    <div className="flex flex-col gap-6">
      <AppPageHeader label="interview · daily drill"
        title="Today's interview question"
        subtitle="One question a day, out loud, scored. Weak answers come back after 1, 3 and 7 days until they are strong."
        meta="About 10 minutes"
      />

      <section aria-labelledby="streak-h" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
        <h2 id="streak-h" className="flex items-center gap-2 text-base font-semibold">
          <span className="text-amber-600 dark:text-amber-400">
            <Icon name="fire" size={18} />
          </span>
          {streak}-day streak
        </h2>
        <ol aria-label="The last 7 days" className="flex gap-2">
          {week.map((d) => (
            <li
              key={d}
              title={d}
              className={`grid size-8 place-items-center rounded-full text-xs font-medium ${days.has(d) ? "bg-amber-500 text-white" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"} ${d === today ? "ring-2 ring-zinc-900 ring-offset-2 dark:ring-white dark:ring-offset-zinc-900" : ""}`}
            >
              <span aria-hidden="true">{new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "narrow", timeZone: "UTC" })}</span>
              <span className="sr-only">
                {d === today ? "Today, " : ""}
                {d}: {days.has(d) ? "done" : "not done"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {(!ready || !today) && !q ? (
        <Skeleton label="Picking today's question…" rows={3} />
      ) : q ? (
        <section aria-labelledby="drill-q" className="flex flex-col gap-4 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 md:p-7 dark:bg-zinc-900 dark:ring-white/10">
          <p className={`text-sm ${muted}`}>
            {pick!.why === "new" && !pathId ? "A question to start with" : WHY[pick!.why]} · {interviewTopicLabel(q.topic)}
            {role && pick!.why === "new" ? ` · ${role}` : ""}
          </p>
          <h2 id="drill-q" className="text-2xl leading-9 font-semibold text-balance">
            {q.question}
          </h2>
          {doneToday ? (
            <>
              <p className="leading-7" role="status">
                <span className="font-semibold">Done today: {doneToday.score} / 100.</span> Your next question is ready tomorrow.
              </p>
              <Link href={`/interview/simulator?question=${q.id}&drill=1#warm-up`} className={`${secondaryButton} self-start`}>
                Try it again for a better score
              </Link>
            </>
          ) : (
            // DR-2 (2026-12-02, owner: the two buttons read as the same thing): two clearly different ways, the
            // realistic one first.
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col gap-2 rounded-2xl p-4 ring-2 ring-brand-700 dark:ring-brand-300">
                <span className="self-start rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-900 dark:bg-brand-950 dark:text-brand-200">Most like the real thing</span>
                <h3 className="text-base font-semibold">An AI mock interview with Zarina</h3>
                <p className="text-sm leading-6">
                  Spoken question, follow-ups, a panel-style score and a fix list.
                </p>
                <p className={`text-xs leading-5 ${muted}`}>Part of Pro. Your account includes one free 2-question AI interview.</p>
                <Link href={`/interview/simulator?question=${q.id}&drill=1#setup`} className={`${primaryButton} mt-auto`}>
                  Start the AI mock interview
                </Link>
              </div>
              <div className="flex flex-col gap-2 rounded-2xl p-4 ring-1 ring-zinc-200 dark:ring-zinc-700">
                <span className="self-start rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">Free, 2 minutes</span>
                <h3 className="text-base font-semibold">A quick self-check</h3>
                <p className="text-sm leading-6">
                  Speak or type; see the key points you covered.
                </p>
                <Link href={`/interview/simulator?question=${q.id}&drill=1#warm-up`} className={`${secondaryButton} mt-auto`}>
                  Do a quick self-check
                </Link>
              </div>
            </div>
          )}
          <p className={`text-sm ${muted}`}>
            <Link href={`/interview/${q.id}`} className={textLink}>
              See the answer and follow-ups
            </Link>{" "}
            after you have tried it.
          </p>
        </section>
      ) : (
        <p>No question to drill yet. Choose a role on a roadmap first.</p>
      )}
      <p className={`text-sm ${muted}`}>Signed in, your streak follows you to every device. Each drill counts as an active day.</p>
    </div>
  );
}
