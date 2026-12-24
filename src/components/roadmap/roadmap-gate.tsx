"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useAccountState } from "@/components/account-link";
import { Icon } from "@/components/art/icons";
import { AuthChoice } from "@/components/account/auth-choice";

/**
 * RG-1 (owner decision, 2026-11-10): once accounts are on, a signed-out visitor sees a preview of a roadmap
 * (the first part) and then this card. "unknown" (the session is still loading, and what search engines
 * get in the HTML) also shows the preview, so the full roadmap appears only for signed-in learners.
 * While accounts are off (sign-ups on hold), roadmaps stay fully open.
 */
export function useRoadmapLocked(): boolean {
  const account = useAccountState();
  return account === "out" || account === "unknown";
}

/** RG-2: every stage after the preview by name, so a visitor sees the whole journey before signing up. */
export function LaterStages({ stages }: { stages: { code: string; title: string; lessons: number }[] }) {
  if (!stages.length) return null;
  return (
    <section aria-labelledby="later-stages-h">
      <h2 id="later-stages-h" className="text-lg font-semibold">
        Then {stages.length} more {stages.length === 1 ? "stage" : "stages"}
      </h2>
      <ol className="mt-3 border-t border-zinc-950 dark:border-white">
        {stages.map((s) => (
          <li key={s.code} className="flex items-baseline gap-4 border-b border-zinc-200 py-3 dark:border-zinc-800">
            <span aria-hidden="true" className="w-8 shrink-0 font-mono text-sm text-brand-800 tabular-nums dark:text-brand-300">
              {s.code.padStart(2, "0")}
            </span>
            <span className="min-w-0 flex-1 font-medium">{s.title}</span>
            <span className="shrink-0 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
              {s.lessons} {s.lessons === 1 ? "lesson" : "lessons"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** RG-2: folds a long list for a visitor who cannot open the roadmap yet; a signed-in learner sees it as before. */
export function FoldWhenLocked({ label, children }: { label: string; children: ReactNode }) {
  const locked = useRoadmapLocked();
  if (!locked) return <>{children}</>;
  return (
    <details className="group mt-4 rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-5 py-3 font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
        {label}
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0 text-zinc-500 transition-transform duration-200 group-open:rotate-180">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <div className="px-3 pb-4 md:px-5">{children}</div>
    </details>
  );
}

export function RoadmapGate({
  topics,
  sections,
  expert = false,
  split,
}: {
  topics: number;
  sections?: number;
  /** CQ-10: `topics` includes the expert track's lessons, so the line names it. */
  expert?: boolean;
  /** PAY-28: how many of `topics` are free with an account and how many come with Pro, while passes are sold. */
  split?: { free: number; pro: number };
}) {
  return (
    <section
      aria-labelledby="roadmap-gate-h"
      className="nb-grid rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 md:p-6 dark:bg-zinc-900 dark:ring-white/10"
    >
      <h2
        id="roadmap-gate-h"
        className="flex items-center gap-2 text-lg font-semibold"
      >
        <Icon name="lock" size={18} /> Sign in or sign up to see the full roadmap
      </h2>
      <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">
        {sections ? `All ${sections} ${sections === 1 ? "stage" : "stages"}${expert ? " and the expert track" : ""}, ` : "All "}
        {/* Item 5: the same counts the roadmap shows: stages and lessons. */}
        {topics} {topics === 1 ? "lesson" : "lessons"}, synced on every device.
      </p>
      <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        {split && split.pro > 0 ? `${split.free} lessons are free with an account, no card needed. The other ${split.pro} come with a Pro pass.` : "No card needed."}
      </p>
      <AuthChoice reason="roadmap" className="mt-4" />
      <p className="mt-4 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        Accounts are for learners aged 18 and over. Under 18? The quick answer of every lesson
        is still open:{" "}
        <Link
          href="/library/topics"
          className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300"
        >
          browse lessons by topic
        </Link>
        .
      </p>
    </section>
  );
}
