"use client";

import { useEffect, useRef, useState } from "react";
import { Field, fieldControl } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { muted, primaryButtonSm, textLink } from "@/components/ui";
import { useProgress, useToday } from "@/lib/browser/hooks";
import { type ProjectProgress, setProject } from "@/lib/browser/progress-store";
import { todayInIST } from "@/lib/dates";
import { isProjectUrl } from "@/lib/roadmap/progress";
import { guideKey } from "@/lib/roadmap/view";

type Step = { title: string; body: string; hint?: string; done_when: string };
type Criterion = { criterion: string; strong: string; weak: string };

const toggle = (list: number[] | undefined, i: number): number[] => {
  const set = new Set(list ?? []);
  if (set.has(i)) set.delete(i);
  else set.add(i);
  return [...set].sort((a, b) => a - b);
};

/**
 * GP-2: the steps as a checklist, the rubric as a self-check and the project link.
 * Kept on this device in the same record the roadmap's Projects tab reads.
 */
export function ProjectGuide({ id, steps, rubric }: { id: string; steps: Step[]; rubric: Criterion[] }) {
  const progress = useProgress();
  const today = useToday();
  const key = guideKey(id);
  const record = progress.projects?.[key];
  const day = () => today ?? todayInIST();
  const ticked = new Set(record?.steps ?? []);
  const met = new Set(record?.rubric ?? []);

  const save = (change: Partial<ProjectProgress>) => {
    const next = { status: "building" as const, ...record, ...change, updatedOn: day() };
    const empty = next.status === "building" && !next.url && !next.steps?.length && !next.rubric?.length;
    setProject(key, empty ? null : next);
    if ("url" in change) sendLink(id, change.url ?? null);
  };
  // CT-2: a link saved on this device before it was kept in the account is sent once, so it counts too.
  const synced = useRef(false);
  useEffect(() => {
    if (synced.current || record?.status !== "done" || !record.url) return;
    synced.current = true;
    sendLink(id, record.url);
  }, [id, record]);

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="steps-h" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="steps-h" className="text-lg font-semibold tracking-tight">
            Steps
          </h2>
          <p className="text-sm text-zinc-600 tabular-nums dark:text-zinc-400" aria-live="polite">
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{ticked.size}</span> of {steps.length} done
          </p>
        </div>
        {/* UX-28 backlog row 10: the steps as one checklist. Each row is the step, what "done" means and its hint. */}
        <ol className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
          {steps.map((st, i) => {
            const done = ticked.has(i);
            return (
              <li key={st.title} id={`step-${i + 1}`} className={`flex scroll-mt-24 gap-2 py-3 pr-4 pl-1.5 transition-colors md:gap-3 md:py-4 md:pr-5 md:pl-2.5 ${done ? "bg-brand-50/50 dark:bg-brand-950/30" : ""}`}>
                <Check checked={done} label="I have done this step" onChange={() => save({ steps: toggle(record?.steps, i) })} />
                <div className="min-w-0 flex-1 pt-2.5">
                  <h3 className={`text-card leading-6 font-semibold ${done ? "text-zinc-600 dark:text-zinc-400" : ""}`}>{st.title}</h3>
                  <p className="mt-1 text-card leading-6 text-zinc-800 dark:text-zinc-200">{st.body}</p>
                  <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">Done when:</span> {st.done_when}
                  </p>
                  {st.hint && (
                    <details className="group mt-1 text-sm">
                      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-medium text-brand-800 hover:text-brand-950 dark:text-brand-300 dark:hover:text-brand-200 [&::-webkit-details-marker]:hidden">
                        <span aria-hidden="true" className="inline-block transition-transform duration-150 ease-out group-open:rotate-90">
                          ›
                        </span>
                        Show a hint
                      </summary>
                      <p className="mb-1 rounded-2xl bg-zinc-50 px-3 py-2 leading-6 text-zinc-800 dark:bg-zinc-800/60 dark:text-zinc-200">{st.hint}</p>
                    </details>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="rubric-h" className="flex flex-col gap-3">
        <h2 id="rubric-h" className="text-lg font-semibold tracking-tight">
          Check your work
        </h2>
        <p className="text-card leading-6 text-zinc-600 dark:text-zinc-400">This is what a reviewer or interviewer looks for. Be honest: tick a line only when your project does what the strong column says.</p>
        {/* UX-28 backlog row 10: one compact table, a criterion per row with its strong and weak versions side by side
            (stacked on a phone), and the self-check at the end of the row. */}
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
          <div aria-hidden="true" className="hidden grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_2.75rem] gap-4 bg-zinc-50 px-5 py-2.5 text-sm font-medium text-zinc-600 md:grid dark:bg-white/5 dark:text-zinc-400">
            <span>Criterion</span>
            <span>Strong</span>
            <span>Weak</span>
            <span className="text-center">Meets</span>
          </div>
          <ul className="divide-y divide-zinc-100 dark:divide-white/10">
            {rubric.map((r, i) => (
              <li key={r.criterion} className="grid grid-cols-[minmax(0,1fr)_2.75rem] gap-x-3 gap-y-2 py-3 pr-1.5 pl-4 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)_2.75rem] md:gap-4 md:py-4 md:pr-2.5 md:pl-5">
                <h3 className="self-center text-card leading-6 font-semibold md:[grid-area:1/1] md:self-start md:pt-0.5">{r.criterion}</h3>
                <div className="[grid-area:1/2/4/3] md:[grid-area:1/4/2/5]">
                  <Check checked={met.has(i)} label="My project meets this" onChange={() => save({ rubric: toggle(record?.rubric, i) })} />
                </div>
                <p className="text-sm leading-6 md:[grid-area:1/2] md:pt-0.5">
                  <span className="font-medium text-emerald-800 md:sr-only dark:text-emerald-300">Strong: </span>
                  {r.strong}
                </p>
                <p className="text-sm leading-6 text-zinc-600 md:[grid-area:1/3] md:pt-0.5 dark:text-zinc-400">
                  <span className="font-medium text-zinc-900 md:sr-only dark:text-zinc-100">Weak: </span>
                  {r.weak}
                </p>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
          You meet <span className="font-semibold text-zinc-900 tabular-nums dark:text-zinc-100">{met.size}</span> of {rubric.length} criteria.
        </p>
      </section>

      <Submit record={record} onSubmit={(url) => save({ status: "done", url })} onReopen={() => save({ status: "building", url: undefined })} />
    </div>
  );
}

/** A round tick box with a 44 px target. The label is for screen readers; the row's heading says what is ticked. */
function Check({ checked, label, onChange }: { checked: boolean; label: string; onChange: () => void }) {
  return (
    <label className="relative grid size-11 shrink-0 cursor-pointer place-items-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer size-6 cursor-pointer appearance-none rounded-full bg-white ring-2 ring-zinc-300 transition-[background-color,box-shadow,transform] duration-150 ease-out ring-inset checked:bg-brand-700 checked:ring-brand-700 hover:ring-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:scale-90 dark:bg-zinc-900 dark:ring-zinc-600 dark:checked:bg-brand-400 dark:checked:ring-brand-400"
      />
      <Icon name="tick" size={14} strokeWidth={3} className="pointer-events-none absolute text-white opacity-0 transition-opacity duration-150 peer-checked:opacity-100 dark:text-brand-950" />
      <span className="sr-only">{label}</span>
    </label>
  );
}

/** CT-2: keep the project link in the account (signed in only; otherwise the server says no and nothing changes). */
function sendLink(projectId: string, url: string | null) {
  void fetch("/api/projects/submission", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId, url }) }).catch(() => undefined);
}

function Submit({ record, onSubmit, onReopen }: { record: ProjectProgress | undefined; onSubmit: (url: string) => void; onReopen: () => void }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const done = record?.status === "done" && record.url;
  return (
    <section aria-labelledby="submit-h" className="scroll-mt-24 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 md:p-6 dark:bg-zinc-900 dark:ring-white/10">
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-2xl ${done ? "bg-brass-100 text-brass-800 dark:bg-brass-900/60 dark:text-brass-200" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}>
          <Icon name="trophy" size={18} />
        </span>
        <div className="min-w-0">
          <h2 id="submit-h" className="scroll-mt-24 text-lg font-semibold tracking-tight">
            Submit your project
          </h2>
          <p className="text-card leading-6 text-zinc-600 dark:text-zinc-400">Share where it lives. It counts on every roadmap that has this project, and shows on your public profile if you turned that on.</p>
        </div>
      </div>
      {done ? (
        <div className="mt-4 flex flex-col gap-2">
          <p className="leading-7 break-words" role="status">
            Project done. Your link:{" "}
            <a href={record.url} target="_blank" rel="noopener noreferrer" className={textLink}>
              {record.url}
            </a>
          </p>
          <p className={`text-sm ${muted}`}>Put this link on your CV and in your GitHub profile. It counts on every roadmap that has this project.</p>
          <button type="button" onClick={onReopen} className="min-h-11 w-fit text-sm font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
            Change the link
          </button>
        </div>
      ) : (
        <form
          noValidate
          className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-start"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isProjectUrl(url)) {
              setError("Paste a full web link, such as https://github.com/you/project.");
              return;
            }
            setError(null);
            onSubmit(url.trim());
          }}
        >
          <div className="min-w-0 flex-1">
            <Field id="submit" label="Link to your project" hint="A repository, a demo or a write-up." error={error}>
              <input
                id="submit"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "submit-error" : "submit-hint"}
                className={fieldControl}
                placeholder="https://github.com/you/project"
              />
            </Field>
          </div>
          <button type="submit" className={`${primaryButtonSm} shrink-0 sm:mt-6`}>
            Mark project done
          </button>
        </form>
      )}
    </section>
  );
}
