"use client";

// EX-5: the learner writes up a drill or lab in their own words and, with Pro (or a free account's two
// tries), gets a senior engineer's feedback on the fast model. Limits and sign-in are enforced on the server.
import Link from "next/link";
import { useState } from "react";
import { AiGate, useAiAccess } from "@/components/ai/ai-gate";
import { MAX_WRITEUP, MIN_WRITEUP, type PracticeReview as Review } from "@/lib/ai/practice-review";
import { fieldControl } from "@/components/app";
import { card, muted, primaryButton, textLink } from "@/components/ui";

export function PracticeReview({ kind, id, prompt, aiOn, draft }: { kind: "drill" | "lab" | "paper" | "mission"; id: string; prompt: string; aiOn: boolean; /** SA-2: text written elsewhere on the page; without it the learner writes here. */ draft?: string }) {
  const access = useAiAccess(aiOn);
  const [typed, setText] = useState("");
  const text = draft ?? typed;
  const [busy, setBusy] = useState(false);
  const [review, setReview] = useState<Review | null>(null);
  const [failure, setFailure] = useState<{ message: string; upgrade?: string } | null>(null);

  const send = async () => {
    setBusy(true);
    setFailure(null);
    try {
      const res = await fetch("/api/ai/practice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind, id, writeup: text }) });
      const data = (await res.json().catch(() => ({}))) as { review?: Review; error?: string; upgrade?: string };
      if (!res.ok || !data.review) return setFailure({ message: data.error ?? "We could not get feedback right now. Try again in a minute.", upgrade: data.upgrade });
      setReview(data.review);
    } catch {
      setFailure({ message: "We could not reach the reviewer. Check your connection and try again." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section aria-labelledby={`review-${id}`} className={card}>
      <h3 id={`review-${id}`} className="text-card font-semibold">
        {draft === undefined ? "Write it up, get" : "Get"} a senior engineer&apos;s feedback
      </h3>
      <p className={`mt-1 text-sm ${muted}`}>{prompt}</p>
      {draft === undefined && (
        <label className="mt-3 block">
          <span className="sr-only">Your write-up</span>
          <textarea className={`${fieldControl} min-h-32 w-full py-2.5`} maxLength={MAX_WRITEUP} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
      )}
      <div className="mt-3">
        <AiGate access={access} kind="practice" label="AI feedback">
          <button type="button" className={primaryButton} disabled={busy || text.trim().length < MIN_WRITEUP} onClick={send}>
            {busy ? "Reading your write-up…" : "Get AI feedback"}
          </button>
          {text.trim().length < MIN_WRITEUP && <p className={`mt-2 text-sm ${muted}`}>A few sentences, at least {MIN_WRITEUP} characters.</p>}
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
      {review && (
        <div aria-live="polite" className="mt-4 flex flex-col gap-3 leading-7">
          <p className="font-semibold">{review.verdict}</p>
          {review.strengths.length > 0 && (
            <div>
              <p className="text-sm font-semibold">What works</p>
              <ul className="list-disc pl-5">
                {review.strengths.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          {review.gaps.length > 0 && (
            <div>
              <p className="text-sm font-semibold">What is missing</p>
              <ul className="list-disc pl-5">
                {review.gaps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          <p>
            <span className="font-semibold">Next:</span> {review.next_step}
          </p>
        </div>
      )}
    </section>
  );
}
