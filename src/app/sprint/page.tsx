import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { connection } from "next/server";
import { Suspense } from "react";
import { Icon } from "@/components/art/icons";
import { FunnelPing } from "@/components/funnel-ping";
import { PageHero } from "@/components/page-hero";
import { todayInIST } from "@/lib/dates";
import { sprintEnd, sprintLabel } from "@/lib/sprint/dates";
import { proOpen } from "@/lib/billing/config";
import { sprintCatalog } from "@/lib/sprint/catalog";
import { SprintJoin } from "./sprint-join";

export const metadata: Metadata = pageMeta({
  title: "The 4-week Proof Sprint: ship one AI project and talk it through",
  description: "Start today: build one AI project from your own field in four weeks, measure it, talk it through in an AI mock interview and get a proof page for your resume and LinkedIn.",
  path: "/sprint",
});

const STEPS = [
  { title: "Pick a project", text: "Three ideas that fit the work you do today." },
  { title: "Learn only what it needs", text: "About 10 lessons, not hundreds." },
  { title: "Check in each week", text: "One line: what did you ship?" },
  { title: "Ship and measure", text: "A link, a short write-up and 2 or 3 numbers." },
  { title: "Talk it through", text: "Zarina interviews you about your own project." },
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
        title="Ship one AI project in four weeks, ready to show any interviewer"
        lead={
          <>
            Start today, finish by{" "}
            <strong className="font-semibold text-zinc-950 dark:text-white">
              <Suspense fallback="four weeks from now">
                <FinishBy />
              </Suspense>
            </strong>
            . {proOpen() ? "Free to join; lessons above the basics come with Pro." : "Free."}
          </>
        }
      >
        <ul className="flex flex-col gap-2 text-sm font-medium sm:flex-row sm:flex-wrap sm:gap-x-6">
          {["Built from your own field", "A proof page for LinkedIn", "Talked through in a mock interview"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Icon name="tick" size={16} className="shrink-0 text-brand-700 dark:text-brand-300" />
              {t}
            </li>
          ))}
        </ul>
      </PageHero>

      <section aria-labelledby="how-h" className="mx-auto max-w-page px-4 py-10 md:px-6">
        <h2 id="how-h" className="text-xl font-semibold tracking-tight md:text-2xl">
          How it works
        </h2>
        {/* UX-32 (audit row 16): the five steps as one track of stages, not five separate cards. */}
        <ol className="mt-6 grid gap-0 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 lg:grid-cols-5 lg:gap-4 dark:bg-zinc-900 dark:ring-white/10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative flex gap-4 pb-6 last:pb-0 lg:flex-col lg:gap-3 lg:pb-0">
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute top-9 bottom-0 left-4 w-px bg-zinc-200 lg:top-4 lg:right-[-1rem] lg:bottom-auto lg:left-10 lg:h-px lg:w-auto dark:bg-zinc-700" />
              )}
              <span aria-hidden="true" className={`relative grid size-8 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums ${i === 0 ? "bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950" : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`}>
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-brand-700 dark:text-brand-300">{i < 4 ? `Week ${i + 1}` : "Then"}</p>
                <p className="font-semibold">{s.title}</p>
                <p className="mt-0.5 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="join-h" className="mx-auto max-w-page scroll-mt-20 px-4 pb-16 md:px-6" id="join">
        <h2 id="join-h" className="text-xl font-semibold tracking-tight md:text-2xl">
          Start your sprint
        </h2>
        <SprintJoin fields={sprintCatalog()} />
      </section>
    </main>
  );
}

/** The last build day for a sprint started today. Read at request time, so the rest of the page can be built ahead (Cache Components). */
async function FinishBy() {
  await connection();
  return sprintLabel(sprintEnd(todayInIST()));
}
