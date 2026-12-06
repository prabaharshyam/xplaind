"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { muted, primaryButton, secondaryButton, textLink } from "@/components/ui";
import type { VoiceReport } from "@/lib/ai/voice-interview";
import type { SavedSummary } from "@/lib/interview/reports";
import { VoiceReportView, type Lessons } from "../simulator/voice-interviewer";

type Load = { kind: "loading" } | { kind: "signin" } | { kind: "error" } | { kind: "list"; reports: SavedSummary[] };
type Open = { id: string; report: VoiceReport; trial: boolean; shared: boolean } | null;

const when = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** VI-24: saved AI interview reports, newest first, with the score trend; each opens in full and can be deleted. */
export function MyInterviews({ roles, lessons }: { roles: Record<string, string>; lessons: Lessons }) {
  const [load, setLoad] = useState<Load>({ kind: "loading" });
  const [open, setOpen] = useState<Open>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    fetch("/api/interview/reports")
      .then(async (r) => (r.status === 401 || r.status === 503 ? setLoad({ kind: "signin" }) : r.ok ? setLoad({ kind: "list", reports: (await r.json()).reports }) : setLoad({ kind: "error" })))
      .catch(() => setLoad({ kind: "error" }));
  }, []);

  const openReport = async (id: string) => {
    setNote("Opening the report.");
    const r = await fetch(`/api/interview/reports/${id}`).catch(() => null);
    if (!r?.ok) return setNote("We could not open that report. Please try again.");
    const { saved } = (await r.json()) as { saved: { report: VoiceReport; trial: boolean; shared?: boolean } };
    setOpen({ id, report: saved.report, trial: saved.trial, shared: saved.shared === true });
    setNote("");
    window.scrollTo({ top: 0 });
  };

  const remove = async (id: string) => {
    const r = await fetch(`/api/interview/reports/${id}`, { method: "DELETE" }).catch(() => null);
    setConfirm(null);
    if (!r?.ok) return setNote("We could not delete that report. Please try again.");
    setOpen((o) => (o?.id === id ? null : o));
    setLoad((l) => (l.kind === "list" ? { kind: "list", reports: l.reports.filter((x) => x.id !== id) } : l));
    setNote("Report deleted.");
  };

  if (open)
    return (
      <div className="flex flex-col gap-6">
        <button type="button" onClick={() => setOpen(null)} className={`${textLink} min-h-11 self-start`}>
          ← All my interviews
        </button>
        <VoiceReportView report={open.report} readiness={null} trial={open.trial} reportId={open.id} lessons={lessons} saved shared={open.shared} />
        <DeleteButton id={open.id} confirm={confirm} setConfirm={setConfirm} onDelete={remove} />
        <p className="sr-only" aria-live="polite">
          {note}
        </p>
      </div>
    );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">My interviews</h1>
        <p className={`mt-2 leading-7 ${muted}`}>Every AI interview report, kept in your account until you delete it. Open one to practise a weak answer again.</p>
      </div>
      <p className="sr-only" aria-live="polite">
        {note}
      </p>
      {load.kind === "loading" && <p className={muted}>Loading your interviews…</p>}
      {load.kind === "error" && <p role="alert">We could not load your interviews. Please refresh the page.</p>}
      {load.kind === "signin" && (
        <p className="leading-7">
          <Link href="/signin?next=/interview/reports" className={textLink}>
            Sign in
          </Link>{" "}
          to see the reports of your AI interviews.
        </p>
      )}
      {load.kind === "list" && load.reports.length === 0 && (
        <div className="flex flex-col items-start gap-4">
          <p className="leading-7">No interviews yet. Finish an AI mock interview and its report is saved here. The first one is always the humblest.</p>
          <Link href="/interview/simulator" className={primaryButton}>
            Start a mock interview
          </Link>
        </div>
      )}
      {load.kind === "list" && load.reports.length > 0 && (
        <ol className="flex flex-col gap-3">
          {load.reports.map((r, i) => {
            const older = load.reports[i + 1];
            const change = older && older.pathId === r.pathId ? r.score - older.score : null;
            return (
              <li key={r.id} className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-zinc-800">
                <div className="min-w-0">
                  <p className="font-semibold">{roles[r.pathId] ?? "Any AI role"}</p>
                  <p className={`text-sm ${muted}`}>
                    {when(r.at)} · {r.questions.length} answered{r.verdict ? ` · ${r.verdict}` : ""}
                    {r.trial ? " · free interview" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-right tabular-nums">
                    <span className="text-xl font-semibold">{r.score}</span>
                    <span className={muted}> / 100</span>
                    {change !== null && change !== 0 && (
                      <span className={`block text-xs ${change > 0 ? "text-emerald-800 dark:text-emerald-400" : "text-rose-800 dark:text-rose-400"}`}>
                        {change > 0 ? `Up ${change}` : `Down ${-change}`} on the one before
                      </span>
                    )}
                  </p>
                  <button type="button" onClick={() => void openReport(r.id)} className={secondaryButton}>
                    Open<span className="sr-only"> the report from {when(r.at)}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

function DeleteButton({ id, confirm, setConfirm, onDelete }: { id: string; confirm: string | null; setConfirm: (v: string | null) => void; onDelete: (id: string) => void }) {
  if (confirm !== id)
    return (
      <button type="button" onClick={() => setConfirm(id)} className={`${textLink} min-h-11 self-start text-rose-800 dark:text-rose-300`}>
        Delete this report
      </button>
    );
  return (
    <div role="group" aria-label="Delete this report?" className="flex flex-col gap-3 rounded-2xl bg-rose-50 p-4 sm:flex-row sm:items-center dark:bg-rose-950/40">
      <p className="leading-7">Delete this report for good? Your readiness score stays.</p>
      <div className="flex gap-3">
        <button type="button" onClick={() => onDelete(id)} className={primaryButton}>
          Delete
        </button>
        <button type="button" onClick={() => setConfirm(null)} className={secondaryButton}>
          Keep it
        </button>
      </div>
    </div>
  );
}
