"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, fieldControl, ProgressRing } from "@/components/app";
import { Cover } from "@/components/art/cover";
import { Icon } from "@/components/art/icons";
import { useProgress } from "@/lib/browser/hooks";
import { guideKey } from "@/lib/roadmap/view";
import { type ThemeId, themeOf } from "@/lib/themes";
import { DIFFICULTY_LABEL, DIFFICULTY_TAG, type Difficulty } from "./shared";

export type ProjectCardView = {
  id: string;
  title: string;
  summary: string;
  difficulty: Difficulty;
  hours: number;
  steps: number;
  theme: ThemeId;
  paths: string[];
  where: string[];
};

const select = `${fieldControl} sm:text-sm`;

/**
 * GP-3, PJ-1 and UX-28 backlog row 10 (2026-12-16, owner: "make it look like a top 1% app design"): every guided
 * project as one list. Each row shows where the learner is (not started, a ring while building, a brass tick when
 * done), the title, the brief on one line, and the difficulty and hours on the right.
 */
export function ProjectList({ projects, paths }: { projects: ProjectCardView[]; paths: { id: string; name: string }[] }) {
  const [path, setPath] = useState("");
  const [level, setLevel] = useState<"" | Difficulty>("");
  const progress = useProgress();
  const shown = projects.filter((p) => (!path || p.paths.includes(path)) && (!level || p.difficulty === level));

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 sm:max-w-xl">
        <label>
          <span className="sr-only">Role</span>
          <select aria-label="Role" value={path} onChange={(e) => setPath(e.target.value)} className={select}>
            <option value="">All roles</option>
            {paths.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Difficulty</span>
          <select aria-label="Difficulty" value={level} onChange={(e) => setLevel(e.target.value as "" | Difficulty)} className={select}>
            <option value="">Any difficulty</option>
            {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
              <option key={d} value={d}>
                {DIFFICULTY_LABEL[d]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
        {shown.length} {shown.length === 1 ? "project" : "projects"}
      </p>
      {shown.length === 0 ? (
        <EmptyState icon="trophy" title="No projects match" text="Choose another role or difficulty." />
      ) : (
        <ul aria-label="Projects" className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
          {shown.map((p) => {
            const record = progress.projects?.[guideKey(p.id)];
            const done = record?.status === "done";
            const ticked = record?.steps?.length ?? 0;
            return (
              <li key={p.id}>
                <Link
                  href={`/projects/${p.id}`}
                  className="flex min-h-14 items-center gap-3 px-4 py-3.5 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 md:gap-4 md:px-5 dark:hover:bg-white/5"
                >
                  {done ? (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brass-100 text-brass-800 dark:bg-brass-900/60 dark:text-brass-200">
                      <Icon name="tick" size={18} strokeWidth={2.5} />
                      <span className="sr-only">Done:</span>
                    </span>
                  ) : record ? (
                    <ProgressRing value={ticked} max={p.steps} label="Steps done" />
                  ) : (
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      <Icon name={themeOf(p.theme).icon} size={18} />
                    </span>
                  )}
                  <Cover theme={p.theme} seed={p.id} className="h-14 w-24 shrink-0 rounded-2xl max-sm:hidden" iconSize={20} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.9375rem] leading-6 font-medium">{p.title}</span>
                    <span className="block truncate text-sm text-zinc-600 dark:text-zinc-400">{p.summary}</span>
                    <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-600 sm:hidden dark:text-zinc-400">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${DIFFICULTY_TAG[p.difficulty]}`}>{DIFFICULTY_LABEL[p.difficulty]}</span>
                      <span>about {p.hours} hours</span>
                      {record && <span className="font-medium text-zinc-900 dark:text-zinc-100">· {done ? "Done" : `${ticked} of ${p.steps} steps`}</span>}
                    </span>
                    {p.where.length > 0 && <span className="mt-0.5 block truncate text-[0.8125rem] text-zinc-600 max-sm:hidden dark:text-zinc-400">{p.where.join(" · ")}</span>}
                  </span>
                  <span className="hidden shrink-0 flex-col items-end gap-1 text-right sm:flex">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_TAG[p.difficulty]}`}>{DIFFICULTY_LABEL[p.difficulty]}</span>
                    <span className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
                      about {p.hours} hours · {p.steps} steps
                    </span>
                    {record && <span className="text-sm font-medium text-zinc-900 tabular-nums dark:text-zinc-100">{done ? "Done" : `Building · ${ticked} of ${p.steps}`}</span>}
                  </span>
                  <span aria-hidden="true" className="text-zinc-400 max-sm:hidden">
                    ›
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
