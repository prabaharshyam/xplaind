import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/art/icons";
import { Figure, pad } from "@/components/notebook";
import { JsonLd } from "@/components/json-ld";
import { SearchAnswer } from "@/components/search-answer";
import { getPaths, getSearchAnswer, getSwitches } from "@/lib/content";
import { switchTimes } from "@/lib/content/paths";
import { faqPage } from "@/lib/content/structured";
import { CODING_LABEL } from "@/lib/paths";
import { SWITCH_HOURS } from "@/lib/switch";
import { THEMES, type IconName } from "@/lib/themes";

export const metadata: Metadata = pageMeta({
  // SE-22: "how to transition into AI" is how people ask it.
  title: ["How to Transition Into AI From Any Job (2027 Guide)", "How to Transition Into AI From Any Job"],
  description:
    "How to transition into AI from the work you do today: the roles that fit you, what you can skip, what to learn first and how long it takes next to a job.",
  path: "/switch",
});

/** One plain picture per field (SW-5). Fields without one get the compass. */
const FIELD_ICON: Record<string, IconName> = {
  developer: "code",
  testing: "check",
  infrastructure: "server",
  "application-support": "people",
  "other-jobs": "target",
  student: "book",
};

const STEPS = [
  { title: "Pick the work you do today", text: "Six fields, from developer to non-IT jobs and college." },
  { title: "See the AI roles that fit", text: "Best fit first, with what you already know and how long it takes." },
  { title: "Start the roadmap", text: "Your first month is planned. Skip the lessons you already know." },
];

/**
 * SW-1: choose the field you work in today. SW-5 (owner, 2026-12-03: "looking mediocre"): a two-column opening
 * with how it works beside the title, then the six fields as large rows that each show the best-fit role in its
 * roadmap's colour and how long that roadmap takes.
 * SW-8: on a phone the fields come straight after the title, and how it works after them.
 */
export default function SwitchPage() {
  const paths = getPaths();
  const answer = getSearchAnswer("switch");
  const fields = getSwitches().map((w) => {
    const best = paths.find((p) => p.id === w.roles[0]?.path);
    const theme = THEMES.find((t) => t.id === (best?.theme ?? "llm"));
    return { ...w, best, time: switchTimes(w)[0]?.time, tone: theme?.from, also: w.roles.slice(1).flatMap((r) => paths.find((p) => p.id === r.path)?.name ?? []) };
  });

  return (
    <main className="switch-page mx-auto max-w-page px-4 pt-8 pb-20 max-md:flex max-md:flex-col md:px-6 md:pt-16 md:pb-28">
      <div className="max-md:contents md:grid md:grid-cols-12 md:gap-12">
        <div className="max-md:order-1 md:col-span-7">
          <p className="switch-eyebrow flex items-center gap-3 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">
            <span aria-hidden="true" className="nb-rule" />
            Your path into AI
          </p>
          <h1 className="switch-title mt-3 text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-balance text-zinc-950 md:text-6xl dark:text-white">Move into an AI career from the work you do today</h1>
          <p className="switch-lead mt-4 max-w-xl md:mt-6 text-lg leading-8 text-zinc-800 dark:text-zinc-200">Pick your field. See the roles that fit and how long it takes.</p>
          <ul className="switch-chips mt-5 hidden text-sm font-medium text-zinc-800 md:flex md:flex-wrap md:gap-x-5 md:gap-y-2 dark:text-zinc-200" aria-label="What you get">
            {["Roles that fit", "Skills you have", "What to learn", "Time alongside your job"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Icon name="tick" size={16} className="shrink-0 text-brand-700 dark:text-brand-300" /> {t}
              </li>
            ))}
          </ul>
        </div>
        {/* HD-7: the three steps as a framed figure of the notebook, numbered like the margin. */}
        <Figure caption="fig. 1  how it works, in three steps" className="switch-steps max-md:order-3 max-md:mt-12 md:col-span-5 md:self-end">
          <ol className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4 p-5">
                <span aria-hidden="true" className="flex w-8 shrink-0 flex-col pt-0.5 font-mono text-base font-medium text-brand-800 tabular-nums dark:text-brand-300">
                  {pad(i + 1)}
                  <span className="mt-1 block h-0.5 w-6 bg-brand-700 dark:bg-brand-300" />
                </span>
                <span>
                  <span className="block font-semibold text-zinc-950 dark:text-white">{s.title}</span>
                  <span className="mt-0.5 block text-sm leading-6 text-zinc-700 dark:text-zinc-300">{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </Figure>
      </div>

      <section aria-labelledby="fields-h" className="switch-fields mt-8 max-md:order-2 md:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="fields-h" className="text-2xl font-semibold tracking-tight text-zinc-950 md:text-3xl dark:text-white">
            Where are you today?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Times are for the best-fit roadmap at {SWITCH_HOURS} hours a week.</p>
        </div>
        <ul className="mt-6 border-t border-zinc-200 dark:border-zinc-800">
          {fields.map((w) => (
            <li key={w.id} className="border-b border-zinc-200 dark:border-zinc-800">
              <Link
                href={`/switch/${w.id}`}
                style={{ "--tone": w.tone } as CSSProperties}
                className="group -mx-4 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 rounded-2xl px-4 py-5 transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:mx-[-1.25rem] md:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1fr)_auto] md:gap-x-8 md:px-5 md:py-7 dark:hover:bg-zinc-900"
              >
                <span aria-hidden="true" className="col-start-1 row-start-1 grid size-11 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 transition-colors duration-300 group-hover:bg-[var(--tone)] group-hover:text-white md:size-14 dark:bg-zinc-800 dark:text-zinc-300">
                  <Icon name={FIELD_ICON[w.id] ?? "compass"} size={22} />
                </span>
                <span className="col-start-2 row-start-1 min-w-0">
                  <span className="block text-lg leading-7 font-semibold tracking-tight text-zinc-950 md:text-2xl md:leading-8 dark:text-white">{w.field}</span>
                  <span className="mt-1 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">{w.titles.slice(0, 3).join(" · ")}</span>
                </span>
                {w.best && (
                  <span className="col-span-3 col-start-1 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 md:col-span-1 md:col-start-3 md:row-start-1 md:block">
                    <span className="block text-sm text-zinc-600 dark:text-zinc-400">Best fit</span>
                    <span className="flex items-center gap-2 font-semibold text-zinc-900 md:mt-1 md:text-lg dark:text-white">
                      <span aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-[var(--tone)]" />
                      {w.best.name}
                    </span>
                    <span className="block text-sm text-zinc-600 md:mt-1 dark:text-zinc-400">
                      {CODING_LABEL[w.best.coding]} · {w.time}{w.also.length > 0 ? ` · also ${w.also.join(", ")}` : ""}
                    </span>
                  </span>
                )}
                <span aria-hidden="true" className="col-start-3 row-start-1 grid size-10 md:col-start-4 place-items-center rounded-full bg-zinc-100 text-zinc-700 transition-[background-color,color,translate] duration-300 group-hover:translate-x-1 group-hover:bg-zinc-950 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-white dark:group-hover:text-zinc-950">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="else-h" className="mt-16 grid max-md:order-4 gap-3 md:mt-20 md:grid-cols-12 md:items-center md:gap-8">
        <div className="md:col-span-4">
          <h2 id="else-h" className="text-xl font-semibold tracking-tight text-zinc-950 dark:text-white">
            Not listed?
          </h2>
          <p className="mt-1 leading-7 text-zinc-700 dark:text-zinc-300">Start from the role you want, or let a short level check place you.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 md:col-span-8">
          {[
            { href: "/paths", title: "Compare all AI roles", text: "What each role does, the coding it needs and how long it takes." },
            { href: "/start", title: "Take the level check", text: "A few questions place you on the right lesson." },
          ].map((c) => (
            <Link key={c.href} href={c.href} className="group rounded-2xl bg-white p-5 ring-1 ring-zinc-200 transition-colors hover:ring-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:ring-zinc-600">
              <span className="xp-go flex items-center gap-1.5 font-semibold text-brand-800 dark:text-brand-300">{c.title}</span>
              <span className="mt-1 block text-sm leading-6 text-zinc-700 dark:text-zinc-300">{c.text}</span>
            </Link>
          ))}
        </div>
      </section>

      {answer && (
        <>
          <JsonLd data={faqPage(answer.faq)} />
          <SearchAnswer a={answer} className="mt-16 max-md:order-5 md:mt-24" />
        </>
      )}
    </main>
  );
}
