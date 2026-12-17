"use client";

import { useState, type ReactNode } from "react";
import { fieldControl } from "@/components/app";
import { Segmented } from "@/components/app/segmented";

/**
 * UX-32 (audit row 14): exams and free certificates as two views of one list, with a provider filter, instead of a
 * card grid followed by a link dump. Every exam stays in the page (hidden when filtered out) so links to #id work.
 */
export function CertsView({ exams, providers, free, freeCount }: { exams: { id: string; provider: string; row: ReactNode }[]; providers: string[]; free: ReactNode; freeCount: number }) {
  const [view, setView] = useState<"exams" | "free">("exams");
  const [provider, setProvider] = useState("all");
  const shown = exams.filter((e) => provider === "all" || e.provider === provider).length;
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          label="What to show"
          value={view}
          onChange={setView}
          options={[
            { id: "exams", label: `Exams ${exams.length}` },
            { id: "free", label: `Free certificates ${freeCount}` },
          ]}
        />
        {view === "exams" && (
          <label className="flex items-center gap-2 text-sm font-medium">
            <span className="shrink-0">Provider</span>
            <select value={provider} onChange={(e) => setProvider(e.target.value)} className={`${fieldControl} sm:w-48`}>
              <option value="all">All providers</option>
              {providers.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <div hidden={view !== "exams"}>
        <p className="mb-2 text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
          {shown} {shown === 1 ? "exam" : "exams"}
        </p>
        <ul className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
          {exams.map((e) => (
            <li key={e.id} id={e.id} hidden={provider !== "all" && e.provider !== provider} className="scroll-mt-24 px-4 py-4 md:px-5">
              {e.row}
            </li>
          ))}
        </ul>
      </div>
      <div hidden={view !== "free"}>{free}</div>
    </div>
  );
}
