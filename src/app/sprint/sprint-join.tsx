"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { AuthChoice } from "@/components/account/auth-choice";
import { useAccountState } from "@/components/account-link";
import { useMyPass } from "@/components/billing/my-pass";
import { primaryButton } from "@/components/ui";
import type { SprintField } from "@/lib/sprint/catalog";
import { SPRINT_EMAIL_CONSENT } from "@/lib/sprint/proof";

/** SP-2: pick your field, then one of its three projects, then start today (SP-1). */
export function SprintJoin({ fields }: { fields: SprintField[] }) {
  const account = useAccountState();
  const pass = useMyPass();
  const [fieldId, setFieldId] = useState("");
  const [projectId, setProjectId] = useState("");
  const [emails, setEmails] = useState(false);
  const [state, setState] = useState<{ busy: boolean; error: string | null; joined: boolean }>({ busy: false, error: null, joined: false });
  const ids = { field: useId(), project: useId(), emails: useId() };
  const field = fields.find((f) => f.id === fieldId);

  const join = async () => {
    setState({ busy: true, error: null, joined: false });
    const res = await fetch("/api/sprint", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ field: fieldId, projectId, emails }) }).catch(() => null);
    if (!res?.ok) {
      const body = (await res?.json().catch(() => null)) as { error?: string } | null;
      return setState({ busy: false, error: body?.error ?? "Something went wrong. Please try again.", joined: false });
    }
    setState({ busy: false, error: null, joined: true });
  };

  if (state.joined)
    return (
      <div role="status" className="mt-6 rounded-2xl bg-emerald-50 p-5 dark:bg-emerald-950">
        <p className="font-semibold">Your sprint has started. Today is day 1.</p>
        <Link href="/sprint/me" className={`${primaryButton} mt-3`}>
          Open my sprint
        </Link>
      </div>
    );

  return (
    <div className="mt-6 flex flex-col gap-6">
      <fieldset>
        <legend id={ids.field} className="font-semibold">
          1. The work you do today
        </legend>
        <div role="radiogroup" aria-labelledby={ids.field} className="mt-3 flex flex-wrap gap-2">
          {fields.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={fieldId === f.id}
              onClick={() => {
                setFieldId(f.id);
                setProjectId("");
              }}
              className={`min-h-11 rounded-full px-4 text-sm font-medium ring-1 transition ${fieldId === f.id ? "bg-brand-700 text-white ring-brand-700" : "bg-white ring-zinc-300 hover:bg-zinc-50 dark:bg-zinc-900 dark:ring-zinc-700"}`}
            >
              {f.field}
            </button>
          ))}
        </div>
      </fieldset>

      {field && (
        <fieldset>
          <legend id={ids.project} className="font-semibold">
            2. Your project
          </legend>
          <div role="radiogroup" aria-labelledby={ids.project} className="mt-3 grid gap-3 md:grid-cols-3">
            {field.projects.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={projectId === p.id}
                onClick={() => setProjectId(p.id)}
                className={`flex flex-col items-start rounded-2xl p-4 text-left ring-1 transition ${projectId === p.id ? "bg-brand-50 ring-2 ring-brand-700 dark:bg-brand-950/50 dark:ring-brand-400" : "bg-white ring-zinc-200 hover:ring-zinc-400 dark:bg-zinc-900 dark:ring-zinc-800"}`}
              >
                <span className="font-semibold">{p.title}</span>
                <span className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">
                  {p.difficulty[0].toUpperCase() + p.difficulty.slice(1)} · about {p.hours} hours · {p.lessons.length} lessons
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {account === "out" ? (
        <div>
          <p className="text-sm text-zinc-700 dark:text-zinc-300">Starting a sprint needs a free account (18 and over).</p>
          <AuthChoice reason="project" className="mt-3" />
        </div>
      ) : (
        <div>
          <p className="mb-4 flex items-start gap-3">
            <input id={ids.emails} type="checkbox" checked={emails} onChange={(e) => setEmails(e.target.checked)} className="mt-1 size-5 shrink-0 accent-brand-700" />
            <label htmlFor={ids.emails} className="text-sm leading-6">
              {SPRINT_EMAIL_CONSENT}
            </label>
          </p>
          <button type="button" className={primaryButton} disabled={!projectId || state.busy || account !== "in"} onClick={join}>
            {state.busy ? "Starting…" : "Start my sprint"}
          </button>
          {state.error && (
            <p role="alert" className="mt-3 text-sm text-rose-700 dark:text-rose-300">
              {state.error}
            </p>
          )}
        </div>
      )}
      {/* Owner (16 Dec): a Pro learner must not be told about the free trial. Shown only once we know there is no pass. */}
      {pass && !pass.active && (
        <p className="text-sm text-zinc-700 dark:text-zinc-300">
          The defence interview&apos;s full score is part of Pro; a free account gets a 2-question trial.
        </p>
      )}
    </div>
  );
}
