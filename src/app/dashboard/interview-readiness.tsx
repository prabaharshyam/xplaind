"use client";

import { useEffect, useState } from "react";
import { IconTile, List, ListRow, ProgressBar } from "@/components/app";
import { readinessLabel } from "@/lib/interview/readiness";

type Role = { pathId: string; name: string; score: number; change: number | null; sessions: number };

/** IR-1: how ready the learner is for each role they have practised, from their reviewed mock interviews. */
export function InterviewReadiness() {
  const [roles, setRoles] = useState<Role[] | null>(null);
  useEffect(() => {
    let live = true;
    void fetch("/api/interview/readiness")
      .then((r) => (r.ok ? (r.json() as Promise<{ roles: Role[] }>) : { roles: [] }))
      .then((d) => live && setRoles(d.roles))
      .catch(() => live && setRoles([]));
    return () => {
      live = false;
    };
  }, []);
  if (roles === null) return null;
  // UX-28 (2026-12-16): one panel; the empty state is a single row that starts a mock interview.
  return (
    <section aria-labelledby="readiness-h" className="flex flex-col gap-3">
      <h2 id="readiness-h" className="text-base font-semibold">
        Interview readiness
      </h2>
      {roles.length === 0 ? (
        <List>
          <ListRow href="/interview/simulator" leading={<IconTile icon="mic" tone="rose" />} title="Start a mock interview" meta="Get it reviewed by AI to see how ready you are for your role" />
        </List>
      ) : (
        <ul className="divide-y divide-zinc-100 rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
          {roles.map((r) => (
            <li key={r.pathId} className="px-5 py-4">
              <div className="flex items-baseline justify-between gap-3">
                <span className="font-medium">{r.name}</span>
                <span className="tabular-nums">
                  <span className="text-xl font-semibold">{r.score}%</span>{" "}
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">{readinessLabel(r.score)}</span>
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar value={r.score} max={100} label={`${r.name} readiness`} />
              </div>
              {r.change !== null && r.change !== 0 && (
                <p className={`mt-1 text-sm tabular-nums ${r.change > 0 ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-300"}`}>
                  {r.change > 0 ? "+" : ""}
                  {r.change} since your earlier interviews
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
