import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { muted, secondaryButton, textLink } from "@/components/ui";
import { getResumeSample, getSampleReport, getStop, translationLangs } from "@/lib/content";
import { LESSON_LANGS } from "@/lib/content/schema";
import { OPEN_LESSONS } from "@/lib/lesson-access";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: ["Open Samples: 3 Full AI Lessons, an Interview Report and a Resume Review", "Open Samples: Lessons, Interview Report, Resume"],
  description: "See Xplaind before you sign up: three full AI lessons in five languages, a full mock interview report and a resume before and after its review.",
  path: "/samples",
});

const H2 = "text-2xl font-semibold tracking-tight md:text-3xl";

/** OP-1: the whole product, open: three lessons, one interview report, one resume review. No account asked for. */
export default function SamplesPage() {
  const resume = getResumeSample();
  const report = getSampleReport()?.report;
  return (
    <main className="[overflow-wrap:anywhere]">
      <PageHero theme="career" shape="icon:book" icon="book" eyebrow="Open samples" title="See everything before you sign up" lead="Full samples, not previews. No account needed." />
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
        <section aria-labelledby="lessons-h">
          <h2 id="lessons-h" className={H2}>
            Three full lessons
          </h2>
          <ul className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {OPEN_LESSONS.flatMap((id) => getStop(id) ?? []).map((s) => (
              <li key={s.id} className="py-5">
                <h3 className="text-lg font-semibold">
                  <Link href={`/stop/${s.id}`} className={textLink}>
                    {s.title}
                  </Link>
                </h3>
                <p className="mt-1 leading-7">{s.outcome}</p>
                <p className="mt-1 flex flex-wrap gap-x-5 text-sm">
                  <Link href={`/stop/${s.id}`} className={`inline-flex min-h-11 items-center ${textLink}`}>
                    English
                  </Link>
                  {LESSON_LANGS.filter((l) => translationLangs(s.id).includes(l.id)).map((l) => (
                    <Link key={l.id} href={`/stop/${s.id}/${l.id}`} hrefLang={l.htmlLang} lang={l.htmlLang} className={`inline-flex min-h-11 items-center ${textLink}`}>
                      {l.label}
                    </Link>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {report && (
          <section aria-labelledby="report-h" className="mt-14">
            <h2 id="report-h" className={H2}>
              A full mock interview report
            </h2>
            <p className="mt-3 text-lg leading-8">The score, what each answer missed and what to fix next. The answers are made up. The report is the real one you get.</p>
            <Link href="/interview/sample-report" className={`${secondaryButton} mt-4`}>
              Read the sample report
            </Link>
          </section>
        )}

        {resume && (
          <section aria-labelledby="resume-h" className="mt-14">
            <h2 id="resume-h" className={H2}>
              A resume, before and after
            </h2>
            <p className="mt-3 leading-7">
              {resume.person}, applying for {resume.target}. This person and the numbers are made up.
            </p>
            <p className="mt-4 text-lg">
              Match score <b className="tabular-nums">{resume.score_before}</b> before, <b className="tabular-nums">{resume.score_after}</b> after
            </p>
            <dl className="mt-6 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {[{ before: resume.summary_before, after: resume.summary_after, why: "It says what you do now, where you are going and what proves it." }, ...resume.lines].map((l) => (
                <div key={l.before} className="grid gap-4 py-5 sm:grid-cols-2">
                  <div>
                    <dt className={`text-sm ${muted}`}>Before</dt>
                    <dd className="mt-1 leading-7">{l.before}</dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-brand-800 dark:text-brand-300">After</dt>
                    <dd className="mt-1 leading-7 font-medium">{l.after}</dd>
                    <dd className={`mt-2 text-sm leading-6 ${muted}`}>{l.why}</dd>
                  </div>
                </div>
              ))}
            </dl>
            <p className="mt-4 leading-7">Words the job post asked for that were missing: {resume.missing_keywords.join(", ")}.</p>
            <Link href="/ai/resume" className={`${secondaryButton} mt-4`}>
              Review my resume
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
