import { proOpen } from "@/lib/billing/config";
import { accountsEnabled } from "@/lib/supabase/config";
import { siteGraph } from "@/lib/content/structured";
import type { Metadata } from "next";
import Link from "next/link";
import { RoleGrid } from "@/components/home/role-grid";
import { FieldChooser } from "@/components/home/field-chooser";
import { Testimonials } from "@/components/home/testimonials";
import { Roll } from "@/components/motion/roll";
import { ExplainedSection } from "@/components/home/explained";
import { InsideToday, WhyNow } from "@/components/home/proof";
import { CareerLine } from "@/components/home/career-line";
import { LineSection, Stop } from "@/components/home/line";
import { ZarinaBand } from "@/components/home/zarina-band";
import { JsonLd } from "@/components/json-ld";
import { getContent, getPaths, getProjects, getStops, getTestimonials, getSwitches } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { getJobs } from "@/lib/content/jobs";
import { pathView } from "@/lib/content/paths";
import { CODING_LABEL, ROLES_YEAR, liveStages, liveTopicCount } from "@/lib/paths";
import { goButtonLg, secondaryButtonLg } from "@/components/ui";

/** The first lesson a new learner opens: the hero's "Short lessons" station links to it. */
const FIRST_LESSON = "what-is-ai";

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


const FAQ = [
  // SW-2 (2026-12-01): the questions working professionals ask first.
  {
    q: "I work in IT but don't know Python or programming. Can I still move into AI?",
    a: "Yes. Several AI roles need little or no coding, such as AI Automation Specialist, AI Product Manager and AI Governance Specialist, and the coding roles start Python from zero, step by step. Choose the work you do today on Xplaind, for example infrastructure, testing, support or development, and you see the AI roles that fit you, the skills you already have and what to learn next.",
  },
  {
    q: "How do I learn AI online, step by step?",
    a: "Start from where you are. On Xplaind you choose your current job or say you are a student, and you see the AI roles that fit you and a roadmap in the right order: a short lesson in simple English for each topic, the best course or video for it, a quick check, projects and interview practice. You can learn AI online at your own pace, on your phone, with lessons in English, Tamil, Hindi, Tanglish or Hinglish.",
  },
  {
    q: "Can I learn this while working full time?",
    a: "Yes, that is who Xplaind is built for. Lessons are short and each one shows its real time, the weekly plan fits lessons around the hours you have, and your path shows an estimate of how long a role takes at, say, 5 hours a week. Everything works on a phone.",
  },
  {
    q: "Will my years in IT count when I move into AI?",
    a: "They help, especially for roles close to your work: infrastructure fits MLOps, testing fits AI evaluation, support fits AI automation and client-facing roles, and developers fit GenAI engineering. Show it with projects that use your experience; that is stronger proof than a certificate.",
  },
  {
    q: "What is Xplaind?",
    a: "Xplaind is an AI learning platform for learners everywhere. It gives you a step-by-step roadmap for the AI job you want, from AI engineer and generative AI engineer to AI product manager, a short lesson in simple English for every topic on it, the best course or video for each topic, guided projects for your portfolio and AI interview questions with answers. It is not related to xplaind.com, a different website about accounting and finance.",
  },
  {
    q: "What will I be able to do at the end?",
    a: `Each roadmap ends with what the job asks for: you can build and explain the projects a hiring manager looks for, answer the interview questions for your role out loud, and show a resume that passes the filters. Along the way, every topic has a short lesson, a quick check and the course or video that teaches it best, so you always know your next step.${
      proOpen() ? " The AI tools (tutor, interview feedback, resume review and the rest) are part of an optional Pro pass; a free account lets you try each one once or twice." : ""
    } Some outside courses we recommend charge for a certificate or the course itself; we always show the price and the date we checked it.`,
  },
  {
    q: "How is this different from YouTube and online courses?",
    a: "YouTube and course sites are great at teaching single topics, but they leave you to decide what to learn, in what order, and when you are ready for a job. Xplaind does that part. Each roadmap puts every topic a role needs in order, explains each one in a short lesson in simple English, points you to the one course or video that teaches it best, checks that you understood it, gives you a project to build at each stage and ends with interview practice. You still learn from the best courses out there; we tell you which one to take next.",
  },
  {
    q: "Can I learn in Tamil or Hindi?",
    a: "Yes. Every lesson is also written in everyday spoken Tamil and Hindi, the way you would explain it to a friend, and in Tanglish and Hinglish, which are the same Tamil and Hindi written in English letters. Technical terms, code and numbers stay in English, as they do at work. Open any lesson and use the Read in switch at the top. Videos, courses and the quick check are still in English.",
  },
  {
    q: "Which AI role should I choose?",
    a: "Start from what you do today and what you enjoy. If you can code, or want to, AI Engineer is the broadest start. Generative AI & LLM Engineer, Agentic AI Engineer, Machine Learning Engineer and MLOps Engineer go deeper into one area, and Forward Deployed Engineer adds working directly with clients. If you would rather not code, AI Product Manager, AI Automation Specialist and AI Governance & Compliance Specialist fit people from business, operations, law or policy. Still unsure? The 10-minute level test suggests a role and where to begin.",
  },
  {
    q: "Will this get me a job?",
    a: "No website can promise you a job, and we won't. What Xplaind gives you is what hiring managers look for: the skills each role needs in the right order, projects you can show, practice answering real interview questions out loud, a resume review, and an honest view of salaries and live openings. The learning and the applying are yours; we make sure you spend your time on the right things.",
  },
  {
    q: "Do I need an account?",
    a: accountsEnabled()
      ? "For the full lessons, yes, a free one. Anyone can read the quick answer and the first part of every lesson, preview every roadmap, take the level test and read the guides on the blog. A free account opens the full lessons, every video lesson and course, the project guides, the full roadmaps, progress synced across your phone and laptop, the mock interview, the PDF roadmaps and the library of research papers and books. The AI tools are part of Pro; a free account lets you try each one a few times. Accounts are for learners aged 18 and over."
      : "Not to start. You can read every lesson, follow any roadmap and practice with the cards and interview questions without signing up, and your progress is saved in your browser. An account keeps your progress in sync across your phone and laptop, and unlocks the mock interview, the PDF roadmaps and the library of research papers and books. Accounts are for learners aged 18 and over.",
  },
];

export default function Home() {
  const testimonials = getTestimonials();
  const paths = getPaths().map(pathView);
  const stops = getStops();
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

      {/* HD-5 (owner, 2026-12-20: "Build the career line"): the hero is the promise and the route map. Every job someone
          has today is a line; the lines meet in one trunk through a roadmap, short lessons and Zarina's mock interview,
          to the brass station "Your AI job". It replaced the 3D road and the product pictures (AQ-2), so the first
          screen loads no three.js and no picture, and nothing in the hero can paint over the sticky menu bar. */}
      <section data-hero className="home-hero relative" aria-labelledby="hero-heading">
        <div className="mx-auto w-full max-w-page px-4 pt-8 pb-10 md:px-6 md:pt-16 md:pb-8">
          <div className="xl:flex xl:items-end xl:justify-between xl:gap-12">
            <div>
              <p data-hero-fade className="text-base font-medium text-brand-800 dark:text-brand-300">
                Your route into AI
              </p>
              <h1 id="hero-heading" className="mt-4 max-w-5xl text-[2.05rem] leading-[1.04] font-semibold tracking-[-0.035em] text-zinc-950 sm:text-5xl lg:text-6xl dark:text-white">
                {/* HD-2 (2026-12-18, owner): "Move into an AI career" stays on one line. AQ-7: plain text, whole at first paint. */}
                <span className="whitespace-nowrap">Move into an AI career</span> from any job.
              </h1>
            </div>
            <div className="mt-5 max-w-xl sm:mt-7 xl:mt-0 xl:w-[31rem] xl:max-w-none xl:shrink-0">
              <p data-hero-fade className="text-base leading-7 text-zinc-900 sm:text-lg sm:leading-8 dark:text-zinc-100">
                Pick where you are today. Follow one line: a roadmap for your role, short lessons explained simply, then a mock interview with Zarina that
                scores you.
              </p>
              <div data-hero-fade className="mt-6 flex flex-col gap-3 sm:flex-row sm:whitespace-nowrap">
                <Link href="/switch" className={goButtonLg}>
                  <Roll text="Find my line into AI" />
                </Link>
                <Link href="/interview/simulator" className={secondaryButtonLg}>
                  <Roll text="Talk to Zarina" />
                </Link>
              </div>
            </div>
          </div>
          <div data-hero-fade className="mt-8 md:mt-12">
            <CareerLine
              origins={switches.map((w) => ({ id: w.id, field: w.field }))}
              stations={[
                { href: "/paths", title: "Roadmap", note: `${paths.length} AI roles of ${ROLES_YEAR}` },
                { href: `/stop/${FIRST_LESSON}`, title: "Short lessons", note: `${stops.length} lessons, about 25 min` },
                { href: "/interview/simulator", title: "Mock interview", note: "Zarina asks and scores you", zarina: true },
              ]}
            />
          </div>
        </div>
      </section>

      {/* SW-2 (2026-12-01): start from the work you do today. SW-4 (2026-12-03): one chooser, roles and first month together. */}
      <LineSection labelledBy="fields-heading" rail="start">
        <Stop n={1} label="Where you are" />
        <h2 id="fields-heading" className="mt-4 max-w-3xl text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
          Start from where you are today
        </h2>
        <p className="mt-2 max-w-3xl text-base leading-7 text-zinc-800 md:text-lg md:leading-7 dark:text-zinc-200">Pick the work you do now, or student. See the AI roles that fit you and your first month.</p>
        <FieldChooser
          fields={switches.map((w) => ({
            id: w.id,
            field: w.field,
            titles: w.titles,
            roles: w.roles.flatMap((r) => {
              const p = paths.find((x) => x.id === r.path);
              return p ? [{ id: p.id, name: p.name, coding: CODING_LABEL[p.coding], months: p.months }] : [];
            }),
            weeks: w.first_month.map((m) => m.replace(/^Week \d+:\s*/, "")),
          }))}
        />
      </LineSection>

      {/* AQ-6: how lessons explain things, straight after "Start from where you are today". */}
      <ExplainedSection />

      <LineSection id="roles" labelledBy="roles-heading">
        <Stop n={3} label="AI roles" />
        <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <h2 id="roles-heading" className="max-w-2xl text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            Choose your AI role
          </h2>
          <Link href="/paths" className="shrink-0 text-sm font-medium whitespace-nowrap text-brand-800 hover:underline dark:text-brand-300">
            Compare all roles →
          </Link>
        </div>
        <p className="mt-3 max-w-2xl text-lg leading-8 text-zinc-800 dark:text-zinc-200">
          {`A step-by-step roadmap for each of the ${paths.length} hottest AI roles of 2027. Not sure?`}{" "}
          {/* On a phone the link starts its own line, so it never breaks mid-phrase. */}
          <span className="block sm:inline">
            <Link href="/start" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Take the 2-minute level check
            </Link>
            .
          </span>
        </p>
        <div className="mt-8">
          <RoleGrid
            roles={paths.map((p) => ({
              id: p.id,
              name: p.name,
              tagline: p.tagline,
              theme: p.theme ?? "llm",
              coding: CODING_LABEL[p.coding],
              months: p.months,
              lessons: liveTopicCount(p),
              stages: liveStages(p.stages).map((s) => s.title),
            }))}
          />
        </div>
      </LineSection>

      <ZarinaBand />

      {/* SO-1: learners in their own words. HD-5: on the light page now; Zarina's band is the one dark section. */}
      {testimonials.length > 0 && (
        <LineSection labelledBy="voices-heading">
          <Stop n={5} label="Learners" />
          <h2 id="voices-heading" className="mt-4 max-w-3xl text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            What early learners say
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-zinc-800 dark:text-zinc-200">Freshers, founders and working professionals who tried Xplaind first.</p>
          <Testimonials items={testimonials} />
        </LineSection>
      )}

      {/* HM-7: what is inside, counted, and the market behind the promise, each figure sourced and dated (JB-4). */}
      <LineSection labelledBy="trust-heading">
        <Stop n={testimonials.length > 0 ? 6 : 5} label="Proof" />
        <div className="mt-4 grid gap-10 md:gap-16">
          <InsideToday stats={stats} heading="h2" />
          <WhyNow stats={market.stats} checked={checked} heading="h2" />
        </div>
      </LineSection>

      {/* The finish line: the rail ends at the brass station. A small first step, and nothing to lose by taking it. */}
      <LineSection labelledBy="final-heading" rail="end" className="pb-10 md:pb-24">
        <Stop label="Your AI career" end />
        <div className="mt-5 rounded-3xl bg-white p-5 ring-1 ring-zinc-200 md:p-12 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12 dark:bg-zinc-900 dark:ring-zinc-800">
          <div>
            <h2 id="final-heading" className="max-w-3xl text-2xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
              Start with one short lesson. Finish with an interview you are ready for.
            </h2>
            <p className="mt-4 max-w-xl text-lg leading-8 text-zinc-800 dark:text-zinc-200">Pick a role and open the first topic, with nothing to install.</p>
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
              Mock interviews and resume reviews are in an optional pass. One payment, no auto-renewal.{" "}
              <Link href="/pricing" className="font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
                See passes
              </Link>
            </p>
          </div>
          {/* The hero's trunk once more, ending where the reader is going (decoration, from 1024 px). */}
          <div aria-hidden="true" className="hidden items-center lg:flex">
            {[0, 1, 2].map((i) => (
              <span key={i} className="flex items-center">
                <span className="h-2.5 w-12 bg-brand-700 dark:bg-brand-300" />
                <span className="size-7 rounded-full border-[6px] border-brand-700 bg-white dark:border-brand-300 dark:bg-zinc-900" />
              </span>
            ))}
            <span className="h-2.5 w-12 bg-brand-700 dark:bg-brand-300" />
            <span className="flex flex-col items-center">
              <span className="size-14 rounded-full border-8 border-brass-300 bg-white dark:bg-zinc-900" />
            </span>
          </div>
        </div>
      </LineSection>

      {/* FAQ: the doubts that stop people starting, answered honestly. */}
      <section aria-labelledby="faq-heading" className="pt-8 pb-6 md:pb-10">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <h2 id="faq-heading" className="text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            Questions you might have
          </h2>
          {/* HM-10 (2026-12-15, owner): five questions show; the rest open with "More questions", so the page ends sooner. */}
          <div className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {FAQ.slice(0, 5).map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
          {FAQ.length > 5 && (
            <details className="group/more mt-3 [&[open]>summary]:hidden">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-full border border-zinc-300 px-5 font-medium text-brand-800 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:text-brand-300 dark:hover:bg-zinc-900 [&::-webkit-details-marker]:hidden">
                More questions ({FAQ.length - 5})
              </summary>
              <div className="divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                {FAQ.slice(5).map((f) => (
                  <FaqItem key={f.q} q={f.q} a={f.a} />
                ))}
              </div>
            </details>
          )}
          {/* HM-7: the guides left the page; one link keeps the blog a tap away from home. */}
          <p className="mt-6 leading-7 text-zinc-700 dark:text-zinc-300">
            <Link href="/blog" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Read the guides
            </Link>
          </p>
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

/** One folded question. */
function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group px-5 py-2 md:py-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
        {q}
        <span aria-hidden="true" className="text-xl text-zinc-500 transition-transform duration-200 group-open:rotate-45 dark:text-zinc-400">
          +
        </span>
      </summary>
      <p className="mt-3 leading-7 text-zinc-700 dark:text-zinc-300">{a}</p>
    </details>
  );
}
