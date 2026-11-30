import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { primaryButton } from "@/components/ui";
import { sharedReport } from "@/lib/interview/shared-report";

// VI-32: a learner's shared AI interview score card. Shown only while the learner shares it; not indexed.
export const metadata: Metadata = { title: "AI mock interview score", robots: { index: false, follow: false } };

async function Card({ params }: { params: PageProps<"/interview/share/[id]">["params"] }) {
  const shared = await sharedReport((await params).id);
  if (!shared) notFound();
  const { role, on, card } = shared;
  return (
    <>
      <p className="font-mono text-sm tracking-widest text-zinc-500 uppercase dark:text-zinc-400">AI mock interview · Xplaind</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance md:text-4xl">{role}</h1>
      <p className="mt-1 text-zinc-700 dark:text-zinc-300">
        {on} · {card.answered} {card.answered === 1 ? "question" : "questions"} answered
      </p>
      <div className="mt-8 flex flex-wrap items-end gap-x-8 gap-y-3">
        <p>
          <span className="text-6xl font-semibold tabular-nums">{card.score}</span>
          <span className="text-xl text-zinc-600 dark:text-zinc-400"> / 100</span>
        </p>
        {card.verdict && <p className="rounded-full bg-brand-50 px-4 py-1.5 text-lg font-medium text-brand-900 dark:bg-brand-950 dark:text-brand-100">{card.verdict}</p>}
      </div>
      {card.skills.length > 0 && (
        <section aria-labelledby="skills-h" className="mt-10">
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
      <p className="mt-10 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
        A practice interview with an AI interviewer that asks questions out loud, follows up on the answers and scores them. It is practice, not a hiring decision.
      </p>
      <Link href="/interview/simulator" className={`mt-6 ${primaryButton}`}>
        Try a mock interview yourself
      </Link>
    </>
  );
}

export default function SharedScorePage({ params }: PageProps<"/interview/share/[id]">) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Suspense fallback={<Skeleton label="Loading the score card…" />}>
        <Card params={params} />
      </Suspense>
    </main>
  );
}
