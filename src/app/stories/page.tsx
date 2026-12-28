import { Testimonials } from "@/components/home/testimonials";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { PageHero } from "@/components/page-hero";
import { BUSINESS } from "@/lib/business";
import { getTestimonials } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Learner Stories: What Xplaind Learners Say and Achieve",
  description: "Real learners on Xplaind, in their own words and shared with their permission: what they used and what changed for them. Nothing invented.",
  path: "/stories",
});

const A = "font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300";
const day = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** OS-1 and SO-1: learners' outcomes and words, only real ones, shared with their permission. */
export default function StoriesPage() {
  const all = getTestimonials();
  const outcomes = all.filter((t) => t.outcome && t.outcome_on);
  // OS-2: totals only from learners who shared their proof, and only once there are enough for a middle value to mean something.
  const proofs = outcomes.flatMap((t) => t.proof ?? []);
  const middle = (n: number[]) => [...n].sort((a, b) => a - b)[Math.floor(n.length / 2)];
  const share = `mailto:${BUSINESS.email}?subject=${encodeURIComponent("My Xplaind story")}&body=${encodeURIComponent("Role before:\nRole now:\nHow many months, and hours a week:\nMy LinkedIn (optional):\nMy project link (optional):\nThe hardest part of the interview:\nIn my own words:\n\nYou may publish this on xplaind.app: yes / no")}`;
  return (
    <main>
      <PageHero theme="career" shape="icon:star" icon="star" eyebrow="Learner stories" title="What learners say" lead="Real learners, their words, with permission." />
      <div className="mx-auto max-w-4xl px-4 pt-4 pb-16 md:px-6">
        {all.length > 0 && (
          <section aria-labelledby="words-h">
            <h2 id="words-h" className="text-2xl font-semibold tracking-tight md:text-3xl">
              In their own words
            </h2>
            {/* UX-22 (2026-11-27, owner: "don't have sections with so much text"): the home page's sideways row of short
                excerpts; "Read more" opens each whole quote. */}
            <Testimonials items={all} />
          </section>
        )}

        {outcomes.length > 0 && (
          <section aria-labelledby="outcomes-h" className="mt-14">
            <h2 id="outcomes-h" className="text-2xl font-semibold tracking-tight md:text-3xl">
              Outcomes
            </h2>
            {proofs.length >= 5 && (
              <p className="mt-3 text-lg leading-8">
                {proofs.length} learners shared their switch. The middle one took {middle(proofs.map((p) => p.months))} months at {middle(proofs.map((p) => p.hours_per_week))} hours a week.
              </p>
            )}
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {outcomes.map((t) => (
                <li key={t.name} className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
                  <p className="flex items-start gap-2 text-lg font-semibold">
                    <Icon name="trophy" size={20} className="mt-1 shrink-0 text-emerald-700 dark:text-emerald-300" />
                    {t.outcome}
                  </p>
                  <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                    {t.name}, {t.role} · confirmed {day(t.outcome_on!)}
                  </p>
                  {t.proof && (
                    <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm leading-6 [&_dt]:text-zinc-600 dark:[&_dt]:text-zinc-400">
                      <dt>Before</dt>
                      <dd>{t.proof.before_role}</dd>
                      <dt>Now</dt>
                      <dd>{t.proof.after_role}</dd>
                      <dt>Time</dt>
                      <dd>
                        {t.proof.months} months, {t.proof.hours_per_week} hours a week
                      </dd>
                      {t.proof.hurdle && (
                        <>
                          <dt>Hardest part</dt>
                          <dd>{t.proof.hurdle}</dd>
                        </>
                      )}
                    </dl>
                  )}
                  <blockquote className="mt-3 leading-7 text-zinc-800 dark:text-zinc-200">“{t.excerpt ?? t.quote}”</blockquote>
                  {(t.proof?.linkedin || t.proof?.project_url) && (
                    <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
                      {t.proof.linkedin && (
                        <a href={t.proof.linkedin} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center ${A}`}>
                          LinkedIn<span className="sr-only"> of {t.name} (opens in a new tab)</span>
                        </a>
                      )}
                      {t.proof.project_url && (
                        <a href={t.proof.project_url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 items-center ${A}`}>
                          Project<span className="sr-only"> by {t.name} (opens in a new tab)</span>
                        </a>
                      )}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="share-h" className="mt-14 rounded-3xl bg-brand-50 p-6 md:p-8 dark:bg-brand-950/30">
          <h2 id="share-h" className="text-xl font-semibold">
            Did Xplaind help you?
          </h2>
          <p className="mt-2 leading-7">
            New role, switch or cleared interview? Tell us. Shared only with your OK; removable any time.
          </p>
          <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
            It helps others most if you include your role before and after, how long it took, hours a week, your project link and the hardest part of the interview.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <a href={share} className={A}>
              Share your story
            </a>
            <Link href="/pricing" className={A}>
              See what Pro includes
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
