import { proOpen } from "@/lib/billing/config";
import { accountsEnabled } from "@/lib/supabase/config";
import { siteGraph } from "@/lib/content/structured";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { FREE_LINE, FREE_TRIES, PRO_LINE, TERMS_LINE, POSITION } from "@/lib/product-facts";
import { LESSON_LANGS } from "@/lib/content/schema";
import { FieldChooser } from "@/components/home/field-chooser";
import { HomeOffer } from "@/components/billing/home-offer";
import { Testimonials } from "@/components/home/testimonials";
import { Roll } from "@/components/motion/roll";
import { ExplainedSection } from "@/components/home/explained";
import { HeroFigure } from "@/components/home/hero-figure";
import { RouteScene } from "@/components/home/route-scene";
import { MiniResume } from "@/components/home/showcase";
import { DrawnArrow, FigNo, Figure, Mark, NbSection } from "@/components/notebook";
import { RoleIndex } from "@/components/home/role-index";
import { ZarinaBand } from "@/components/home/zarina-band";
import { JsonLd } from "@/components/json-ld";
import { getContent, getPaths, getProjects, getStops, getTestimonials, getSwitches } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { getJobs } from "@/lib/content/jobs";
import { pathView, switchTimes } from "@/lib/content/paths";
import { CODING_LABEL, ROLES_YEAR, lessonCountLabel, liveStages } from "@/lib/paths";
import { arrowLink, goButtonLg, secondaryButtonLg } from "@/components/ui";

export const metadata: Metadata = {
  // SE-8: the brand first, then what people search for ("learn AI free", "AI course", "AI engineer roadmap").
  title: { absolute: "Learn AI Online: Your AI Career Path From Any Job | Xplaind" },
  description:
    "Learn AI online, step by step, in simple English. From any job or straight from college: see the AI roles that fit you, what to learn and how long it takes, then practise the interview with an AI interviewer.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Learn AI online and move into an AI career, from any job",
    description:
      "From the job you have today, or from college: the AI roles that fit you, what to learn and how long it takes, lessons in simple English and AI mock interviews, wherever you live.",
    url: "/",
  },
};


/** AQ-6, kept in HD-7: the first lesson in each language it is written in. */
const LANG_LINKS = [
  { name: "English", href: "/stop/what-is-ai", hrefLang: "en" },
  ...LESSON_LANGS.map((l) => ({ name: l.htmlLang.endsWith("-Latn") ? l.label : l.name, href: `/stop/what-is-ai/${l.id}`, hrefLang: l.htmlLang })),
];

const FAQ = [
  // SW-2 (2026-12-01): the questions working professionals ask first.
  {
    q: "I work in IT but don't know Python or programming. Can I still move into AI?",
    a: "Yes. Several AI roles need little or no coding, such as AI Automation Specialist, AI Product Manager and AI Governance Specialist, and for the coding roles you learn Python from zero first, in five free short lessons. Choose the work you do today on Xplaind, for example infrastructure, testing, support or development, and you see the AI roles that fit you, the skills you already have and what to learn next.",
  },
  {
    q: "How do I learn AI online, step by step?",
    a: "Start from where you are. On Xplaind you choose your current job or say you are a student, and you see the AI roles that fit you and a roadmap in the right order: a short lesson in simple English for each topic, the best course or video for it, a quick check, projects and interview practice. You can learn AI online at your own pace, on your phone, with lessons in English, Tamil, Hindi, Tanglish or Hinglish.",
  },
  {
    q: "Can I learn this while working full time?",
    a: "Yes, that is who Xplaind is built for. Lessons are short and each one shows its real time, the weekly plan fits lessons around the hours you have, and your path shows an estimate of how long a role takes at, say, 5 hours a week. Everything works on a phone.",
  },
  // One of the five that show without a tap: what is free is the first thing a new visitor checks.
  ...(proOpen()
    ? [
        {
          q: "What is free, and what needs Pro?",
          a: `${FREE_LINE} ${PRO_LINE} ${TERMS_LINE} The Pricing page lists every lesson in Pro.`,
        },
      ]
    : []),
  {
    q: "Will my years in IT count when I move into AI?",
    a: "They help, especially for roles close to your work: infrastructure fits MLOps, testing fits AI evaluation, support fits AI automation and client-facing roles, and developers fit GenAI engineering. Show it with projects that use your experience; that says more than a certificate.",
  },
  {
    q: "What is Xplaind?",
    a: "Xplaind is an AI learning platform for learners everywhere. It gives you a step-by-step roadmap for the AI job you want, from AI engineer and generative AI engineer to AI product manager, a short lesson in simple English for every topic on it, the best course or video for each topic, guided projects for your portfolio and AI interview questions with answers. It is not related to xplaind.com, a different website about accounting and finance.",
  },
  {
    q: "What will I be able to do at the end?",
    a: `Each roadmap ends with what the job asks for: you can build and explain the projects a hiring manager looks for, answer the interview questions for your role out loud, and show a resume that passes the filters. Along the way, every topic has a short lesson, a quick check and the course or video that teaches it best, so you always know your next step.${
      proOpen() ? ` The basics lessons are free. The intermediate to expert lessons and the AI tools (tutor, interview feedback, resume review and the rest) come with a Pro pass; a free account includes ${FREE_TRIES}.` : ""
    } Some outside courses we recommend charge for a certificate or the course itself; we always show the price and the date we checked it.`,
  },
  {
    q: "How is this different from YouTube and online courses?",
    a: "YouTube and course sites are great at teaching single topics, but they leave you to decide what to learn, in what order, and when you are ready for a job. Xplaind does that part. Each roadmap puts every topic a role needs in order, explains each one in a short lesson in simple English, points you to the one course or video that teaches it best, checks that you understood it, gives you projects to build along the way and ends with interview practice. You still learn from the best courses out there; we tell you which one to take next.",
  },
  {
    q: "Can I learn in Tamil or Hindi?",
    a: "Yes. Every basics and intermediate lesson, and many advanced ones, are also written in everyday spoken Tamil and Hindi, the way you would explain it to a friend, and in Tanglish and Hinglish, which are the same Tamil and Hindi written in English letters. Technical terms, code and numbers stay in English, as they do at work. Open one of these lessons and use the Read in switch at the top. The expert lessons, videos, courses and the quick check are in English for now.",
  },
  {
    q: "Which AI role should I choose?",
    a: "Start from what you do today and what you enjoy. If you can code, or want to, AI Engineer is the broadest start. Generative AI & LLM Engineer, Agentic AI Engineer, Machine Learning Engineer, MLOps Engineer and AI Security Engineer go deeper into one area, AI System Architect designs whole systems, and Forward Deployed Engineer adds working directly with clients. If you would rather not code, AI Product Manager, AI Automation Specialist and AI Governance & Compliance Specialist fit people from business, operations, law or policy. Still unsure? Pick the work you do today on the Switch to AI page and it shows the roles that fit you, best first.",
  },
  {
    q: "Will this get me a job?",
    a: "No website can promise you a job, and we won't. What Xplaind gives you is what hiring managers look for: the skills each role needs in the right order, projects you can show, practice answering real interview questions out loud, a resume review, and an honest view of salaries and live openings. The learning and the applying are yours; we make sure you spend your time on the right things.",
  },
  {
    q: "Do I need an account?",
    a: accountsEnabled()
      ? `For the full basics lessons, yes, a free one. Three full lessons, a sample interview report and a sample resume review are open to everyone. Anyone can read the quick answer and why it matters on every lesson, preview every roadmap, take the level test and read the guides on the blog. A free account opens the basics lessons in full, every video lesson and course, the project guides, the full roadmaps, progress synced across your phone and laptop, the mock interview, the PDF roadmaps and the library of research papers and books. The intermediate to expert lessons and the AI tools are part of Pro; a free account includes ${FREE_TRIES}. Accounts are for learners aged 18 and over.`
      : "Not to start. You can read every lesson, follow any roadmap and practice with the cards and interview questions without signing up, and your progress is saved in your browser. An account keeps your progress in sync across your phone and laptop, and unlocks the mock interview, the PDF roadmaps and the library of research papers and books. Accounts are for learners aged 18 and over.",
  },
];

export default function Home() {
  const testimonials = getTestimonials();
  const paths = getPaths().map(pathView);
  const stops = getStops();
  // CQ-10: the roles drawn on the 3D road's first card, counted from the content so they never go stale.
  const routeRoles = ["ai-engineer", "genai-engineer", "mlops-engineer"].flatMap((id) => {
    const p = paths.find((x) => x.id === id);
    return p ? [{ name: p.name, meta: `${CODING_LABEL[p.coding]} · ${p.counts.all} lessons` }] : [];
  });
  const interview = getInterviewViews();
  const market = getJobs().market;
  const checked = new Date(`${market.checked}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const checkedMonth = new Date(`${market.checked}T00:00:00+05:30`).toLocaleDateString("en-IN", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
  const stats = [
    { value: String(stops.length), label: "lessons in simple English" },
    { value: String(interview.length), label: "interview questions with answers" },
    { value: String(getContent().resources.length), label: "hand-picked courses and videos" },
    { value: String(getProjects().length), label: "guided projects" },
  ];
  const switches = getSwitches();

  return (
    <main className="relative isolate">
      <JsonLd data={siteGraph()} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      {/* HD-6 (owner, 2026-12-20: "go ahead and build the home page... this exact design"): the engineer's notebook.
          The hero is a grid-paper page: the promise with a hand-drawn line under "any job.", the three counts and a framed
          figure with the product's three parts as real screens. HD-5's career line is gone; the hero still loads no
          three.js, and nothing in it can paint over the sticky menu bar (no z-index, no fixed layers). */}
      <section data-hero className="home-hero nb-grid relative overflow-x-clip" aria-labelledby="hero-heading">
        <div className="mx-auto max-w-page md:grid md:grid-cols-[6.5rem_minmax(0,1fr)] md:border-x md:border-zinc-200 dark:md:border-zinc-800">
          <div aria-hidden="true" className="relative hidden md:block md:border-r-[1.5px] md:border-brand-400/40 dark:md:border-brand-300/25" />
          <div className="min-w-0 px-4 pt-8 pb-10 md:px-12 md:pt-16 md:pb-20 lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start lg:gap-14">
            <div>
              <p data-hero-fade className="font-mono text-sm text-brand-800 dark:text-brand-300">
                your route into ai
              </p>
              <h1 id="hero-heading" className="mt-4 max-w-3xl text-[min(2.6rem,calc((100vw-2rem)/9.45))] leading-[1.02] font-semibold tracking-[-0.04em] text-zinc-950 sm:text-6xl lg:text-[4.6rem] xl:text-[5.4rem] dark:text-white">
                {/* AQ-7: plain text, whole at first paint; only the line under "any job." draws in. */}
                {/* HD-10 (owner, 2026-12-24): on phones, exactly two lines. The first is 9.16 em wide, so the size follows the
                    screen (100vw less the page's 2rem of padding) until it reaches 2.6rem. */}
                <span className="max-sm:block max-sm:whitespace-nowrap">Move into an AI career</span> from <Mark hero>any job.</Mark>
              </h1>
              <p data-hero-fade className="mt-6 max-w-xl text-base leading-7 text-zinc-800 sm:text-lg sm:leading-8 dark:text-zinc-200">
                {/* HD-9: the owner's pick, word for word. */}
                No AI background? Good. We&apos;ll show you what to learn, keep it simple, and get you interview-ready.
              </p>
              <div data-hero-fade className="relative mt-7 flex flex-col gap-3 sm:flex-row sm:whitespace-nowrap">
                {/* Owner, 2026-12-21: the "start here" arrow draws itself toward the first button as the page scrolls, and its head
                    rides the tip of the line the whole way, so it is never loose. The drawing stays tied to the buttons, so the
                    finished arrow always points at "Find my path into AI". From 768 px, in the margin. */}
                <span aria-hidden="true" className="pointer-events-none absolute top-1/2 right-full -mt-[62px] hidden h-[70px] w-[120px] text-brand-700 md:block dark:text-brand-300">
                  <span className="absolute -top-7 left-0 font-mono text-xs leading-4 text-brand-800 dark:text-brand-300">
                    start
                    <br />
                    here
                  </span>
                  <DrawnArrow hero className="inset-0" />
                </span>
                <Link href="/switch" className={goButtonLg}>
                  <Roll text="Find my path into AI" />
                </Link>
                {/* Owner, 2026-12-20: not "Talk to Zarina"; nobody knows who Zarina is yet, so the button says what it is. */}
                <Link href="/interview/simulator" className={secondaryButtonLg}>
                  <Roll text="Try a mock interview" />
                </Link>
              </div>
              {/* AQ-6: the one place the page names the five lesson languages. */}
              {/* HD-7 keeps AQ-6's India-first touch: each language opens the first lesson in that language. */}
              <p data-hero-fade className="mt-4 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                Lessons in{" "}
                {LANG_LINKS.map((l, i) => (
                  <Fragment key={l.href}>
                    {i > 0 && (i === LANG_LINKS.length - 1 ? " and " : ", ")}
                    <Link href={l.href} hrefLang={l.hrefLang} className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 dark:text-brand-300 dark:decoration-brand-700">
                      {l.name}
                    </Link>
                  </Fragment>
                ))}
                . Mock interviews in English.
              </p>
              {/* PO-1 (site audit, 2026-12-28): what Xplaind is next to the big course sites, said once, under the owner's line (HD-9). */}
              <p data-hero-fade className="mt-4 max-w-xl border-l-2 border-brand-700 pl-4 text-sm leading-6 text-zinc-800 dark:border-brand-300 dark:text-zinc-200">
                {POSITION}{" "}
                <Link href="/compare" className="font-medium text-brand-800 underline decoration-brand-300 underline-offset-4 hover:decoration-brand-700 dark:text-brand-300 dark:decoration-brand-700">
                  See how we compare
                </Link>
              </p>
              {/* Owner, 2026-12-21: every label sits on two lines ("short / lessons", "ai roles of / 2027", "interview / questions"),
                  so the three numbers line up at every width. */}
              <dl data-hero-fade className="mt-8 grid max-w-xl grid-cols-3 border-t border-zinc-950 pt-4 dark:border-white">
                {[
                  { value: String(stops.length), label: "short lessons" },
                  { value: String(paths.length), label: `ai roles of ${ROLES_YEAR}` },
                  { value: String(interview.length), label: "interview questions" },
                ].map((m, i) => (
                  <div key={m.label} className={`flex flex-col-reverse ${i ? "border-l border-zinc-200 pl-4 dark:border-zinc-800" : ""}`}>
                    <dt className="mt-1 max-w-[11ch] font-mono text-xs text-zinc-600 dark:text-zinc-400">{m.label}</dt>
                    <dd className="font-mono text-2xl font-medium text-zinc-950 tabular-nums md:text-3xl dark:text-white">
                      {m.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-10 lg:mt-2">
              <HeroFigure resume={<MiniResume />} />
            </div>
          </div>
        </div>
      </section>

      {/* PAY-22 (owner, 2026-12-22): the first-visit half price, straight after the hero, while passes are on sale. */}
      {proOpen() && <HomeOffer />}

      {/* HD-8 (owner, 2026-12-21): V1.0's 3D road, redrawn as a notebook page. Scrolling through the band walks the road
          past four gates. Owner, 2026-12-21: not shown below 1024 px, where the 3D walk can't run; a laptop without WebGL or
          with reduced motion gets the drawn poster, and nothing below 1024 px loads three.js (PF-1). */}
      <NbSection labelledBy="route-heading" eyebrow="the route · one road, four stops" note={{ text: ["scroll", "to walk it"], top: "14rem" }} className="max-lg:hidden">
        <h2 id="route-heading" className="mt-3 max-w-3xl text-2xl font-semibold sm:text-3xl tracking-[-0.03em] md:text-5xl">
          From where you are to your AI job
        </h2>
        <div className="mt-6 md:mt-12">
          <RouteScene roles={routeRoles} />
        </div>
      </NbSection>

      {/* SW-2 (2026-12-01): start from the work you do today. SW-4 (2026-12-03): one chooser, roles and first month together. */}
      <NbSection labelledBy="fields-heading" n={1} eyebrow="where you are today" note={{ text: ["best fit", "first"], top: "27rem" }}>
        <h2 id="fields-heading" className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
          Start from where you are today
        </h2>
        <p className="mt-4 max-w-3xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">Pick the work you do now, or student. See the AI roles that fit you and your first month.</p>
        <FieldChooser
          fields={switches.map((w) => ({
            id: w.id,
            field: w.field,
            titles: w.titles,
            roles: switchTimes(w).flatMap((r) => {
              const p = paths.find((x) => x.id === r.pathId);
              return p ? [{ id: p.id, name: p.name, coding: CODING_LABEL[p.coding], time: r.time }] : [];
            }),
            weeks: w.first_month.map((m) => m.replace(/^Week \d+:\s*/, "")),
          }))}
        />
      </NbSection>

      {/* AQ-6: how lessons explain things, straight after "Start from where you are today". */}
      <ExplainedSection />

      <NbSection id="roles" labelledBy="roles-heading" n={3} eyebrow={
          <>
            {/* Owner, 2026-12-21: one line on phones, so "roadmaps ·" waits for 640 px. */}
            <span className="max-sm:hidden">roadmaps · </span>the {paths.length} hottest ai roles of {ROLES_YEAR}
          </>
        } note={{ text: ["new for", String(ROLES_YEAR)], top: "18rem" }}>
        <div className="mt-3 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <h2 id="roles-heading" className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
            Choose your AI role
          </h2>
          <Link href="/paths" className="shrink-0 text-sm font-semibold whitespace-nowrap text-brand-800 hover:underline md:text-base dark:text-brand-300">
            Compare all roles →
          </Link>
        </div>
        <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">
          {`A step-by-step roadmap for each of the ${paths.length} hottest AI roles of ${ROLES_YEAR}. Not sure?`}{" "}
          {/* On a phone the link starts its own line, so it never breaks mid-phrase. */}
          <span className="block sm:inline">
            <Link href="/start" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Take the 2-minute level check
            </Link>
            .
          </span>
        </p>
        <RoleIndex roles={paths.map((p) => ({ id: p.id, name: p.name, coding: CODING_LABEL[p.coding], needs: p.needs, lessons: lessonCountLabel(p.counts), stages: liveStages(p.stages).map((s) => s.title) }))} />
      </NbSection>

      <ZarinaBand />

      {/* SO-1: learners in their own words, each one a ruled note. */}
      {testimonials.length > 0 && (
        <NbSection labelledBy="voices-heading" n={5} eyebrow="learners">
          <h2 id="voices-heading" className="mt-3 max-w-3xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
            What early learners say
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">Freshers, founders and working professionals who tried Xplaind first.</p>
          <Testimonials items={testimonials} notes />
        </NbSection>
      )}

      {/* HM-7: what is inside, counted, and the market behind the promise, each figure sourced and dated (JB-4). */}
      <NbSection labelledBy="trust-heading" n={testimonials.length > 0 ? 6 : 5} eyebrow="proof">
        <h2 id="trust-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
          What is inside, today
        </h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">No paid rankings, no ads. Every course is picked on merit.</p>
        <dl className="mt-8 grid grid-cols-2 border-t border-zinc-950 md:grid-cols-4 dark:border-white">
          {stats.map((m, i) => (
            <div key={m.label} className={`flex flex-col-reverse justify-end py-5 md:py-7 ${i % 2 ? "border-l border-zinc-200 pl-4 dark:border-zinc-800" : ""} ${i > 1 ? "border-t border-zinc-200 md:border-t-0 dark:border-zinc-800" : ""} ${i === 2 ? "md:border-l md:pl-6" : ""} ${i % 2 ? "md:pl-6" : ""}`}>
              <dt className="mt-3 font-mono text-xs leading-5 text-zinc-600 md:text-sm dark:text-zinc-400">{m.label}</dt>
              <dd className="font-mono text-4xl leading-none font-medium text-zinc-950 tabular-nums md:text-6xl dark:text-white">
                {m.value}
              </dd>
            </div>
          ))}
        </dl>
        <Figure
          className="mt-10 md:mt-14"
          caption={
            <>
              <FigNo below={4} md={5} lg={6} /> forecasts are estimates; the sources are at the foot of the page
            </>
          }
        >
          <div className="p-5 md:p-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-mono text-xs font-normal text-zinc-600 md:text-sm dark:text-zinc-400">why now · india&apos;s ai job market</h3>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                <a href="#market-sources" className="font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
                  Sources
                </a>
                , checked {checked}
              </p>
            </div>
            <dl className="mt-5 grid gap-6 md:mt-8 md:grid-cols-3 md:gap-10">
              {market.stats.map((m) => (
                <div key={m.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-sm leading-6 text-zinc-700 md:text-base dark:text-zinc-300">{m.label}</dt>
                  <dd className="font-display text-4xl leading-none font-bold tracking-tight tabular-nums md:text-5xl">{m.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Figure>
      </NbSection>

      {/* The last page, on grid paper: a small first step, and nothing to lose by taking it. */}
      <NbSection labelledBy="final-heading" eyebrow="your ai career" grid>
        <h2 id="final-heading" className="mt-3 max-w-4xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
          Start with one short lesson. Finish with an interview you are <Mark>ready for.</Mark>
        </h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-zinc-700 md:text-lg md:leading-8 dark:text-zinc-300">Pick a role and open the first topic, with nothing to install.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/paths" className={goButtonLg}>
            <Roll text="Start my roadmap" />
          </Link>
          <Link href="/start" className={secondaryButtonLg}>
            <Roll text="Find my level first" />
          </Link>
        </div>
        {/* PS-1: the paid step, said plainly before the FAQ. PAY-19: no price pitch here; /pricing has the numbers. */}
        <p className="mt-8 max-w-xl text-base leading-7 text-zinc-700 dark:text-zinc-300">
          The basics lessons are free. Intermediate to expert lessons, AI mock interviews and resume reviews are in an optional pass, with no auto-renewal.{" "}
          <Link href="/pricing" className="font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
            See passes
          </Link>
        </p>
      </NbSection>

      {/* FAQ: the doubts that stop people starting, answered honestly. HD-6: a ruled list, Q1 to Q5. */}
      <section aria-labelledby="faq-heading" className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto max-w-page md:grid md:grid-cols-[6.5rem_minmax(0,1fr)] md:border-x md:border-zinc-200 dark:md:border-zinc-800">
          <div aria-hidden="true" className="hidden md:block md:border-r-[1.5px] md:border-brand-400/40 dark:md:border-brand-300/25" />
          <div className="min-w-0 px-4 pt-10 pb-8 md:px-12 md:pt-24 md:pb-16">
            <p className="font-mono text-sm text-brand-800 dark:text-brand-300">questions</p>
            <h2 id="faq-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
              Questions you might have
            </h2>
            {/* HM-10 (2026-12-15, owner): five questions show; the rest open with "More questions", so the page ends sooner. */}
            <div className="mt-8 max-w-4xl border-t border-zinc-950 dark:border-white">
              {FAQ.slice(0, 5).map((f, i) => (
                <FaqItem key={f.q} q={f.q} a={f.a} n={i + 1} />
              ))}
            </div>
            {FAQ.length > 5 && (
              <details className="group/more mt-3 max-w-4xl [&[open]>summary]:hidden">
                <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-zinc-300 px-5 font-medium text-brand-800 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:text-brand-300 dark:hover:bg-zinc-900 [&::-webkit-details-marker]:hidden">
                  More questions ({FAQ.length - 5})
                </summary>
                <div>
                  {FAQ.slice(5).map((f, i) => (
                    <FaqItem key={f.q} q={f.q} a={f.a} n={i + 6} />
                  ))}
                </div>
              </details>
            )}
            {/* HM-7: the guides left the page; one link keeps the blog a tap away from home. */}
            <p className="mt-6">
              <Link href="/blog" className={arrowLink}>
                Read the guides <span aria-hidden="true">→</span>
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* JB-4: where the market figures in the hero come from. HM-10: one short line, a small gap before the footer. */}
      <section id="market-sources" aria-labelledby="sources-heading" className="scroll-mt-20 pb-6 md:pb-8">
        <p className="mx-auto max-w-3xl px-4 text-xs leading-6 text-zinc-600 md:px-6 dark:text-zinc-400">
          <span id="sources-heading" role="heading" aria-level={2} className="font-semibold">
            Sources:
          </span>{" "}
          {market.stats.map((m, i) => (
            <span key={m.url}>
              {i > 0 && " · "}
              <a href={m.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                {m.source}
              </a>
            </span>
          ))}
          . Checked {checkedMonth}; forecasts are estimates.
        </p>
      </section>
    </main>
  );
}

/** One folded question, numbered like a notebook (Q1). */
function FaqItem({ q, a, n }: { q: string; a: string; n: number }) {
  return (
    <details className="group border-b border-zinc-200 py-2 md:py-3 dark:border-zinc-800">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-4 font-semibold transition-colors hover:text-brand-800 md:text-lg dark:hover:text-brand-300 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="w-7 shrink-0 font-mono text-sm font-normal text-brand-800 dark:text-brand-300">
          Q{n}
        </span>
        <span className="flex-1">{q}</span>
        <span aria-hidden="true" className="text-xl text-zinc-500 transition-transform duration-200 group-open:rotate-45 dark:text-zinc-400">
          +
        </span>
      </summary>
      <p className="mt-2 mb-3 pl-11 leading-7 text-zinc-700 dark:text-zinc-300">{a}</p>
    </details>
  );
}
