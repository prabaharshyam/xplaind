import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { AI_KINDS, type AiKind } from "@/lib/ai/limits";
import { activePayments, paymentProvider, proOpen, providerName } from "@/lib/billing/config";
import { FREE_DAILY_KINDS, KIND_LABEL, ON_SALE_PLAN_IDS, PLANS, type PlanId, TIER_LIMITS, usdPricesOn } from "@/lib/billing/plans";
import { CurrencySync } from "@/components/billing/currency";
import { DualPrice } from "@/components/billing/dual-price";
import { LowestPerDay, OfferStrip, PlanPrice } from "@/components/billing/holiday-offer";
import { BUSINESS } from "@/lib/business";
import { getTestimonials } from "@/lib/content";
import { JsonLd } from "@/components/json-ld";
import { pricingGraph } from "@/lib/content/structured";
import { pageMeta } from "@/lib/seo";
import { CurrentPlanBanner, OwnedTag } from "@/components/billing/my-pass";
import { FREE_TRIES } from "@/lib/product-facts";
import { proCatalog } from "@/lib/content/pro-lessons";
import { BuyPass } from "./buy-pass";
import { ProLessons } from "./pro-lessons";
import { secondaryButton } from "@/components/ui";
import { FunnelPing } from "@/components/funnel-ping";
import { Mark, NbSection } from "@/components/notebook";
import { FeatureDeck } from "@/components/home/feature-deck";
import { MiniCert, MiniInterview, MiniNotes, MiniResume, MiniTutor } from "@/components/home/showcase";

export const metadata: Metadata = pageMeta({
  title: "Xplaind Pro: AI Lessons, Mock Interviews, Resume Reviews",
  description:
    "The basics lessons are free. A pass opens every intermediate to expert AI lesson, with full AI mock interviews, a scored report and your resume matched to each job post. No auto-renewal, 7-day refund.",
  path: "/pricing",
  ownImage: true,
});

/**
 * Item 5 (re-audit, 2026-12-20): one free-interview line. The table names the two interview helpers apart, so the
 * spoken mock interview with Zarina (one free interview of 2 questions) is never read beside a "2 tries" row.
 */
const PRICING_LABEL: Partial<Record<AiKind, string>> = {
  interview: "Reviews of a typed practice round (up to 10 answers)",
  voice: "AI mock interviews with Zarina, with a detailed report",
};

// Item 5: Zarina's interview leads the table, the product the pass is for, beside the typed practice review.
const ORDER: AiKind[] = [
  "voice",
  "interview",
  "tutor",
  "grade",
  "resume",
  "book",
  "notes",
  "scan",
];

const LESSONS = proCatalog();

/** PAY-21: what Pro adds, listed once under the three passes, because a pass only changes how long Pro lasts. */
const PRO_FEATURES: { title: string; detail: string }[] = [
  // PAY-24: the lessons lead, counted from the content.
  { title: `${LESSONS.pro} intermediate to expert lessons`, detail: `Across all ${LESSONS.roles.length} AI roles` },
  { title: "AI mock interviews with Zarina", detail: "With a scored report. Up to 4 a day" },
  { title: "Resume matched to the job", detail: `Line-by-line fixes. Up to ${TIER_LIMITS.pro.resume} a day` },
  { title: "AI tutor in your language", detail: `Up to ${TIER_LIMITS.pro.tutor} questions a day` },
  { title: "Interview answer feedback", detail: `Up to ${TIER_LIMITS.pro.grade} answers a day` },
  { title: "Tests from your own notes", detail: `And flashcards. Up to ${TIER_LIMITS.pro.book} sets a day` },
  { title: "AI feedback on drills and labs", detail: `Up to ${TIER_LIMITS.pro.practice} a day` },
  { title: "A verified certificate", detail: "Earned by finishing a roadmap" },
];

/** PAY-21: a climb up the roadmap, one more stop for each longer pass (decoration). */
const STOPS: Partial<Record<PlanId, number>> = { pass_month: 2, pass_6month: 3, pass_year: 4 };
function PassMark({ planId }: { planId: PlanId }) {
  const at = Array.from({ length: STOPS[planId] ?? 2 }, (_, i) => ({ x: 7 + i * 17, y: 37 - i * 10 }));
  const last = at.length - 1;
  return (
    <svg viewBox="0 0 65 44" width="65" height="44" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true" className="text-brand-700 dark:text-brand-300">
      <path d={at.map((p, i) => (i ? `H${p.x}V${p.y}` : `M${p.x} ${p.y}`)).join("")} />
      {at.map((p, i) => (
        <circle key={p.x} cx={p.x} cy={p.y} r={i === last ? 6 : 4} className={i === last ? "fill-brand-700 dark:fill-brand-300" : "fill-white dark:fill-zinc-900"} />
      ))}
    </svg>
  );
}

const FAQ: { q: string; a: string }[] = [
  {
    q: "Which pass should I pick?",
    a: "Level Up (6 months) gives you time to finish a roadmap and prepare for interviews, whether you are switching jobs, moving up or learning AI for the first time. Mastery (12 months) carries you through a whole year of learning. Kickstart (30 days) is a low-cost way to try Pro.",
  },
  {
    q: "What happens when my free tries run out?",
    a: `Your free account includes ${FREE_TRIES}. After that, the helper asks you to get Pro. The basics lessons, roadmaps, videos, practice and project guides never need Pro.`,
  },
  {
    q: "Do I need Pro for the roadmaps and lessons?",
    a: `For the roadmaps, no. Every roadmap, the ${LESSONS.free} free lessons, the videos, practice cards, interview answers and project guides come with your account, with no daily limit. The other ${LESSONS.pro} lessons, from intermediate to expert, need a pass. Without one you still see each lesson's quick answer and why it matters.`,
  },
  {
    q: "What happens to my lessons when a pass ends?",
    a: "The intermediate to expert lessons close, and everything you finished stays marked as done. The basics lessons stay open. Buy another pass when you want to carry on, and you pick up where you left off.",
  },
  {
    q: "How do I get a certificate?",
    a: "Finish every lesson on a role's roadmap (most of them come with Pro), pass the quick check (or a project) on at least 80% of them, and submit the link to one of the role's guided projects you built. Then a Pro account can claim the certificate, with a public link anyone can check and an Add to LinkedIn button. It shows what you did on Xplaind; it is not a university or government qualification.",
  },
  {
    q: "Why charge for lessons and AI help?",
    a: "The deeper lessons take the most work to write and keep current, and each AI answer costs us money to run. A pass pays for both, so Xplaind stays independent, with no ads and no sponsored rankings.",
  },
  {
    q: "Does it renew by itself?",
    a: "No. A pass is one payment for 30 days, 6 months or 12 months. When it ends you go back to a free account with the basics lessons, and you buy again only if you want to. Buying while a pass runs adds the time on at the end.",
  },
  {
    q: "How can I pay?",
    a: `${usdPricesOn() ? "Outside India: by debit or credit card from any country, in US dollars. In India: " : ""}By UPI (Google Pay, PhonePe, Paytm and others), debit or credit card, or net banking, through ${providerName()}. We never see or store your card or UPI details.`,
  },
  {
    q: "Can I get a refund?",
    a: "Yes, within 7 days of buying. The refund policy has the details.",
  },
  {
    q: "Can students under 18 buy a pass?",
    a: "No. Accounts and passes are for people aged 18 and over. Without an account you can still read the quick answer and why it matters on every lesson, and preview every roadmap.",
  },
];

/** PAY-8: the pricing page, built to show value and outcomes first and keep the choice simple. */
export default function PricingPage() {
  const open = proOpen();
  const sandbox = activePayments()?.mode === "sandbox";
  const provider = paymentProvider();
  const rows = ORDER.filter((k) => AI_KINDS.includes(k));
  const testimonials = getTestimonials();
  const outcomes = testimonials.filter((t) => t.outcome && t.outcome_on);
  const stories = outcomes.slice(0, 3);
  return (
    <main>
      <JsonLd data={pricingGraph()} />
      <FunnelPing event="pricing_view" />
      {usdPricesOn() && <CurrencySync />}
      {/* Hero: the promise and the lowest daily price. PAY-21: short, so the passes start on the first screen. */}
      {/* HD-7: the pricing hero is a page of the notebook: grid paper, the ruled frame, a margin note and the hand-drawn line. */}
      <NbSection labelledBy="pricing-h" eyebrow="passes · pricing" grid note={{ text: ["basics", "free"], top: "9rem" }} compact className="mb-8 md:mb-10">
        <h1 id="pricing-h" className="mt-3 text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-balance text-zinc-950 md:text-5xl lg:text-6xl dark:text-white">
          Walk into your interview <Mark hero>ready</Mark>
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-800 md:text-xl dark:text-zinc-200">
          {/* UX-27 (2026-12-14, owner: "users will just skim"): one line with the offer and the price; the deck below has the details. */}
          Every intermediate to expert lesson, AI mock interviews, resume reviews and a certificate. From{" "}
          <span className="font-semibold text-zinc-950 dark:text-white">
            <LowestPerDay /> a day
          </span>
          . The basics lessons are free.
        </p>
        {open && sandbox && (
          <p role="status" className="mt-6 rounded-2xl bg-amber-50 p-4 leading-7 text-amber-950 dark:bg-amber-950 dark:text-amber-100">
            Test mode: payments go to {providerName()}&apos;s test environment and no real money moves.
          </p>
        )}
      </NbSection>

      {/* The three passes. The recommended one comes first on a phone and sits in the middle on a wide screen. */}
      <section aria-labelledby="plans-h" className="scroll-mt-24 mx-auto max-w-page px-4 md:px-6">
        <h2 id="plans-h" className="sr-only scroll-mt-28">
          Choose your Pro pass
        </h2>
        <CurrentPlanBanner />
        <OfferStrip />
        {/* PAY-21: each card reads top to bottom as mark, name, price, button. On a wide screen the cards share their rows
            (subgrid), so prices and buttons line up. What Pro includes is the same for all three, so it sits once below. */}
        <ul className="grid gap-5 lg:grid-cols-3 lg:grid-rows-[repeat(3,auto)]">
          {ON_SALE_PLAN_IDS.map((id) => {
            const p = PLANS[id];
            const best = p.popular;
            return (
              <li
                key={id}
                className={`flex flex-col rounded-3xl p-6 md:p-7 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:gap-y-0 ${best ? "order-first bg-brand-50 ring-2 ring-brand-700 lg:order-none dark:bg-brand-950/50 dark:ring-brand-400" : `bg-white dark:bg-zinc-900 ${id === "pass_month" ? "max-lg:order-last" : ""}`}`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <PassMark planId={id} />
                    <div className="flex flex-col items-end gap-1.5">
                      {/* SE-16 (2026-11-18, site review): one badge, so the choice is clear; the saving line shows value. */}
                      {best && <span className="text-sm font-medium text-brand-800 dark:text-brand-300">Recommended</span>}
                      <OwnedTag planId={id} />
                    </div>
                  </div>
                  <h3 className="mt-4 text-2xl font-semibold tracking-tight text-balance">{p.name}</h3>
                  <p className="mt-1 text-zinc-700 dark:text-zinc-300">{p.note}</p>
                </div>
                {/* PAY-30, PAY-27: the price, with this visitor's offer price. */}
                <div className="mt-6">
                  <PlanPrice planId={id} />
                </div>
                <div className="mt-6">
                  {open ? (
                    <>
                      <BuyPass provider={provider} planId={id} label={p.name} popular={best} />
                      <p className="mt-2.5 text-center text-sm text-zinc-700 dark:text-zinc-300">No auto-renewal · 7-day full refund</p>
                    </>
                  ) : (
                    <p className="text-sm text-zinc-700 dark:text-zinc-300">Online payment opens shortly</p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-5 rounded-3xl bg-white p-6 md:p-7 dark:bg-zinc-900">
          <h3 className="text-xl font-semibold tracking-tight">Every pass includes everything in Free, plus:</h3>
          <ul className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
            {PRO_FEATURES.map((f) => (
              <li key={f.title} className="flex items-start gap-3 leading-6">
                <Icon name="tick" size={18} className="mt-[3px] shrink-0 text-brand-700 dark:text-brand-300" />
                <span>
                  <span className="font-medium">{f.title}</span>
                  <span className="block text-sm text-zinc-700 dark:text-zinc-300">{f.detail}</span>
                </span>
              </li>
            ))}
            <li className="flex flex-wrap items-center gap-x-5 pl-[30px]">
              <a href="#pro-lessons" className="inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                See every lesson
              </a>
              <a href="#compare-h" className="inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                Compare Free and Pro
              </a>
            </li>
          </ul>
          {/* PAY-13: the daily numbers never appear without the fair-use line. */}
          <p className="mt-5 text-sm leading-6 text-zinc-700 dark:text-zinc-300">A longer pass gives you more time with the same lessons and tools. Daily numbers are maximums within a fair-use allowance.</p>
        </div>
        <p className="mt-4 text-sm text-zinc-700 dark:text-zinc-300">
          Pay by <DualPrice inr="UPI, card or net banking" usd="card from any country, in US dollars" />, secured by {providerName()}.
        </p>
      </section>

      <ProLessons catalog={LESSONS} />

      {/* OP-1: what the money buys, as outcomes first and numbers second. */}
      <section aria-labelledby="value-h" className="mx-auto mt-20 max-w-page px-4 md:mt-28 md:px-6">
        <p className="mb-3 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">what you get</p>
        <h2 id="value-h" className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
          What you walk away with
        </h2>
        {/* UX-21 (2026-11-27, owner: "this section has so much text, make it like the slider on the home page"): one
            benefit at a time, as the home page's deck, each with a short line, three short points and a picture of it.
            PAY-15: the outcome is the heading; the tool and its daily limit sit above it. */}
        <div className="mt-10">
          <FeatureDeck
            label="What Pro gives you"
            cards={[
              {
                // SE-16: the AI interviewer leads, as the thing people buy Pro for; PS-5: the resume comes second.
                id: "interview",
                tab: "AI interviewer",
                eyebrow: "AI interviewer · up to 4 a day",
                title: "AI mock interviews, out loud",
                text: "Spoken interviews for your role or a job post. Zarina, the AI interviewer, follows up on what you actually say.",
                points: ["A hiring verdict and skill scores", "A 4-week plan for your gaps", "Adds to your readiness score out of 100"],
                cta: { href: "/interview/simulator", label: "Set up my interview" },
                more: { href: "/interview/sample-report", label: "See a sample report" },
                tone: "rose",
                visual: (
                  <div className="mx-auto max-w-[320px]">
                    <MiniInterview />
                  </div>
                ),
              },
              {
                id: "resume",
                tab: "Resume",
                eyebrow: `Resume review · up to ${TIER_LIMITS.pro.resume} a day`,
                title: "A resume matched to the job",
                text: "Line-by-line fixes and a match score against the job post.",
                points: ["Fixes in order of importance", "The keywords the job asks for", "A LinkedIn headline and About section"],
                cta: { href: "/ai/resume", label: "Review my resume" },
                tone: "emerald",
                visual: <MiniResume />,
              },
              {
                id: "certificate",
                tab: "Certificate",
                eyebrow: "Verified certificate",
                title: "A certificate anyone can check",
                text: "Earned by passing the checks and building a guided project, not by clicking through.",
                points: ["A public link anyone can open", "An Add to LinkedIn button"],
                cta: { href: "/paths", label: "Choose your role" },
                tone: "amber",
                visual: (
                  <div className="mx-auto max-w-[320px]">
                    <MiniCert />
                  </div>
                ),
              },
              {
                id: "tutor",
                tab: "AI tutor",
                eyebrow: `AI tutor · up to ${TIER_LIMITS.pro.tutor} a day`,
                title: "Never stuck, in your language",
                text: "Ask about any lesson, your code or your plan, and get a plain answer.",
                points: ["English, Hinglish and 8 Indian languages", "Hindi, Tamil, Telugu, Kannada and more"],
                cta: { href: "/ai/tutor", label: "Ask the AI tutor" },
                tone: "teal",
                visual: (
                  <div className="mx-auto max-w-[320px]">
                    <MiniTutor />
                  </div>
                ),
              },
              {
                id: "notes",
                tab: "Your notes",
                eyebrow: "Study from your notes",
                title: "Revise from your own notes",
                text: "Turn a PDF, Word or PowerPoint file into tests, flashcards or notes.",
                points: [`${TIER_LIMITS.pro.book} tests, decks or sets of notes a day`, `Ask up to ${TIER_LIMITS.pro.notes} questions from your file`, "Scanned pages and slide pictures are read too"],
                cta: { href: "/ai/book", label: "Try it with your notes" },
                tone: "sky",
                visual: <MiniNotes />,
              },
            ]}
          />
        </div>
        {/* UX-21: what every account gets, as short chips rather than a sentence to read. */}
        <div className="mt-12 rounded-3xl bg-zinc-50 p-5 md:mt-24 md:p-6 dark:bg-zinc-900">
          <p className="font-semibold">Free with every account</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm">
            {["Every roadmap", `${LESSONS.free} free lessons`, "Every video lesson", "Practice cards", "Project guides", "2-minute level check", "Plan to your interview date", "A public profile"].map((t) => (
              <li key={t} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">
                <Icon name="tick" size={14} className="text-emerald-700 dark:text-emerald-400" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        {/* PAY-15: until learners report what Pro got them, their words (about the free roadmaps) stay on the stories page, not here. */}
        {!outcomes.length && (
          <Link href="/stories" className="mt-5 inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
            Read learner stories
          </Link>
        )}
      </section>

      {/* OS-1: real learners only, and only their outcomes (PAY-15). */}
      {outcomes.length > 0 && (
        <section aria-labelledby="stories-h" className="mx-auto mt-20 max-w-page px-4 md:mt-28 md:px-6">
          <p className="mb-3 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">learners</p>
          <h2 id="stories-h" className="text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
            What learners achieved
          </h2>
          <ul className="mt-8 grid gap-5 md:grid-cols-3">
            {stories.map((t) => (
              <li key={t.name}>
                <figure className="h-full rounded-3xl bg-zinc-50 p-6 dark:bg-zinc-900">
                  {t.outcome && <p className="font-semibold text-emerald-800 dark:text-emerald-300">{t.outcome}</p>}
                  <blockquote className="mt-2 leading-7 text-zinc-800 dark:text-zinc-200">“{t.excerpt ?? t.quote}”</blockquote>
                  <figcaption className="mt-3 text-sm font-medium">
                    {t.name}, <span className="font-normal text-zinc-700 dark:text-zinc-300">{t.role}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
          <Link href="/stories" className="mt-5 inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
            Read learner stories
          </Link>
        </section>
      )}

      {/* Free against Pro, plainly. */}
      <section aria-labelledby="compare-h" className="mx-auto mt-20 max-w-page px-4 md:mt-28 md:px-6">
        <p className="mb-3 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">free and pro</p>
        <h2 id="compare-h" className="text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
          Free account or Pro
        </h2>
        {/* PAY-13 (2026-11-21, owner): the fair-use allowance comes first, so the daily numbers below never read as a promise it can break. */}
        {/* UX-22: the same facts as three short points. */}
        <ul className="mt-4 flex flex-col gap-1.5 text-sm leading-6 text-zinc-700 sm:flex-row sm:flex-wrap sm:gap-x-6 dark:text-zinc-300">
          {["Daily maximums, within a fair-use allowance", "Over it, AI helpers free up day by day", "Lessons have no daily limit"].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <Icon name="tick" size={14} className="mt-1 shrink-0 text-brand-700 dark:text-brand-300" />
              {t}
            </li>
          ))}
        </ul>
        <div role="region" aria-label="Free account and Pro compared" tabIndex={0} className="mt-8 overflow-x-auto rounded-3xl bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-zinc-900">
          {/* PAY-14: no minimum width, so all three columns fit a 360 px phone and the Pro column is never off-screen. */}
          <table className="w-full text-left text-sm md:text-base">
            <caption className="sr-only">AI helper uses: free trial in total, and Pro&apos;s most per day within its fair-use allowance</caption>
            <thead>
              <tr className="text-sm">
                <th scope="col" className="p-3 md:py-4 font-semibold md:px-6">
                  What you get
                </th>
                <th scope="col" className="p-3 md:py-4 font-semibold md:px-6">
                  Free account
                </th>
                <th scope="col" className="p-3 md:py-4 font-semibold text-brand-800 md:px-6 dark:text-brand-300">
                  Pro<span className="block text-xs font-normal md:inline md:text-sm md:font-semibold">
                    <span className="max-md:sr-only">, </span>within your fair-use allowance
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-zinc-200 dark:border-zinc-800">
                <th scope="row" className="p-3 md:py-4 font-medium md:px-6">
                  Basics lessons, roadmaps, videos, practice and projects
                </th>
                <td className="p-3 md:py-4 md:px-6">Unlimited</td>
                <td className="p-3 md:py-4 font-semibold md:px-6">Unlimited</td>
              </tr>
              <tr className="border-t border-zinc-200 dark:border-zinc-800">
                <th scope="row" className="p-3 md:py-4 font-medium md:px-6">
                  Intermediate to expert lessons
                </th>
                <td className="p-3 md:py-4 md:px-6">Quick answer only</td>
                <td className="p-3 md:py-4 font-semibold md:px-6">All {LESSONS.pro}</td>
              </tr>
              {rows.map((k) => (
                <tr key={k} className="border-t border-zinc-200 dark:border-zinc-800">
                  <th scope="row" className="p-3 md:py-4 font-medium md:px-6">
                    {PRICING_LABEL[k] ?? KIND_LABEL[k]}
                  </th>
                  <td className="p-3 md:py-4 md:px-6">
                    {k === "voice"
                      ? "1 free interview of 2 questions"
                      : TIER_LIMITS.free[k] === 0
                        ? "Pro only"
                        : FREE_DAILY_KINDS.includes(k)
                          ? `${TIER_LIMITS.free[k]} a day`
                        : `${TIER_LIMITS.free[k]} ${TIER_LIMITS.free[k] === 1 ? "try" : "tries"} in total`}
                  </td>
                  <td className="p-3 md:py-4 font-semibold md:px-6">
                    {/* VI-3: 40 voice turns a day is about four 5-question interviews. */}
                    {k === "voice" ? "About 4 interviews of 5 questions a day" : `Up to ${TIER_LIMITS.pro[k]} a day`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CB-1: batches for colleges, institutes and companies. */}
      <section aria-labelledby="batch-h" className="mx-auto mt-20 max-w-page px-4 md:mt-28 md:px-6">
        <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 sm:flex-row sm:items-center sm:justify-between md:p-8 dark:border-zinc-800 dark:bg-zinc-900">
          <div>
            <h2 id="batch-h" className="text-xl font-semibold tracking-tight">
              Buying for a batch?
            </h2>
            <p className="mt-1 leading-7 text-zinc-700 dark:text-zinc-300">Pro for 10 or more learners, on one invoice.</p>
          </div>
          <Link href="/colleges" className={`${secondaryButton} shrink-0`}>
            Plans for colleges
          </Link>
        </div>
      </section>

      {/* Risk reversal. */}
      <section aria-labelledby="refund-h" data-theme="dark" className="nb-grid-dark mt-20 bg-page-deep text-white md:mt-28">
        <div className="mx-auto grid max-w-page gap-6 px-4 py-14 md:grid-cols-[1.4fr_1fr] md:items-center md:px-6 md:py-16">
          <div>
            <p className="mb-3 font-mono text-sm text-brand-300 lowercase">the promise</p>
            <h2 id="refund-h" className="text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
              Try Pro for 7 days, risk free
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-8">
              Full refund within 7 days, any reason. Nothing renews.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <a href="#plans-h" className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 py-3 font-semibold text-brand-900 transition hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.97]">
              Choose your pass
            </a>
            <Link href="/refunds" className="text-sm font-medium underline underline-offset-4">
              Read the refund policy
            </Link>
          </div>
        </div>
      </section>

      {/* Questions, folded so the page stays short. */}
      <section aria-labelledby="faq" className="mx-auto mt-20 max-w-3xl px-4 md:mt-28 md:px-6">
        <p className="mb-3 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">questions</p>
        <h2 id="faq" className="text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
          Questions
        </h2>
        <div className="mt-8 flex flex-col gap-3">
          {FAQ.map((f) => (
            <details key={f.q} className="group rounded-2xl bg-white dark:bg-zinc-900">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-4 text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden="true" className="shrink-0 text-2xl leading-none text-brand-700 transition-transform group-open:rotate-45 dark:text-brand-300">
                  +
                </span>
              </summary>
              <p className="px-5 pb-5 leading-7 text-zinc-800 dark:text-zinc-200">
                {f.a}
                {f.q.startsWith("Can I get a refund") && (
                  <>
                    {" "}
                    <Link href="/refunds" className="text-brand-800 underline underline-offset-2 dark:text-brand-300">
                      Read the refund policy
                    </Link>
                    .
                  </>
                )}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* BIZ-1: what is sold, by whom, and how it is delivered, for learners and the payment gateway. */}
      <section aria-labelledby="what-h" className="mx-auto mt-20 max-w-3xl px-4 pb-20 md:px-6">
        <h2 id="what-h" className="text-lg font-semibold">
          What you can buy
        </h2>
        {/* UX-22: the facts a payment gateway checks, as a short list rather than one long paragraph. */}
        <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm leading-6 text-zinc-700 sm:grid-cols-[9rem_1fr] dark:text-zinc-300">
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">What</dt>
          <dd>
            <strong className="font-semibold">Pro passes</strong>: every intermediate to expert lesson, higher daily limits on the AI helpers (AI tutor, interview feedback, mock interview reports, project
            review, resume review and study from your notes), within a fair-use allowance, and verified certificates
          </dd>
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">Length</dt>
          <dd>30 days, 6 months or 12 months, no auto-renewal</dd>
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">Price</dt>
          <dd>{usdPricesOn() ? "Indian rupees in India, GST included; US dollars everywhere else" : "Indian rupees, GST included"}</dd>
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">Delivery</dt>
          <dd>Digital: it starts on your account as soon as the payment is confirmed; nothing is shipped</dd>
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">Free</dt>
          <dd>The basics lessons, roadmaps, videos, practice and project guides need no pass</dd>
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">Seller</dt>
          <dd>Sold by {BUSINESS.legalName} (GSTIN {BUSINESS.gstin})</dd>
          <dt className="font-semibold text-zinc-900 dark:text-zinc-100">Help</dt>
          <dd>
            <Link href="/contact" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Contact us
            </Link>{" "}
            ·{" "}
            <Link href="/refunds" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Refund and cancellation policy
            </Link>
          </dd>
        </dl>
        {!open && (
          <p role="status" className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
            Online payment for passes opens shortly. Until then, everything on Xplaind, including the AI helpers, works as usual.
          </p>
        )}
      </section>
    </main>
  );
}
