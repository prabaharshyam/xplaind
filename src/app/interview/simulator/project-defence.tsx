"use client";

// SP-6: the setup screen for defending a Proof Sprint project (/interview/simulator?mode=project). It
// only reads where the learner stands; the server reads the project itself when the defence is planned.
import Link from "next/link";
import { useEffect, useState } from "react";
import { PROJECT_QUESTIONS } from "@/lib/ai/interview-plan";
import { TRIAL_QUESTIONS } from "@/lib/ai/voice-interview";
import { room } from "./room";

type Sprint = { kind: "loading" } | { kind: "signin" } | { kind: "none" } | { kind: "ready"; title: string };
type SprintReply = { sprint?: { entry?: { project_id?: string; shipped_at?: string | null; writeup?: string | null } } | null };

export function ProjectDefence({
  titles,
  pro,
  hydrated,
  planning,
  error,
  onStart,
}: {
  titles: Record<string, string>;
  pro: "yes" | "trial" | "signin" | "no" | "unknown";
  hydrated: boolean;
  planning: boolean;
  error: { message: string; upgrade?: string; sprint?: string } | null;
  onStart: () => void;
}) {
  const [sprint, setSprint] = useState<Sprint>({ kind: "loading" });
  useEffect(() => {
    let live = true;
    fetch("/api/sprint")
      .then(async (r) => {
        if (!live) return;
        if (r.status === 401) return setSprint({ kind: "signin" });
        const entry = r.ok ? ((await r.json()) as SprintReply).sprint?.entry : null;
        if (!live) return;
        setSprint(entry?.project_id && entry.shipped_at && entry.writeup ? { kind: "ready", title: titles[entry.project_id] ?? "Your sprint project" } : { kind: "none" });
      })
      .catch(() => live && setSprint({ kind: "none" }));
    return () => {
      live = false;
    };
  }, [titles]);

  const free = pro === "trial" || pro === "signin";
  const count = free ? TRIAL_QUESTIONS : PROJECT_QUESTIONS;
  const noProject = sprint.kind === "none" || !!error?.sprint;

  return (
    <div className={`${room.ground} overflow-x-clip`}>
      <section aria-labelledby="defence-title" className="mx-auto flex max-w-3xl flex-col gap-6 px-4 pt-12 pb-16 sm:px-8 md:pt-20">
        <h1 id="defence-title" className="text-[clamp(2.25rem,5vw,3.5rem)] leading-[1.05] font-medium tracking-[-0.04em]">
          Defend your sprint project
        </h1>
        <p role="status" className="sr-only">
          {sprint.kind === "loading" ? "Loading your sprint project." : planning ? "Planning your defence." : ""}
        </p>
        {sprint.kind === "ready" && <p className="text-xl leading-8 font-medium">{sprint.title}</p>}
        {noProject ? (
          <p className="text-lg leading-8">
            You have no shipped sprint project yet. Ship it first, then come back to defend it.{" "}
            <Link href="/sprint/me" className={room.link}>
              Go to my sprint
            </Link>
          </p>
        ) : (
          <>
            <p className="max-w-[38rem] text-lg leading-8">
              Zarina asks {count} questions about your own project, out loud: why you built it that way, how you measured your numbers
              {free ? "" : ", where it fails, cost and scale, and what you would do next"}. You get a scored report at the end.
            </p>
            {free && (
              <p className={`text-base leading-7 ${room.soft}`}>
                This uses your free {TRIAL_QUESTIONS}-question AI interview. The full {PROJECT_QUESTIONS}-question defence is part of Pro.
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              {pro === "no" ? (
                <Link href="/pricing" className={room.action}>
                  Get Pro to defend your project
                </Link>
              ) : (
                <button type="button" onClick={onStart} disabled={!hydrated || planning || sprint.kind === "loading"} className={room.action}>
                  {planning ? "Planning your defence…" : "Start the defence"}
                </button>
              )}
              <Link href="/sprint/me" className={`${room.link} inline-flex min-h-12 items-center`}>
                Back to my sprint
              </Link>
            </div>
          </>
        )}
        {error && !error.sprint && (
          <p role="alert" className="rounded-2xl bg-rose-50 p-3 text-base leading-6 text-rose-950 dark:bg-rose-950/40 dark:text-rose-100">
            {error.message}{" "}
            {error.upgrade && (
              <Link href={error.upgrade} className={room.link}>
                See Pro
              </Link>
            )}
          </p>
        )}
      </section>
    </div>
  );
}
