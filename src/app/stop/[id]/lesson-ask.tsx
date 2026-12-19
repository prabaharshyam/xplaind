"use client";

import { needAccount } from "@/lib/browser/account-sync";

/** AQ-10: the rail's sample questions hand a question to the lesson's tutor with this event. */
export const ASK_TUTOR_EVENT = "xp:ask-tutor";

/**
 * AQ-10: "Ask about this lesson" in the right rail. A chip types its question into the AI tutor further down and takes
 * the learner there; nothing is sent until they press Send, so the page itself never calls the AI (release 1).
 * Signed out (with accounts on), a chip opens the sign-up prompt instead, as every AI tool does (AG-1).
 */
export function LessonAsk({ questions, className }: { questions: string[]; className: string }) {
  const ask = (question: string) => {
    if (!needAccount("ai")) return;
    window.dispatchEvent(new CustomEvent(ASK_TUTOR_EVENT, { detail: { question } }));
    document.getElementById("tutor")?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <section aria-labelledby="ask-rail-h" className={className}>
      <h2 id="ask-rail-h" className="text-card font-semibold">
        Ask about this lesson
      </h2>
      <ul className="mt-3 flex flex-col gap-2">
        {questions.map((q) => (
          <li key={q}>
            <button
              type="button"
              onClick={() => ask(q)}
              className="flex min-h-11 w-full items-center rounded-2xl px-3 py-2 text-left text-sm text-zinc-800 ring-1 ring-zinc-200 transition-[background-color,transform] duration-100 hover:bg-zinc-50 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-brand-700 dark:text-zinc-200 dark:ring-zinc-700 dark:hover:bg-zinc-800"
            >
              {q}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
