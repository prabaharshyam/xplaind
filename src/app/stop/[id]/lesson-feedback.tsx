"use client";

import { type ReactNode, useState, useSyncExternalStore } from "react";
import { useAccountState } from "@/components/account-link";
import { read, subscribe, write } from "@/lib/browser/storage";
import { FEELINGS, type Feeling, isFeeling } from "@/lib/lesson-feedback";
import type { PageLang } from "./lesson-data";

const FACES: Record<Feeling, { face: ReactNode; on: string }> = {
  loved: { face: <path d="M7.5 9.5q1-1.5 2 0M14.5 9.5q1-1.5 2 0M7 13.5h10a5 5 0 0 1-10 0Z" />, on: "bg-amber-100 ring-amber-700 dark:bg-amber-950 dark:ring-amber-400" },
  fine: { face: <path d="M8.5 9.5h.01M15.5 9.5h.01M8 14.5q4 3 8 0" />, on: "bg-brand-100 ring-brand-700 dark:bg-brand-950 dark:ring-brand-300" },
  lost: { face: <path d="M8.5 10h.01M15.5 10h.01M7 7.5l2.5-.7M7.5 15.5q1.5-1.5 3 0t3 0 3 0" />, on: "bg-violet-100 ring-violet-700 dark:bg-violet-950 dark:ring-violet-300" },
  too_much: { face: <path d="M7 8l3 1.5M17 8l-3 1.5M8.8 11h.01M15.2 11h.01M8 16.5q4-3 8 0" />, on: "bg-rose-100 ring-rose-700 dark:bg-rose-950 dark:ring-rose-300" },
};
const key = (stopId: string) => `xplaind.feeling.${stopId}`;

/**
 * LF-1: one tap at the end of a lesson says how it felt. Tapping it again takes it back. Signed-in learners only, so
 * nothing about a visitor without an account reaches the server (PV-2). The last answer is remembered on this device.
 */
export function LessonFeedback({ stopId, lang }: { stopId: string; lang: PageLang }) {
  const signedIn = useAccountState() === "in";
  return signedIn ? <Faces key={stopId} stopId={stopId} lang={lang} /> : null;
}

function Faces({ stopId, lang }: { stopId: string; lang: PageLang }) {
  const saved = useSyncExternalStore(subscribe, () => read(key(stopId)), () => null);
  const chosen = isFeeling(saved) ? saved : null;
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const choose = async (f: Feeling) => {
    if (busy) return;
    const next = f === chosen ? null : f;
    write(key(stopId), next);
    setBusy(true);
    const res = await fetch("/api/lesson-feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ stopId, lang, feeling: next }) }).catch(() => null);
    setBusy(false);
    if (!res?.ok) {
      write(key(stopId), chosen);
      return setNote("We could not save that. Please try again.");
    }
    setNote(next ? "Thank you. Tap it again to take it back." : "Taken back.");
  };

  return (
    <section lang="en" aria-labelledby="feel-h" className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800">
      <h2 id="feel-h" className="text-xl font-semibold">
        How did this lesson feel?
      </h2>
      <div className="mt-4 grid max-w-md grid-cols-4 gap-2 sm:gap-4">
        {FEELINGS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={chosen === id}
            onClick={() => void choose(id)}
            className="group flex flex-col items-center gap-2 rounded-2xl text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700"
          >
            <span className={`flex aspect-square w-full items-center justify-center rounded-2xl transition-[transform,background-color] duration-150 active:scale-[0.97] motion-reduce:transition-none ${chosen === id ? `ring-2 ${FACES[id].on}` : "bg-white ring-1 ring-zinc-300 group-hover:bg-zinc-100 dark:bg-zinc-900 dark:ring-zinc-700 dark:group-hover:bg-zinc-800"}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true" className="size-9 sm:size-11" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                {FACES[id].face}
              </svg>
            </span>
            <span className={chosen === id ? "font-semibold" : ""}>{label}</span>
          </button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-6 text-sm text-zinc-600 dark:text-zinc-400">
        {note}
      </p>
    </section>
  );
}
