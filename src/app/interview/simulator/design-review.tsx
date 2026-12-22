"use client";

// SA-4: the setup screen for a design review (/interview/simulator?mode=project&project=…). The learner pastes a short
// summary of the design they made in the guided project; it goes to the interviewer as data and is not saved by itself.
import Link from "next/link";
import { MAX_DESIGN_SUMMARY, MIN_DESIGN_SUMMARY, PROJECT_QUESTIONS } from "@/lib/ai/interview-plan";
import { TRIAL_QUESTIONS } from "@/lib/ai/voice-interview";
import { Callout, fieldControl, Panel } from "@/components/app";
import { room } from "./room";

export function DesignReview({
  project,
  pro,
  hydrated,
  planning,
  error,
  summary,
  onSummary,
  onStart,
}: {
  project: { id: string; title: string };
  pro: "yes" | "trial" | "signin" | "no" | "unknown";
  hydrated: boolean;
  planning: boolean;
  error: { message: string; upgrade?: string } | null;
  summary: string;
  onSummary: (text: string) => void;
  onStart: () => void;
}) {
  const free = pro === "trial" || pro === "signin";
  const left = MIN_DESIGN_SUMMARY - summary.trim().length;
  return (
    <div className={`${room.ground} overflow-x-clip`}>
      <section aria-labelledby="review-title" className="mx-auto flex w-full max-w-[72rem] flex-col gap-6 px-4 pt-6 pb-24 md:px-8 md:pt-8">
        <h1 id="review-title" className="text-2xl leading-tight font-semibold tracking-tight text-balance md:text-h2 md:leading-9">
          Defend your AI system design
        </h1>
        <div className="max-w-2xl">
          <Panel>
            <div className="flex flex-col gap-5">
              <p className="text-card leading-7">
                Zarina asks {free ? TRIAL_QUESTIONS : PROJECT_QUESTIONS} questions about your design, out loud, like a senior architecture panel. You get a scored report at the end.
              </p>
              <div>
                <label htmlFor="design-summary" className="font-semibold">
                  Your design in a few lines
                </label>
                <p id="design-summary-hint" className={`mt-1 text-sm leading-6 ${room.soft}`}>
                  The problem, the design you chose and the one you rejected, what a person checks, the cost, and what your prototype showed. Leave out names and private data.
                </p>
                <textarea
                  id="design-summary"
                  aria-describedby="design-summary-hint design-summary-count"
                  className={`${fieldControl} mt-2 min-h-44 w-full py-2.5`}
                  maxLength={MAX_DESIGN_SUMMARY}
                  value={summary}
                  onChange={(e) => onSummary(e.target.value)}
                />
                <p id="design-summary-count" className={`mt-1 text-sm ${room.soft}`}>
                  {left > 0 ? `${left} more characters needed` : `${summary.length} of ${MAX_DESIGN_SUMMARY} characters`}
                </p>
              </div>
              {free && (
                <Callout>
                  This uses your free {TRIAL_QUESTIONS}-question AI interview. The full {PROJECT_QUESTIONS}-question review is part of Pro.
                </Callout>
              )}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                {pro === "no" ? (
                  <Link href="/pricing" className={room.action}>
                    Get Pro to defend your design
                  </Link>
                ) : (
                  <button type="button" onClick={onStart} disabled={!hydrated || planning || left > 0} className={room.action}>
                    {planning ? "Planning your review…" : "Start the design review"}
                  </button>
                )}
                <Link href={`/projects/${project.id}`} className={`${room.link} inline-flex min-h-11 items-center`}>
                  Back to the project
                </Link>
              </div>
            </div>
          </Panel>
          {error && (
            <p role="alert" className="mt-4 rounded-2xl bg-rose-50 p-3 text-sm leading-6 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100">
              {error.message}{" "}
              {error.upgrade && (
                <Link href={error.upgrade} className={room.link}>
                  See Pro
                </Link>
              )}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
