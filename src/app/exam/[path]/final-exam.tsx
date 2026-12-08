"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { primaryButton, secondaryButton, textLink } from "@/components/ui";
import { splitStem } from "@/lib/text";

type Question = { id: string; stem: string; options: { id: string; text: string }[] };
type Attempt = { attemptId: string; endsAt: string; questions: Question[] };
type State = { status: "locked" | "ready" | "in_progress" | "passed" } | { status: "wait"; retakeAt: string };
type Standing = { lessonsDone: number; lessonsTotal: number; questions: number; minutes: number; passMark: number; state: State; best: { score: number; total: number } | null; attempt: Attempt | null };
type Result = { score: number; total: number; passMark: number; passed: boolean; late: boolean; revisit: { id: string; title: string }[] };

const saveKey = (id: string) => `xp-exam-${id}`;
const clock = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
const istTime = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** EX-1: a role's final exam, from the rules screen to the result. */
export function FinalExam({ pathId, roleName }: { pathId: string; roleName: string }) {
  const [standing, setStanding] = useState<Standing | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const sent = useRef(false);

  const open = (a: Attempt) => {
    setAttempt(a);
    try {
      setAnswers(JSON.parse(localStorage.getItem(saveKey(a.attemptId)) ?? "{}") as Record<string, string>);
    } catch {
      setAnswers({});
    }
  };

  useEffect(() => {
    let live = true;
    void fetch(`/api/final-exam?path=${encodeURIComponent(pathId)}`)
      .then(async (r) => (r.ok ? ((await r.json()) as Standing) : Promise.reject(new Error(((await r.json().catch(() => null)) as { error?: string } | null)?.error ?? "Could not load the exam."))))
      .then((s) => {
        if (!live) return;
        setStanding(s);
        if (s.attempt) open(s.attempt);
      })
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [pathId]);

  const submit = useCallback(async () => {
    if (!attempt || sent.current) return;
    sent.current = true;
    setBusy(true);
    const res = await fetch("/api/final-exam", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ attemptId: attempt.attemptId, answers }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as (Result & { error?: string }) | null;
    setBusy(false);
    if (!res?.ok || !body) {
      sent.current = false;
      return setError(body?.error ?? "Could not send your answers. Check your connection and press Submit again.");
    }
    localStorage.removeItem(saveKey(attempt.attemptId));
    setResult(body);
    setAttempt(null);
    window.scrollTo({ top: 0 });
  }, [attempt, answers]);

  // The clock: counts down from the server's end time and submits at zero.
  useEffect(() => {
    if (!attempt) return;
    const tick = () => {
      const ms = new Date(attempt.endsAt).getTime() - Date.now();
      setLeft(ms);
      if (ms <= 0) void submit();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [attempt, submit]);

  const choose = (qid: string, oid: string) =>
    setAnswers((a) => {
      const next = { ...a, [qid]: oid };
      if (attempt) localStorage.setItem(saveKey(attempt.attemptId), JSON.stringify(next));
      return next;
    });

  const start = async () => {
    setError(null);
    setBusy(true);
    const res = await fetch("/api/final-exam", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pathId }) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as (Attempt & { error?: string }) | null;
    setBusy(false);
    if (!res?.ok || !body?.attemptId) return setError(body?.error ?? "Could not start the exam. Please try again.");
    sent.current = false;
    open(body);
  };

  if (result)
    return (
      <section aria-labelledby="result-heading" className="flex flex-col gap-4" role="status">
        <h2 id="result-heading" className="text-2xl font-semibold">
          {result.passed ? "You passed" : result.late ? "Time ran out" : "Not this time"}
        </h2>
        <p className="text-4xl font-semibold tabular-nums">
          {result.score} <span className="text-xl font-normal text-zinc-600 dark:text-zinc-400">of {result.total}</span>
        </p>
        <p className="leading-7 text-zinc-700 dark:text-zinc-300">
          {result.passed
            ? `The pass mark is ${result.passMark}. Your certificate also needs a guided project link; claim it in Settings.`
            : result.late
              ? "Your answers arrived after the 60 minutes were up, so this try does not count. You can try again in 24 hours."
              : `The pass mark is ${result.passMark}. You can try again in 24 hours, with a new set of questions.`}
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={result.passed ? "/settings#cert-heading" : `/roadmap/${pathId}`} className={primaryButton}>
            {result.passed ? "Get my certificate" : "Back to the roadmap"}
          </Link>
        </div>
        {result.revisit.length > 0 && (
          <div className="flex flex-col gap-2">
            <h3 className="font-semibold">Lessons to revisit</h3>
            <ul className="flex flex-col gap-1">
              {result.revisit.map((l) => (
                <li key={l.id}>
                  <Link href={`/stop/${l.id}`} className={textLink}>
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    );

  if (attempt) {
    const answered = attempt.questions.filter((q) => answers[q.id]).length;
    const low = left < 5 * 60_000;
    return (
      <form
        className="flex flex-col gap-8"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="sticky top-20 z-10 flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white/95 px-4 py-3 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/95">
          <span className="text-sm tabular-nums">
            {answered} of {attempt.questions.length} answered
          </span>
          <span className={`font-mono text-lg font-semibold tabular-nums ${low ? "text-rose-700 dark:text-rose-400" : ""}`} aria-label={`Time left ${clock(left)}`}>
            {clock(left)}
          </span>
        </div>
        {attempt.questions.map((q, n) => {
          const { text, code } = splitStem(q.stem);
          return (
            <fieldset key={q.id} className="flex min-w-0 flex-col gap-2">
              <legend className="mb-2 font-medium">
                {n + 1}. {text}
              </legend>
              {code && (
                <pre tabIndex={0} aria-label="Code" className="overflow-x-auto rounded-2xl bg-zinc-100 p-3 font-mono text-sm leading-6 dark:bg-zinc-900">
                  <code>{code}</code>
                </pre>
              )}
              {q.options.map((o, k) => (
                <label
                  key={o.id}
                  className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border border-zinc-200 bg-white px-3 py-2.5 transition-colors duration-150 hover:border-zinc-400 has-[:checked]:border-brand-700 has-[:checked]:bg-brand-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:has-[:checked]:border-brand-300 dark:has-[:checked]:bg-brand-950/50"
                >
                  <span className="relative grid size-8 shrink-0">
                    <input type="radio" name={`exam-${q.id}`} className="peer absolute inset-0 size-8 cursor-pointer appearance-none rounded-full" checked={answers[q.id] === o.id} onChange={() => choose(q.id, o.id)} />
                    <span aria-hidden="true" className="pointer-events-none grid size-8 place-items-center rounded-full bg-zinc-100 font-mono text-sm font-semibold text-zinc-700 peer-checked:bg-brand-700 peer-checked:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:peer-checked:bg-brand-300 dark:peer-checked:text-brand-950">
                      {"ABCDEFGH"[k]}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{o.text}</span>
                </label>
              ))}
            </fieldset>
          );
        })}
        <div className="flex flex-col gap-2">
          {answered < attempt.questions.length && <p className="text-sm text-zinc-600 dark:text-zinc-400">{attempt.questions.length - answered} questions are still unanswered. Unanswered questions score nothing.</p>}
          <button type="submit" className={primaryButton} disabled={busy}>
            {busy ? "Sending…" : "Submit my answers"}
          </button>
          {error && (
            <p role="alert" className="text-sm text-rose-800 dark:text-rose-300">
              {error}
            </p>
          )}
        </div>
      </form>
    );
  }

  if (!standing)
    return error ? (
      <p role="alert" className="text-rose-800 dark:text-rose-300">
        {error}
      </p>
    ) : (
      <p className="text-zinc-600 dark:text-zinc-400">Loading the exam…</p>
    );

  const { state } = standing;
  return (
    <section className="flex flex-col gap-4">
      <ul className="flex flex-col gap-1 leading-7 text-zinc-700 dark:text-zinc-300">
        <li>{standing.questions} multiple-choice questions from every stage of the {roleName} roadmap</li>
        <li>{standing.minutes} minutes; it submits on its own when time is up</li>
        <li>
          Pass with {standing.passMark} or more right ({Math.round((standing.passMark / Math.max(1, standing.questions)) * 100)}%)
        </li>
        <li>One try every 24 hours, with new questions each time</li>
      </ul>
      {state.status === "locked" && (
        <p className="leading-7">
          It opens when every lesson on the roadmap is done. You have done <span className="tabular-nums">{standing.lessonsDone} of {standing.lessonsTotal}</span>.{" "}
          <Link href={`/roadmap/${pathId}`} className={textLink}>
            Continue the roadmap
          </Link>
        </p>
      )}
      {state.status === "wait" && <p className="leading-7">You can try again from {istTime(state.retakeAt)}. Use the time to revisit the lessons you found hard.</p>}
      {state.status === "passed" && (
        <>
          <p className="leading-7">
            You passed{standing.best ? ` with ${standing.best.score} of ${standing.best.total}` : ""}. Claim your certificate in Settings once a guided project link is in.
          </p>
          <Link href="/settings#cert-heading" className={`${secondaryButton} self-start`}>
            Go to certificates
          </Link>
        </>
      )}
      {state.status === "ready" && (
        <button type="button" className={`${primaryButton} self-start`} onClick={() => void start()} disabled={busy}>
          {busy ? "Starting…" : "Start the exam"}
        </button>
      )}
      {error && (
        <p role="alert" className="text-sm text-rose-800 dark:text-rose-300">
          {error}
        </p>
      )}
    </section>
  );
}
