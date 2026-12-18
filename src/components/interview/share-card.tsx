import Link from "next/link";
import { ScoreRing } from "@/components/interview/score-ring";
import { ZarinaOrb } from "@/components/interview/zarina";
import { primaryButton } from "@/components/ui";
import type { sharedReport } from "@/lib/interview/shared-report";

type Shared = NonNullable<Awaited<ReturnType<typeof sharedReport>>>;

/** VI-32, AQ-1: the public score card: the report's header and verdict card, the skill scores, never the answers. */
export function ShareCard({ role, on, card }: Shared) {
  return (
    <article className="flex flex-col gap-8">
      <header className="flex flex-col gap-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">AI mock interview on Xplaind</p>
        <h1 className="font-display text-[2rem] leading-tight font-extrabold tracking-tight text-balance md:text-[2.75rem]">{role}</h1>
        <p className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
          <ZarinaOrb size="sm" />
          {on} · {card.answered} {card.answered === 1 ? "question" : "questions"} answered · with Zarina
        </p>
      </header>
      <section aria-labelledby="score-h" className="flex flex-col items-center gap-6 rounded-3xl bg-white p-6 ring-1 ring-zinc-200 sm:flex-row sm:items-center md:p-8 dark:bg-zinc-900 dark:ring-zinc-800">
        <h2 id="score-h" className="sr-only">
          Score and verdict
        </h2>
        <ScoreRing score={card.score} />
        {card.verdict && (
          <p className="rounded-full bg-brand-50 px-4 py-1.5 text-lg font-medium text-brand-900 dark:bg-brand-950 dark:text-brand-100">
            <span className="sr-only">Verdict: </span>
            {card.verdict}
          </p>
        )}
      </section>
      {card.skills.length > 0 && (
        <section aria-labelledby="skills-h">
          <h2 id="skills-h" className="text-lg font-semibold">
            Skills, scored by the AI interviewer
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {card.skills.map((k) => (
              <li key={k.name}>
                <div className="flex justify-between gap-3 text-base">
                  <span>{k.name}</span>
                  <span className="tabular-nums">{k.score} / 5</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" role="meter" aria-label={`${k.name} score`} aria-valuemin={0} aria-valuemax={5} aria-valuenow={k.score}>
                  <div className="h-full bg-brand-700 dark:bg-brand-300" style={{ width: `${(k.score / 5) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        A practice interview with an AI interviewer that asks questions out loud, follows up on the answers and scores them. It is practice, not a hiring decision.
      </p>
      <Link href="/interview/simulator" className={`self-start ${primaryButton}`}>
        Try a mock interview yourself
      </Link>
    </article>
  );
}

