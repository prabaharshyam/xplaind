"use client";

import Link from "next/link";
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

export function RoadmapGate({
  topics,
  sections,
  expert = false,
}: {
  topics: number;
  sections?: number;
  /** CQ-10: `topics` includes the expert track's lessons, so the line names it. */
  expert?: boolean;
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
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">No card needed.</p>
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
