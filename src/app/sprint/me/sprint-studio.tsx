"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useState } from "react";
import { Icon } from "@/components/art/icons";
import { AuthChoice } from "@/components/account/auth-choice";
import { useAccountState } from "@/components/account-link";
import { primaryButton, secondaryButton } from "@/components/ui";
import { AppPageHeader, EmptyState } from "@/components/app";
import { Skeleton } from "@/components/skeleton";
import type { SprintProject } from "@/lib/sprint/catalog";
import { sprintEnd, sprintLabel, sprintPhase, type SprintPhase } from "@/lib/sprint/dates";
import type { SprintNumber } from "@/lib/sprint/proof";
import type { SprintCheckin, SprintEntry } from "@/lib/sprint/server";
import { ProTag } from "@/components/pro-tag";

type State = { today: string; sprint: { entry: SprintEntry; checkins: SprintCheckin[] } | null; done: string[] };

const card = "rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10";
const input = "mt-1 w-full rounded-2xl border border-zinc-300 bg-white px-3 py-2 text-base dark:border-zinc-700 dark:bg-zinc-950";

async function send(url: string, body: unknown): Promise<string | null> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).catch(() => null);
  if (res?.ok) return null;
  const b = (await res?.json().catch(() => null)) as { error?: string } | null;
  return b?.error ?? "Something went wrong. Please try again.";
}

function phaseText(p: SprintPhase): string {
  if (p.kind === "build") return `Week ${p.week} of 4 · day ${p.day}`;
  if (p.kind === "defend") return `Ship and defend · ${p.daysLeft} ${p.daysLeft === 1 ? "day" : "days"} left`;
  return "Sprint finished";
}

/** SP-3 to SP-7: the learner's sprint, week by week. */
export function SprintStudio({ projects }: { projects: Record<string, SprintProject> }) {
  const account = useAccountState();
  const [state, setState] = useState<State | null>(null);
  const load = useCallback(() => {
    fetch("/api/sprint")
      .then((r) => (r.ok ? (r.json() as Promise<State>) : null))
      .then(setState)
      .catch(() => setState(null));
  }, []);
  useEffect(() => {
    if (account === "in") load();
  }, [account, load]);

  if (account === "out")
    return (
      <section aria-labelledby="sm-h">
        <h1 id="sm-h" className="text-2xl font-semibold tracking-tight md:text-h2">
          My Proof Sprint
        </h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">Sign in to see your sprint.</p>
        <AuthChoice reason="project" className="mt-4" />
      </section>
    );
  // UX-32 (audit row 15): with accounts paused there is nothing to load, so say so instead of loading forever.
  if (account === "off")
    return (
      <div className="flex flex-col gap-6">
        <AppPageHeader label="career · proof sprint" title="My Proof Sprint" subtitle="Your four weeks: the project, weekly check-ins and the proof page you share." />
        <EmptyState
          icon="target"
          tone="amber"
          title="Sign-ups are paused for a short while"
          text="Your sprint needs an account, so it opens here once sign-ups are back. Everything else on the site works without one."
          action={
            <Link href="/sprint" className={secondaryButton}>
              See how the sprint works
            </Link>
          }
        />
      </div>
    );
  if (account !== "in" || !state) return <Skeleton label="Loading your sprint…" rows={4} />;
  if (!state.sprint)
    return (
      // UX-33 (batch 5): the no-sprint state as an empty state that shows what the four weeks hold.
      <div className="flex flex-col gap-6">
        <AppPageHeader label="career · proof sprint" title="My Proof Sprint" subtitle="Your four weeks: the project, weekly check-ins and the proof page you share." />
        <EmptyState
          icon="target"
          tone="amber"
          title="No sprint yet"
          text={<>You have not started a sprint yet. Start today and finish by {sprintLabel(sprintEnd(state.today))}.</>}
          action={
            <Link href="/sprint#join" className={primaryButton}>
              Start my sprint
            </Link>
          }
        />
      </div>
    );

  const { entry, checkins } = state.sprint;
  const project = projects[entry.project_id];
  const phase = sprintPhase(entry.sprint_start, state.today);
  const done = new Set(state.done);
  const lessons = project?.lessons ?? [];
  const shipped = Boolean(entry.shipped_at);
  const openWeeks = phase.kind === "build" ? phase.week : 4;

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
          {phaseText(phase)} · build ends {sprintLabel(sprintEnd(entry.sprint_start))}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">{project?.title ?? "Your project"}</h1>
        {project && (
          <Link href={`/projects/${project.id}`} className="mt-2 inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
            Open the project guide
          </Link>
        )}
      </header>

      <section aria-labelledby="ls-h" className={card}>
        <h2 id="ls-h" className="font-semibold">
          The lessons this project needs ({lessons.filter((l) => done.has(l.id)).length} of {lessons.length} done)
        </h2>
        <ol className="mt-3 flex flex-col gap-1">
          {lessons.map((l) => (
            <li key={l.id}>
              <Link href={`/stop/${l.id}`} className="flex min-h-11 items-center gap-2 rounded-2xl px-2 hover:bg-zinc-50 dark:hover:bg-zinc-800">
                <Icon name="tick" size={16} className={done.has(l.id) ? "text-emerald-700 dark:text-emerald-400" : "text-zinc-300 dark:text-zinc-700"} />
                <span>
                  {l.title} <ProTag id={l.id} level={l.level} />
                </span>
                <span className="sr-only">{done.has(l.id) ? "(done)" : "(not done)"}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <Checkins key={checkins.length} openWeeks={openWeeks} checkins={checkins} onSaved={load} />

      <ShipForm entry={entry} onSaved={load} />

      {shipped && <AfterShip entry={entry} onSaved={load} />}
    </div>
  );
}

function Checkins({ openWeeks, checkins, onSaved }: { openWeeks: number; checkins: SprintCheckin[]; onSaved: () => void }) {
  const byWeek = new Map(checkins.map((c) => [c.week, c.shipped]));
  const current = Math.max(1, openWeeks);
  const [text, setText] = useState(byWeek.get(current) ?? "");
  const [msg, setMsg] = useState<string | null>(null);
  const id = useId();
  return (
    <section aria-labelledby="ci-h" className={card}>
      <h2 id="ci-h" className="font-semibold">
        Weekly check-in
      </h2>
      <ul className="mt-3 flex flex-col gap-2 text-sm">
        {[1, 2, 3, 4].map((w) => (
          <li key={w} className="flex gap-3">
            <span className="w-16 shrink-0 font-medium">Week {w}</span>
            <span className="text-zinc-700 dark:text-zinc-300">{byWeek.get(w) ?? (w <= openWeeks ? "Not yet" : "—")}</span>
          </li>
        ))}
      </ul>
      {openWeeks > 0 && (
        <form
          className="mt-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const err = await send("/api/sprint/checkin", { week: current, shipped: text });
            setMsg(err ?? "Saved.");
            if (!err) onSaved();
          }}
        >
          <label htmlFor={id} className="text-sm font-medium">
            Week {current}: what did you ship?
          </label>
          <input id={id} className={input} value={text} maxLength={280} onChange={(e) => setText(e.target.value)} placeholder="Built the test set of 20 questions" />
          <button type="submit" className={`${secondaryButton} mt-3`}>
            Save check-in
          </button>
          {msg && (
            <p role="status" className="mt-2 text-sm">
              {msg}
            </p>
          )}
        </form>
      )}
    </section>
  );
}

function ShipForm({ entry, onSaved }: { entry: SprintEntry; onSaved: () => void }) {
  const saved = Array.isArray(entry.numbers) ? (entry.numbers as SprintNumber[]) : [];
  const [demoUrl, setDemo] = useState(entry.demo_url ?? "");
  const [repoUrl, setRepo] = useState(entry.repo_url ?? "");
  const [writeup, setWriteup] = useState(entry.writeup ?? "");
  const [numbers, setNumbers] = useState<SprintNumber[]>(saved.length ? saved : [{ label: "", value: "" }, { label: "", value: "" }]);
  const [msg, setMsg] = useState<string | null>(null);
  const ids = { demo: useId(), repo: useId(), writeup: useId() };
  return (
    <section aria-labelledby="sh-h" className={card}>
      <h2 id="sh-h" className="font-semibold">
        {entry.shipped_at ? "Your shipped project" : "Ship your project"}
      </h2>
      <form
        className="mt-3 flex flex-col gap-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const err = await send("/api/sprint/ship", { demoUrl, repoUrl, writeup, numbers: numbers.filter((n) => n.label || n.value) });
          setMsg(err ?? "Shipped. Well done.");
          if (!err) onSaved();
        }}
      >
        <div>
          <label htmlFor={ids.demo} className="text-sm font-medium">
            Demo link
          </label>
          <input id={ids.demo} type="url" inputMode="url" className={input} value={demoUrl} onChange={(e) => setDemo(e.target.value)} placeholder="https://" />
        </div>
        <div>
          <label htmlFor={ids.repo} className="text-sm font-medium">
            Code link
          </label>
          <input id={ids.repo} type="url" inputMode="url" className={input} value={repoUrl} onChange={(e) => setRepo(e.target.value)} placeholder="https://github.com/…" />
        </div>
        <div>
          <label htmlFor={ids.writeup} className="text-sm font-medium">
            The problem and how you built it
          </label>
          <textarea id={ids.writeup} rows={5} maxLength={1200} className={input} value={writeup} onChange={(e) => setWriteup(e.target.value)} />
        </div>
        <fieldset>
          <legend className="text-sm font-medium">2 or 3 numbers you measured</legend>
          <div className="mt-1 flex flex-col gap-2">
            {numbers.map((n, i) => (
              <div key={i} className="grid grid-cols-[1fr_7rem] gap-2">
                <input aria-label={`Number ${i + 1}: what you measured`} className={input} value={n.label} maxLength={40} placeholder="Correct on 20 test questions" onChange={(e) => setNumbers(numbers.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} />
                <input aria-label={`Number ${i + 1}: result`} className={input} value={n.value} maxLength={24} placeholder="17 of 20" onChange={(e) => setNumbers(numbers.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
              </div>
            ))}
          </div>
          {numbers.length < 3 && (
            <button type="button" className="mt-2 min-h-11 text-sm font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300" onClick={() => setNumbers([...numbers, { label: "", value: "" }])}>
              Add a third number
            </button>
          )}
        </fieldset>
        <div>
          <button type="submit" className={primaryButton}>
            {entry.shipped_at ? "Save changes" : "Ship it"}
          </button>
          {msg && (
            <p role="status" className="mt-2 text-sm">
              {msg}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

function AfterShip({ entry, onSaved }: { entry: SprintEntry; onSaved: () => void }) {
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <section aria-labelledby="pf-h" className={card}>
      <h2 id="pf-h" className="font-semibold">
        Show it off
      </h2>
      <div className="mt-3 flex flex-wrap gap-3">
        <Link href="/interview/simulator?mode=project" className={primaryButton}>
          Talk it through in a mock interview
        </Link>
        <button
          type="button"
          aria-pressed={entry.public}
          className={secondaryButton}
          onClick={async () => {
            const err = await send("/api/sprint/public", { public: !entry.public });
            setMsg(err);
            if (!err) onSaved();
          }}
        >
          {entry.public ? "Hide my proof page" : "Turn on my proof page"}
        </button>
      </div>
      {entry.public && (
        <p className="mt-3 text-sm">
          Your proof page:{" "}
          <Link href={`/proof/${entry.proof_id}`} className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
            open and share it
          </Link>
          . Anyone with the link can see it; search engines do not list it.
        </p>
      )}
      {msg && (
        <p role="alert" className="mt-2 text-sm text-rose-700 dark:text-rose-300">
          {msg}
        </p>
      )}
    </section>
  );
}
