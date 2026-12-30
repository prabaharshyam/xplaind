import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { JsonLd } from "@/components/json-ld";
import { goButtonLg, secondaryButton, textLink } from "@/components/ui";
import { Testimonials } from "@/components/home/testimonials";
import { proOpen } from "@/lib/billing/config";
import { getPaths, getStop, getSwitch, getSwitches, getTestimonials } from "@/lib/content";
import { lessonsByPath } from "@/lib/content/paths";
import { CODING_LABEL } from "@/lib/paths";
import { SWITCH_HOURS, roughly, switchPlan } from "@/lib/switch";
import { inSentence, pageMeta } from "@/lib/seo";
import { THEMES } from "@/lib/themes";
import { SwitchPlanner } from "./switch-planner";
import { JobBar } from "./job-bar";
import { NbLabel } from "@/components/notebook";

export function generateStaticParams() {
  return getSwitches().map((w) => ({ field: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/switch/[field]">): Promise<Metadata> {
  const w = getSwitch((await params).field);
  if (!w) return {};
  return pageMeta({ title: w.seo_title, description: `From ${w.id === "student" ? "college" : inSentence(w.field)} to AI: the roles that fit you best, the skills you already have, and what to learn in your first month.`, path: `/switch/${w.id}` });
}

const H2 = "text-2xl font-semibold tracking-tight text-zinc-950 md:text-3xl dark:text-white";

/**
 * SW-1: moving into AI from one field, for someone already working in it.
 * SW-5 (owner, 2026-12-03: "looking mediocre"): a wide page. The opening answers the question beside a summary of
 * the best-fit role; what you already have is a grid; the roles show their time as bars; the first month is a
 * timeline; questions sit beside their heading; it closes with the interview on a dark band and the other fields.
 * ADS-1 (2026-12-30): the page an ad sends its visitors to. The first phone screen holds a short answer, one button and
 * one learner's line; the full answer opens the questions.
 */
export default async function SwitchFieldPage({ params }: PageProps<"/switch/[field]">) {
  const w = getSwitch((await params).field);
  if (!w) notFound();
  const paths = getPaths();
  const byPath = lessonsByPath();
  const roles = w.roles.map((r) => {
    const p = paths.find((x) => x.id === r.path)!;
    const tone = THEMES.find((t) => t.id === (p.theme ?? "llm"))?.from ?? "#2f5b4e";
    return { pathId: p.id, name: p.name, why: r.why, coding: CODING_LABEL[p.coding], tone };
  });
  const lessons = Object.fromEntries(w.roles.map((r) => [r.path, (byPath[r.path] ?? []).map((l) => ({ id: l.id, hours: l.hours }))]));
  const known = w.known_lessons.map((id) => ({ id, title: getStop(id)?.title ?? id }));
  // The opening summary uses the planner's own numbers at its starting hours a week.
  const first = switchPlan([{ pathId: roles[0].pathId, why: roles[0].why }], w.known_lessons, lessons, SWITCH_HOURS)[0];
  const weeks = w.first_month.map((m) => {
    const [, label, text] = m.match(/^(Week \d+):\s*(.*)$/) ?? [null, null, m];
    return { label, text };
  });
  // VC-2: a student has studies, not a job: the shared lines say so on that page.
  const student = w.id === "student";
  const testimonials = getTestimonials();
  const voiceRole = testimonials.find((t) => t.name === w.voice.name)?.role;
  const roadmap = `/roadmap/${roles[0].pathId}`;
  const others = getSwitches().filter((x) => x.id !== w.id);

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [{ q: w.question, a: w.answer }, ...w.faqs].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      <div className="mx-auto max-w-page px-4 pt-8 md:px-6 md:pt-14">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <Link href="/switch" className={textLink}>
            Your path into AI
          </Link>{" "}
          · {w.field}
        </p>
        <div className="mt-4 grid gap-8 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-7">
            <NbLabel className="mb-3">Switch to AI</NbLabel>
            <h1 className="text-3xl leading-[1.1] font-semibold tracking-[-0.03em] text-balance text-zinc-950 md:text-5xl dark:text-white">{w.question}</h1>
            <p className="mt-4 text-lg leading-8 text-zinc-800 md:mt-6 dark:text-zinc-200">{w.short_answer}</p>
            <Link href={roadmap} data-job-start className={`${goButtonLg} mt-6 max-sm:w-full`}>
              See my free roadmap
            </Link>
            <figure className="mt-5 border-l-2 border-brand-400/60 pl-4 text-sm leading-6">
              <blockquote className="text-zinc-800 dark:text-zinc-200">“{w.voice.words}”</blockquote>
              <figcaption className="text-zinc-600 dark:text-zinc-400">
                {w.voice.name}
                {voiceRole && `, ${voiceRole}`}
              </figcaption>
            </figure>
            <p className="mt-8 text-sm font-medium text-zinc-600 dark:text-zinc-400">{student ? "Who this is for" : "For people working as"}</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {w.titles.map((t) => (
                <li key={t} className="rounded-full bg-white px-3 py-1 text-sm text-zinc-800 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {first && (
            <aside aria-labelledby="glance-h" style={{ "--tone": roles[0].tone } as CSSProperties} className="self-start rounded-3xl bg-zinc-100 p-2 md:col-span-5 dark:bg-zinc-900">
              <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:p-6 dark:bg-zinc-800 dark:ring-white/10">
                <h2 id="glance-h" className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  {student ? "Your start at a glance" : "Your switch at a glance"}
                </h2>
                <p className="mt-3 flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <span aria-hidden="true" className="size-2.5 rounded-full bg-[var(--tone)]" />
                  Best fit
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-zinc-950 dark:text-white">{roles[0].name}</p>
                <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-700">
                  {[
                    { k: `At ${SWITCH_HOURS} hours a week`, v: roughly(first.weeks) },
                    { k: "Coding", v: roles[0].coding },
                    { k: "Lessons to job-ready", v: String(first.lessons) },
                    ...(first.skipped > 0 ? [{ k: "You can skip", v: `${first.skipped} ${first.skipped === 1 ? "lesson" : "lessons"}` }] : []),
                  ].map((d) => (
                    <div key={d.k} className="bg-white p-4 last:odd:col-span-2 dark:bg-zinc-800">
                      <dt className="text-xs text-zinc-600 dark:text-zinc-400">{d.k}</dt>
                      <dd className="mt-1 font-semibold text-zinc-950 dark:text-white">{d.v}</dd>
                    </div>
                  ))}
                </dl>
                <a href="#roles-h" className={`${secondaryButton} mt-5 w-full`}>
                  See the roles that fit
                </a>
              </div>
              {roles.length > 1 && <p className="px-4 pt-3 pb-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">Also a fit: {roles.slice(1).map((r) => r.name).join(" and ")}.</p>}
            </aside>
          )}
        </div>
      </div>

      <section aria-labelledby="carry-h" className="mx-auto mt-16 max-w-page px-4 md:mt-24 md:px-6">
        <div className="grid gap-6 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-4">
            <h2 id="carry-h" className={H2}>
              What you already have
            </h2>
            <p className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">{student ? "What you bring from your studies, and where it helps in AI." : "The work you do today, and where it shows up in AI."}</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 md:col-span-8">
            {w.carry_over.map((c) => (
              <li key={c} className="flex gap-3 rounded-2xl bg-white p-4 leading-7 text-zinc-800 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="mt-1 size-5 shrink-0 text-brand-700 dark:text-brand-300" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mt-16 bg-zinc-100/70 py-14 md:mt-24 md:py-20 dark:bg-zinc-900/40">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <SwitchPlanner roles={roles} lessons={lessons} known={w.known_lessons} />
          {known.length > 0 && (
            <div className="mt-8">
              <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">You can likely skip what you already know. Mark them done on your roadmap after a quick look.</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {known.map((k) => (
                  <li key={k.id}>
                    <Link href={`/stop/${k.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3 text-sm text-zinc-800 ring-1 ring-zinc-200 transition-colors hover:ring-zinc-400 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:ring-zinc-600">
                      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-3.5 text-brand-700 dark:text-brand-300" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                      {k.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <section aria-labelledby="month-h" className="mx-auto mt-16 max-w-page px-4 md:mt-24 md:px-6">
        <h2 id="month-h" className={H2}>
          Your first month
        </h2>
        <ol className="relative mt-8 grid gap-6 md:grid-cols-4 md:gap-6">
          <span aria-hidden="true" className="absolute top-2 bottom-2 left-[5px] w-px bg-zinc-200 md:top-[5px] md:right-0 md:bottom-auto md:left-0 md:h-px md:w-auto dark:bg-zinc-800" />
          {weeks.map((m, i) => (
            <li key={i} className="relative pl-8 md:pt-8 md:pl-0">
              <span aria-hidden="true" className="absolute top-1.5 left-0 block size-[11px] rounded-full border-2 border-zinc-50 bg-zinc-900 ring-1 ring-zinc-300 md:top-0 dark:border-zinc-950 dark:bg-white dark:ring-zinc-700" />
              {m.label && <span className="block text-sm font-medium text-brand-800 dark:text-brand-300">{m.label}</span>}
              <span className="mt-1 block leading-7 text-zinc-800 dark:text-zinc-200">{m.text}</span>
            </li>
          ))}
        </ol>
        {/* SP-2 (2026-12-15): the first month as a Proof Sprint, with a project from this field. */}
        <p className="mt-8 leading-7 text-zinc-800 dark:text-zinc-200">
          Want a deadline?{" "}
          <Link href="/sprint" className={textLink}>
            Join the Proof Sprint
          </Link>{" "}
          and ship one AI project {student ? "to show at placements" : "that fits your work"}, in four weeks.
        </p>
      </section>

      <section aria-labelledby="code-h" className="mx-auto mt-16 max-w-page px-4 md:mt-24 md:px-6">
        <div className="grid gap-4 rounded-3xl bg-brand-50 p-6 md:grid-cols-12 md:gap-12 md:p-10 dark:bg-zinc-900">
          <h2 id="code-h" className={`${H2} md:col-span-4`}>
            Do I need to know Python?
          </h2>
          <p className="text-lg leading-8 text-zinc-900 md:col-span-8 dark:text-zinc-100">{w.coding_note}</p>
        </div>
      </section>

      <section aria-labelledby="faq-h" className="mx-auto mt-16 max-w-page px-4 md:mt-24 md:px-6">
        <div className="grid gap-6 md:grid-cols-12 md:gap-12">
          <h2 id="faq-h" className={`${H2} md:col-span-4`}>
            {student ? "Questions students and freshers ask" : "Questions people in your role ask"}
          </h2>
          <div className="border-t border-zinc-200 md:col-span-8 dark:border-zinc-800">
            {[{ q: w.question, a: w.answer }, ...w.faqs].map((f) => (
              <details key={f.q} className="group border-b border-zinc-200 dark:border-zinc-800">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-medium text-zinc-950 [&::-webkit-details-marker]:hidden dark:text-white">
                  {f.q}
                  <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-zinc-100 text-zinc-700 transition-transform duration-300 group-open:rotate-45 dark:bg-zinc-800 dark:text-zinc-300">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <p className="pb-5 leading-7 text-zinc-800 dark:text-zinc-200">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="learners-h" className="mx-auto mt-16 max-w-page px-4 md:mt-24 md:px-6">
        <h2 id="learners-h" className={H2}>
          What early learners say
        </h2>
        <Testimonials items={testimonials} />
      </section>

      <section data-job-end aria-labelledby="next-h" className="mx-auto mt-16 max-w-page px-4 md:mt-24 md:px-6">
        <div className="grid gap-6 rounded-3xl bg-brand-950 p-6 text-white md:grid-cols-12 md:items-end md:gap-12 md:p-12 dark:bg-zinc-900">
          <div className="md:col-span-7">
            <h2 id="next-h" className="text-2xl font-semibold tracking-tight md:text-4xl">
              When you are close to ready
            </h2>
            <p className="mt-3 text-lg leading-8 text-white/85">Practise the interview out loud with an AI interviewer that follows up on your answers and scores you, and match your resume to the job.</p>
            <p className="mt-3 leading-7 text-white/85">
              Your first short AI mock interview is free with an account.{proOpen() && " A Pro pass has a full refund within 7 days."}{" "}
              <Link href="/interview/sample-report" className="font-medium text-white underline underline-offset-4">
                See a sample report
              </Link>
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row md:col-span-5 md:flex-col lg:flex-row lg:justify-end">
            <Link href="/interview/simulator" prefetch={false} className="xp-go inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white px-6 font-semibold text-brand-950 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Try a mock interview
            </Link>
            <Link href="/ai/resume" prefetch={false} className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-full px-6 font-semibold text-white ring-1 ring-white/40 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
              Check my resume
            </Link>
          </div>
        </div>
      </section>

      <nav aria-labelledby="other-h" className="mx-auto mt-16 max-w-page px-4 pb-20 md:mt-24 md:px-6 md:pb-28">
        <h2 id="other-h" className="text-lg font-semibold text-zinc-950 dark:text-white">
          Other starting points
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {others.map((o) => (
            <li key={o.id}>
              <Link href={`/switch/${o.id}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-medium text-zinc-800 ring-1 ring-zinc-200 transition-colors hover:bg-zinc-950 hover:text-white hover:ring-zinc-950 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-800 dark:hover:bg-white dark:hover:text-zinc-950">
                {o.field}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <JobBar href={roadmap} role={roles[0].name} />
    </main>
  );
}
