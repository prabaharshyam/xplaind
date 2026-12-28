"use client";

// GR-1: paste a repository link, get a score for each rubric line, what to fix and five interview questions from the code.
import Link from "next/link";
import { useState } from "react";
import { AiGate, useAiAccess } from "@/components/ai/ai-gate";
import { Field, fieldControl } from "@/components/app";
import { card, muted, primaryButton, textLink } from "@/components/ui";
import type { RepoReview } from "@/lib/ai/repo-review";
import { useProgress } from "@/lib/browser/hooks";
import { guideKey } from "@/lib/roadmap/view";

export function RepoCheck({ projectId, aiOn }: { projectId: string; aiOn: boolean }) {
  const access = useAiAccess(aiOn);
  const saved = useProgress().projects?.[guideKey(projectId)]?.url ?? "";
  const [typed, setTyped] = useState<string | null>(null);
  const url = typed ?? (saved.startsWith("https://github.com/") ? saved : "");
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<RepoReview | null>(null);
  const [failure, setFailure] = useState<{ message: string; upgrade?: string } | null>(null);

  const check = async () => {
    setBusy(true);
    setFailure(null);
    setReview(null);
    try {
      const res = await fetch("/api/ai/repo", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ projectId, url: url.trim() }) });
      const data = (await res.json().catch(() => ({}))) as { review?: RepoReview; error?: string; upgrade?: string };
      if (!res.ok || !data.review) return setFailure({ message: data.error ?? "We could not check that repository right now. Try again in a minute.", upgrade: data.upgrade });
      setReview(data.review);
    } catch {
      setFailure({ message: "We could not reach the reviewer. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby="repo-check-h" className={`${card} md:p-6`}>
      <h2 id="repo-check-h" className="text-lg font-semibold tracking-tight">
        Get your repository checked by AI
      </h2>
      <p className={`mt-1 text-sm leading-6 ${muted}`}>A score for each line above, what to fix first, and five interview questions from your own code. Your repository must be public.</p>
      <div className="mt-4">
        <AiGate access={access} kind="practice" label="AI feedback">
          <form
            noValidate
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={(e) => {
              e.preventDefault();
              void check();
            }}
          >
            <div className="min-w-0 flex-1">
              <Field id="repo-url" label="GitHub repository link">
                <input id="repo-url" type="url" value={url} onChange={(e) => setTyped(e.target.value)} className={fieldControl} placeholder="https://github.com/you/project" />
              </Field>
            </div>
            <button type="submit" className={`${primaryButton} shrink-0`} disabled={busy || !url.trim()}>
              {busy ? "Reading your code…" : "Check my repository"}
            </button>
          </form>
        </AiGate>
      </div>
      {failure && (
        <p role="alert" className="mt-3 text-sm leading-6">
          {failure.message}{" "}
          {failure.upgrade && (
            <Link href={failure.upgrade} className={textLink}>
              See Pro
            </Link>
          )}
        </p>
      )}
      <div aria-live="polite">
        {review && (
          <div className="mt-6 flex flex-col gap-6 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <p>
              <span className="text-4xl font-semibold tracking-tight tabular-nums">{review.score}</span>
              <span className={muted}> out of 100</span>
            </p>
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {review.criteria.map((c) => (
                <li key={c.criterion} className="py-3">
                  <p className="flex justify-between gap-4 font-medium">
                    {c.criterion} <span className="tabular-nums">{c.score}</span>
                  </p>
                  <p className={`mt-1 text-sm leading-6 break-words ${muted}`}>{c.evidence}</p>
                </li>
              ))}
            </ul>
            {review.fixes.length > 0 && (
              <div>
                <h3 className="font-semibold">Fix these first</h3>
                <ol className="mt-2 list-decimal pl-5 leading-7 break-words">
                  {review.fixes.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ol>
              </div>
            )}
            {review.questions.length > 0 && (
              <div>
                <h3 className="font-semibold">Questions an interviewer could ask about your code</h3>
                <ol className="mt-2 flex list-decimal flex-col gap-3 pl-5 leading-7 break-words">
                  {review.questions.map((q) => (
                    <li key={q.question}>
                      {q.question}
                      {q.file && <span className={`block font-mono text-xs ${muted}`}>{q.file}</span>}
                      <details>
                        <summary className={`inline-flex min-h-11 cursor-pointer items-center text-sm font-medium ${textLink}`}>What a strong answer covers</summary>
                        <p className="text-sm leading-6">{q.look_for}</p>
                      </details>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            <p className={`text-sm leading-6 break-words ${muted}`}>
              AI can be wrong. It read {review.read.join(", ")}, and did not run your code. Your code is not kept. The score and link are, so your profile can show them.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
