"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/art/icons";
import { muted, primaryButton, secondaryButton, textLink } from "@/components/ui";
import { useProgress, useToday } from "@/lib/browser/hooks";
import { useDrills } from "@/lib/browser/use-drills";
import { drillStreak, pickDrill } from "@/lib/interview/drill";
import type { SavedSummary } from "@/lib/interview/reports";
import { interviewTopicLabel } from "@/lib/interview-topics";

type Q = { id: string; question: string; paths: string[]; topic: string };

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

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className={`font-mono text-xs tracking-widest uppercase ${muted}`}>Daily drill · about 10 minutes</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Today&apos;s interview question</h1>
        <p className={`mt-2 leading-7 ${muted}`}>One question a day, out loud, scored. Weak answers come back after 1, 3 and 7 days until they are strong.</p>
      </div>

      <section aria-labelledby="streak-h" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/40">
        <h2 id="streak-h" className="flex items-center gap-2 text-lg font-semibold">
          <Icon name="fire" size={18} /> {streak}-day streak
        </h2>
        <ol aria-label="The last 7 days" className="flex gap-1.5">
          {week.map((d) => (
            <li key={d} title={d} className={`grid size-7 place-items-center rounded-full text-xs font-medium ${days.has(d) ? "bg-amber-500 text-white" : "bg-white text-zinc-500 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700"}`}>
              <span aria-hidden="true">{new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "narrow", timeZone: "UTC" })}</span>
              <span className="sr-only">
                {d}: {days.has(d) ? "done" : "not done"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {(!ready || !today) && !q ? (
        <p className={muted}>Picking today&apos;s question…</p>
      ) : q ? (
        <section aria-labelledby="drill-q" className="flex flex-col gap-4 rounded-3xl bg-white p-5 ring-1 ring-zinc-200 md:p-7 dark:bg-zinc-900 dark:ring-zinc-800">
          <p className={`text-sm ${muted}`}>
            {WHY[pick!.why]} · {interviewTopicLabel(q.topic)}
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
              <div className="flex flex-col gap-3 rounded-2xl bg-brand-50 p-4 ring-2 ring-brand-700 dark:bg-brand-950/40 dark:ring-brand-300">
                <p className="text-xs font-semibold tracking-widest text-brand-800 uppercase dark:text-brand-300">Most like the real thing</p>
                <h3 className="text-lg font-semibold">A real interview with Zarina</h3>
                <p className="text-sm leading-6">
                  She asks the question out loud, listens, follows up on what you actually said, and scores you like a hiring panel, with a report on what to fix.
                </p>
                <p className={`text-xs leading-5 ${muted}`}>Part of Pro. Your account includes one free 2-question AI interview.</p>
                <Link href={`/interview/simulator?question=${q.id}&drill=1#setup`} className={`${primaryButton} mt-auto`}>
                  Start with Zarina
                </Link>
              </div>
              <div className="flex flex-col gap-3 rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
                <p className={`text-xs font-semibold tracking-widest uppercase ${muted}`}>Free, 2 minutes</p>
                <h3 className="text-lg font-semibold">A quick self-check</h3>
                <p className="text-sm leading-6">
                  Answer by speaking or typing, and see straight away which key points you covered. No follow-up questions and no hiring score.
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
