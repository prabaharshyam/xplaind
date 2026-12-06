"use client";

import Link from "next/link";
import { track } from "@/lib/browser/analytics";
import { useState } from "react";
import { Celebrate } from "@/components/celebrate";
import { McqQuiz, type McqQuestion } from "@/components/mcq-quiz";
import { TopicStatus } from "@/components/roadmap/topic-status";
import { muted, primaryButton, textLink } from "@/components/ui";
import { sendFunnel } from "@/components/funnel-ping";
import { useProgress } from "@/lib/browser/hooks";
import { setStop } from "@/lib/browser/progress-store";
import { todayInIST } from "@/lib/dates";
import {
  CHECK_PASS_PERCENT,
  afterCheck,
  isProjectUrl,
  markDone,
  passesCheck,
  statusOf,
} from "@/lib/roadmap/progress";
import type { StopProgress } from "@/lib/roadmap/types";

export type CheckQuestionView = McqQuestion;

type Check = { type: "mcq"; questions: CheckQuestionView[] } | { type: "project"; brief: string };

/** FUN-4: one dry line under "Lesson done", picked when the learner finishes. */
const PASS_LINES = ["Nice. That one trips up seniors too.", "Filed under things you now know.", "One more off the road.", "Chai earned."];

const STATUS_TEXT = { not_started: "Not started", in_progress: "In progress", done: "Done" } as const;
const HOW_TEXT = { check: "passed the check", project: "project submitted", self_marked: "you marked it done", self_skipped: "you said you already know this" } as const;

/** RM-7 and RM-8: status, the check or project, and "I already know this". Saved on this device. */
export function StopProgressPanel({ stopId, title, check, interviewQuestion }: { stopId: string; title: string; check: Check; interviewQuestion?: string }) {
  const progress = useProgress();
  const record = progress.stops[stopId] as StopProgress | undefined;
  const status = statusOf(progress.stops, stopId);
  const [party, setParty] = useState<{ message: string; line: string } | null>(null);
  const celebrate = (message: string) => {
    if (status !== "done") {
      setParty({ message, line: PASS_LINES[Math.floor(Math.random() * PASS_LINES.length)] });
      // AN-1: the very first lesson a learner finishes on this device, counted without an identifier.
      if (!Object.values(progress.stops).some((s) => s?.status === "done")) sendFunnel("first_lesson");
      track("stop_done", { stop_id: stopId }); // AN-2
    }
  };

  return (
    <div className="mt-3 flex flex-col gap-4">
      {party && <Celebrate message={party.message} line={party.line} onDone={() => setParty(null)} />}
      <p aria-live="polite">
        <span className={muted}>Your status: </span>
        <span className="font-medium">{STATUS_TEXT[status]}</span>
        {record?.how && <span className={muted}> ({HOW_TEXT[record.how]})</span>}
        {record?.score !== undefined && record.how !== "check" && <span className={muted}>. Best check score {record.score}%</span>}
      </p>

      {check.type === "mcq" ? (
        <McqCheck
          stopId={stopId}
          questions={check.questions}
          onPassed={(p) => celebrate(p === 100 ? "Perfect score. Lesson done" : "Lesson done")}
        />
      ) : (
        <ProjectCheck stopId={stopId} brief={check.brief} savedUrl={record?.projectUrl} onDone={() => celebrate("Your project is in. Lesson done")} />
      )}

      {/* PS-3: right after the check, when the learner feels most ready, the next step is saying it out loud. */}
      {status === "done" && record?.how === "check" && (
        <div className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-950/40">
          <p className="leading-7">Right. Could you explain it to an interviewer? Answer one question on this topic out loud and get a score.</p>
          <Link href={interviewQuestion ? `/interview/simulator?question=${interviewQuestion}` : "/interview/simulator"} prefetch={false} className={`mt-3 ${primaryButton}`}>
            Answer it out loud
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        <p className="text-sm font-medium">Or set it yourself</p>
        <TopicStatus stopId={stopId} title={title} />
        <p className={`text-sm ${muted}`}>
          Done and Skip count towards your roadmap. Skip means you already know it; a later test can show it again if you miss its questions.
        </p>
        <Link href="/paths" className={`mt-2 ${textLink}`}>
          See all paths
        </Link>
      </div>
    </div>
  );
}

function McqCheck({ stopId, questions, onPassed }: { stopId: string; questions: CheckQuestionView[]; onPassed: (percent: number) => void }) {
  const progress = useProgress();
  return (
    <McqQuiz
      questions={questions}
      intro={`${questions.length} quick questions. Get ${CHECK_PASS_PERCENT}% or more to finish this step.`}
      verdict={(p) => (passesCheck(p) ? "Step done. Well done." : `You need ${CHECK_PASS_PERCENT}% to finish. Review the answers and try again.`)}
      retryLabel="Try the check again"
      onScored={(p) => {
        // SU-2: anyone can take the check; saving the score needs an account.
        const saved = setStop(stopId, afterCheck(progress.stops[stopId] as StopProgress | undefined, p, todayInIST()));
        if (saved && passesCheck(p)) onPassed(p);
      }}
    />
  );
}

function ProjectCheck({ stopId, brief, savedUrl, onDone }: { stopId: string; brief: string; savedUrl?: string; onDone: () => void }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="flex flex-col gap-3"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!isProjectUrl(url)) {
          setError("Paste a full web link, starting with https://");
          return;
        }
        setError(null);
        if (!setStop(stopId, markDone("project", todayInIST(), url.trim()))) return; // SU-2: kept until they sign up
        onDone();
        setUrl("");
      }}
    >
      <p className="leading-7">
        <span className="font-medium">Project:</span> {brief}
      </p>
      {savedUrl && (
        <p className="text-sm break-all">
          Your project:{" "}
          <a href={savedUrl} className={textLink} rel="noopener noreferrer nofollow" target="_blank">
            {savedUrl}
          </a>
        </p>
      )}
      <label htmlFor={`project-${stopId}`} className="font-medium">
        {savedUrl ? "Change the link to your project" : "Link to your project (GitHub, a shared doc or a demo)"}
      </label>
      <input
        id={`project-${stopId}`}
        type="url"
        inputMode="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `project-${stopId}-error` : undefined}
        placeholder="https://"
        className="min-h-12 rounded-2xl border border-zinc-400 px-3 py-2 dark:border-zinc-600 dark:bg-zinc-950"
      />
      {error && (
        <p id={`project-${stopId}-error`} className="text-sm text-rose-800 dark:text-rose-400">
          {error}
        </p>
      )}
      <button type="submit" className={primaryButton}>
        Submit my project
      </button>
    </form>
  );
}
