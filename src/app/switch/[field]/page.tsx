import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { secondaryButton, textLink } from "@/components/ui";
import { getPaths, getStop, getSwitch, getSwitches } from "@/lib/content";
import { lessonsByPath } from "@/lib/content/paths";
import { CODING_LABEL } from "@/lib/paths";
import { SwitchPlanner } from "./switch-planner";

export function generateStaticParams() {
  return getSwitches().map((w) => ({ field: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/switch/[field]">): Promise<Metadata> {
  const w = getSwitch((await params).field);
  if (!w) return {};
  return {
    title: w.question,
    description: w.answer.slice(0, 160),
    alternates: { canonical: `/switch/${w.id}` },
  };
}

/** SW-1: moving into AI from one field, for someone already working in it. */
export default async function SwitchFieldPage({ params }: PageProps<"/switch/[field]">) {
  const w = getSwitch((await params).field);
  if (!w) notFound();
  const paths = getPaths();
  const byPath = lessonsByPath();
  const roles = w.roles.map((r) => {
    const p = paths.find((x) => x.id === r.path)!;
    return { pathId: p.id, name: p.name, why: r.why, coding: CODING_LABEL[p.coding] };
  });
  const lessons = Object.fromEntries(w.roles.map((r) => [r.path, (byPath[r.path] ?? []).map((l) => ({ id: l.id, hours: l.hours }))]));
  const known = w.known_lessons.map((id) => ({ id, title: getStop(id)?.title ?? id }));
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [{ q: w.question, a: w.answer }, ...w.faqs].map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        <Link href="/switch" className={textLink}>
          Your path into AI
        </Link>{" "}
        · {w.field}
      </p>
      <h1 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-balance md:text-4xl">{w.question}</h1>
      <p className="mt-5 text-lg leading-8 text-zinc-800 dark:text-zinc-200">{w.answer}</p>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">For people working as: {w.titles.join(", ")}.</p>

      <section aria-labelledby="carry-h" className="mt-10">
        <h2 id="carry-h" className="text-xl font-semibold">
          What you already have
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {w.carry_over.map((c) => (
            <li key={c} className="flex gap-3 leading-7">
              <span aria-hidden="true" className="mt-1 text-brand-700 dark:text-brand-300">
                ✓
              </span>
              {c}
            </li>
          ))}
        </ul>
      </section>

      <SwitchPlanner roles={roles} lessons={lessons} known={w.known_lessons} />

      {known.length > 0 && (
        <p className="mt-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          You can likely skip what you already know:{" "}
          {known.map((k, i) => (
            <span key={k.id}>
              {i > 0 && ", "}
              <Link href={`/stop/${k.id}`} className={textLink}>
                {k.title}
              </Link>
            </span>
          ))}
          . Mark them done on your roadmap after a quick look.
        </p>
      )}

      <section aria-labelledby="code-h" className="mt-10 rounded-2xl bg-zinc-100 p-5 dark:bg-zinc-900">
        <h2 id="code-h" className="text-xl font-semibold">
          Do I need to know Python?
        </h2>
        <p className="mt-2 leading-7">{w.coding_note}</p>
      </section>

      <section aria-labelledby="month-h" className="mt-10">
        <h2 id="month-h" className="text-xl font-semibold">
          Your first month
        </h2>
        <ol className="mt-3 flex flex-col gap-2">
          {w.first_month.map((m) => (
            <li key={m} className="leading-7">
              {m}
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="faq-h" className="mt-10">
        <h2 id="faq-h" className="text-xl font-semibold">
          Questions people in your role ask
        </h2>
        <div className="mt-3 flex flex-col gap-2">
          {w.faqs.map((f) => (
            <details key={f.q} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
              <summary className="cursor-pointer font-medium">{f.q}</summary>
              <p className="mt-2 leading-7">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="next-h" className="mt-10 rounded-2xl bg-brand-50 p-5 dark:bg-brand-950/40">
        <h2 id="next-h" className="text-xl font-semibold">
          When you are close to ready
        </h2>
        <p className="mt-2 leading-7">
          Practise the interview out loud with an AI interviewer that follows up on your answers and scores you, and match your resume to the job.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <Link href="/interview/simulator" prefetch={false} className={secondaryButton}>
            Try a mock interview
          </Link>
          <Link href="/ai/resume" prefetch={false} className={secondaryButton}>
            Check my resume
          </Link>
        </div>
      </section>
    </main>
  );
}
