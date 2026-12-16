import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Icon } from "@/components/art/icons";
import { FunnelPing } from "@/components/funnel-ping";
import { PageHero } from "@/components/page-hero";
import { todayInIST } from "@/lib/dates";
import { sprintEnd, sprintLabel } from "@/lib/sprint/dates";
import { sprintCatalog } from "@/lib/sprint/catalog";
import { SprintJoin } from "./sprint-join";

export const metadata: Metadata = {
  title: "The 30-day Proof Sprint: ship one AI project and defend it",
  description: "Start today: build one AI project from your own field in 30 days, measure it, defend it in an AI mock interview and get a proof page for your resume and LinkedIn.",
  alternates: { canonical: "/sprint" },
};

const STEPS = [
  { title: "Pick a project", text: "Three ideas that fit the work you do today." },
  { title: "Learn only what it needs", text: "About 10 lessons, not 231." },
  { title: "Check in each week", text: "One line: what did you ship?" },
  { title: "Ship and measure", text: "A link, a short write-up and 2 or 3 numbers." },
  { title: "Defend it", text: "Zarina interviews you about your own project." },
];

/** SP-2 (2026-12-15, owner: "plan the Proof Sprint build"): the sprint, started the day the learner joins (SP-1, 16 Dec). */
export default function SprintPage() {
  return (
    <main>
      <FunnelPing event="sprint_view" />
      <PageHero
        size="full"
        theme="career"
        shape="calendar"
        seed="sprint"
        icon="trophy"
        eyebrow="Proof Sprint"
        title="Ship one AI project in 30 days, and prove it"
        lead={
          <>
            Start today, finish by{" "}
            <strong className="font-semibold text-zinc-950 dark:text-white">
              <Suspense fallback="30 days from now">
                <FinishBy />
              </Suspense>
            </strong>
            . Free.
          </>
        }
      >
        <ul className="flex flex-col gap-2 text-sm font-medium sm:flex-row sm:flex-wrap sm:gap-x-6">
          {["Built from your own field", "A proof page for LinkedIn", "Defended in a mock interview"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Icon name="tick" size={16} className="shrink-0 text-brand-700 dark:text-brand-300" />
              {t}
            </li>
          ))}
        </ul>
      </PageHero>

      <section aria-labelledby="how-h" className="mx-auto max-w-page px-4 py-10 md:px-6">
        <h2 id="how-h" className="text-2xl font-semibold tracking-tight md:text-3xl">
          How it works
        </h2>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
              <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">{i < 4 ? `Week ${i + 1}` : "Then"}</p>
              <p className="mt-1 font-semibold">{s.title}</p>
              <p className="mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="join-h" className="mx-auto max-w-page scroll-mt-20 px-4 pb-16 md:px-6" id="join">
        <h2 id="join-h" className="text-2xl font-semibold tracking-tight md:text-3xl">
          Start your sprint
        </h2>
        <SprintJoin fields={sprintCatalog()} />
        <p className="mt-6 text-sm text-zinc-700 dark:text-zinc-300">
          The defence interview&apos;s full score is part of Pro; a free account gets a 2-question trial.
        </p>
      </section>
    </main>
  );
}

/** The last build day for a sprint started today. Read at request time, so the rest of the page can be built ahead (Cache Components). */
async function FinishBy() {
  await connection();
  return sprintLabel(sprintEnd(todayInIST()));
}
