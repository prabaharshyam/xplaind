import { proOpen } from "@/lib/billing/config";
import { accountsEnabled } from "@/lib/supabase/config";
import { siteGraph } from "@/lib/content/structured";
import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";
import { Icon } from "@/components/art/icons";
import { RoleGrid } from "@/components/home/role-grid";
import { FieldChooser } from "@/components/home/field-chooser";
import { Testimonials } from "@/components/home/testimonials";
import { MiniInterview, MiniLesson, MiniResume, MiniRoadmap } from "@/components/home/showcase";
import { FeatureDeck, type DeckCard } from "@/components/home/feature-deck";
import { StoryScroll } from "@/components/home/story-scroll";
import { ReportCycle } from "@/components/home/report-cycle";
import { Roll } from "@/components/motion/roll";
import { LanguagesSection } from "@/components/home/languages";
import { JargonChips } from "@/components/home/jargon-chips";
import { HallucinateCard } from "@/components/home/hallucinate-card";
import { InsideToday, WhyNow } from "@/components/home/proof";
import { Words } from "@/components/motion/words";
import { RoadScene } from "@/components/three/road-scene";
import { JsonLd } from "@/components/json-ld";
import { getContent, getPaths, getProjects, getStops, getTestimonials, getSwitches } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { getJobs } from "@/lib/content/jobs";
import { pathView } from "@/lib/content/paths";
import { CODING_LABEL } from "@/lib/paths";
import { goButtonLg, secondaryButtonLg } from "@/components/ui";

export const metadata: Metadata = {
  // SE-8: the brand first, then what people search for ("learn AI free", "AI course", "AI engineer roadmap").
  title: { absolute: "Learn AI Online: Your AI Career Path From Any Job | Xplaind" },
  description:
    "Learn AI online, step by step, in simple English. From any job or straight from college: see the AI roles that fit you, what to learn and how long it takes, then practise the interview with an AI interviewer.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Learn AI online and move into an AI career, from any job",
    description:
      "From the job you have today, or from college: the AI roles that fit you, what to learn and how long it takes, lessons in simple English and AI mock interviews. Built in India.",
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
    a: "Start from where you are. On Xplaind you choose your current job or say you are a student, and you see the AI roles that fit you and a roadmap in the right order: a short lesson in simple English for each topic, the best course or video for it, a quick check, projects and interview practice. You can learn AI online at your own pace, on your phone, in English, Tamil or Hindi.",
  },
  {
    q: "Can I learn this while working full time?",
    a: "Yes, that is who Xplaind is built for. Lessons take about 20 minutes, the weekly plan fits lessons around the hours you have, and your path shows an estimate of how long a role takes at, say, 5 hours a week. Everything works on a phone.",
  },
  {
    q: "Will my years in IT count when I move into AI?",
    a: "They help, especially for roles close to your work: infrastructure fits MLOps, testing fits AI evaluation, support fits AI automation and client-facing roles, and developers fit GenAI engineering. Show it with projects that use your experience; that is stronger proof than a certificate.",
  },
  {
    q: "What is Xplaind?",
    a: "Xplaind (xplaind.in) is an AI learning platform built in India, for learners everywhere. It gives you a step-by-step roadmap for the AI job you want, from AI engineer and generative AI engineer to AI product manager, a short lesson in simple English for every topic on it, the best course or video for each topic, guided projects for your portfolio and AI interview questions with answers. It is not related to xplaind.com, a different website about accounting and finance.",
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
  // Under "What early learners say" these are h3s; without testimonials they head the section themselves.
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

  // The four things Xplaind does, told once: a deck on phones, a scroll story on wider screens.
  const features: DeckCard[] = [
    {
      id: "roadmaps",
      tab: "Roadmaps",
      eyebrow: "Roadmaps",
      title: "See the whole journey on one map",
      text: "Every topic your AI role needs, in order, from your first lesson to interview day. Tap any topic to see what it is.",
      cta: { href: "/paths", label: "Choose your role" },
      more: { href: "/roadmap/genai-engineer", label: "See a roadmap" },
      tone: "violet",
      visual: (
        <div className="mx-auto max-w-[300px] text-zinc-600 dark:text-zinc-400">
          <MiniRoadmap />
        </div>
      ),
    },
    {
      id: "lessons",
      tab: "Lessons",
      eyebrow: "Lessons and courses",
      title: "Understand any topic in 20 minutes",
      text: "An explainer in simple English, an example from Indian work life, a quick check, and the one course or video worth your time.",
      cta: { href: "/stop/what-is-ai", label: "Read the first lesson" },
      more: { href: "/library?view=topics", label: "Browse topics" },
      tone: "sky",
      visual: (
        <div className="mx-auto max-w-[320px]">
          <MiniLesson />
        </div>
      ),
    },
    {
      id: "interviews",
      tab: "Interviews",
      eyebrow: "AI mock interview",
      title: "Then prove it, out loud",
      text: "An AI interviewer asks the questions your role gets asked, follows up on what you actually say and scores you like a hiring panel. Your report gives a hiring verdict, a score for each skill and a 4-week plan for your gaps.",
      cta: { href: "/interview/simulator", label: "Try 2 questions with your account" },
      more: { href: "/interview", label: "Question bank" },
      tone: "rose",
      visual: (
        <div className="mx-auto max-w-[320px]">
          <MiniInterview />
        </div>
      ),
    },
    {
      id: "hired",
      tab: "Resume",
      eyebrow: "Resume review",
      title: "Get past the first filter",
      text: "Upload your resume and the job post. Get a match score, the keywords the job asks for and line-by-line fixes, most important first.",
      cta: { href: "/ai/resume", label: "Check my resume" },
      more: { href: "/jobs", label: "Jobs and salaries" },
      tone: "teal",
      visual: <MiniResume />,
    },
  ];

  return (
    <main className="relative isolate">
      <RoadScene />
      <JsonLd data={siteGraph()} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />

      {/* Hero: the promise first (one place, the right order), then the market as proof. Works before any animation runs. */}
      <section data-hero className="home-hero relative flex items-start md:min-h-[calc(100svh-3.5rem)] md:items-center" aria-labelledby="hero-heading">
        <div className="mx-auto w-full max-w-page px-4 pt-8 pb-6 md:px-6 md:py-14">
          {/* HM-7 (2026-11-27, owner: "fix/do the 4-12", item 4): the hero is the promise and the two ways in; the
              market figures moved to the proof section, and "How Xplaind works" and the guides left the page. */}
          {/* VI-17 (2026-11-18, site review: the home page never mentioned the AI interviewer): the feature
              people pay for, on the first screen of every device. */}
          {/* HM-6 (2026-11-19, owner: the pill looked like a typical AI badge and "Try" sat alone on one line): a plain
              editorial note in the page's own mono-and-hairline style, with the call to action on its own line. */}
          {/* SW-2 (2026-12-01, owner: "position for working professionals"): the note leads to the path from their field. */}
          <Link data-hero-fade href="/switch" prefetch={false} className="group block max-w-md rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700">
            {/* HD-1: the monospace "New" label and its hairline are gone; the sentence carries the note. */}
            <span className="block text-base leading-6 font-medium text-zinc-900 dark:text-zinc-100">Your path into AI, from any job.</span>
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
              Find mine
              <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </Link>
          <h1 id="hero-heading" className="mt-6 max-w-5xl text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] text-zinc-950 sm:text-6xl lg:text-7xl xl:text-[5.5rem] dark:text-white">
            {/* SW-3 (2026-12-02, owner): from any job, students second. "Learn AI online" is in the title and
                metadata for search, not the headline (owner). */}
            <Words text="Move into AI from any job." />{" "}
            <span data-hero-fade className="block pb-1 text-brand-700 dark:text-brand-300">
              We show you <span className="xp-mark">the way</span>.
            </span>
          </h1>
          <p data-hero-fade className="mt-7 max-w-2xl text-lg leading-8 text-zinc-900 md:text-[1.375rem] md:leading-9 dark:text-zinc-100">
            IT, operations, support, sales or still in college: see the AI roles that fit you, what you already know and what to learn next, even if you have never
            written code.
          </p>
          <div data-hero-fade className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/switch" prefetch={false} className={goButtonLg}>
              <Roll text="Find my path into AI" />
            </Link>
            <Link href="/interview/simulator" prefetch={false} className={secondaryButtonLg}>
              <Roll text="Try a 2-question interview" />
            </Link>
          </div>
          {/* FUN-2: a handwritten aside under the buttons, from 768 px only (the phone home page has a length cap). */}
          <p aria-hidden="true" className="mt-3 hidden -rotate-1 font-[family-name:var(--font-hand)] text-2xl text-brand-800 md:block dark:text-brand-300">
            ↑ no code needed, honestly.
          </p>
          {/* HM-8 (2026-11-29, owner screenshot; three ticks since PS-1): on a phone the four ticks wrapped into uneven rows ("AI mock interviewer" hung off the end of a row). One neat column on phones, a wrapping row from 640 px. */}
          <ul data-hero-fade className="mt-6 grid grid-cols-1 gap-y-2.5 text-sm font-medium text-zinc-800 sm:flex sm:flex-wrap sm:gap-x-6 sm:gap-y-2 md:text-base dark:text-zinc-200" aria-label="Why it is easy to start">
            {["For working professionals and students", "Starts from zero coding", "Lessons in Tamil and Hindi"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Icon name="tick" size={16} className="text-brand-700 dark:text-brand-300" /> {t}
              </li>
            ))}
          </ul>
          <JargonChips />
        </div>
      </section>

      {/* FUN-3 (2026-12-06): a pretend model that fibs, then the check. From 768 px: the phone home page has a length cap (HM-7). */}
      <section aria-labelledby="fib-heading" className="hidden py-12 md:block md:py-16">
        <div className="mx-auto grid max-w-page items-center gap-10 px-4 md:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] md:px-6">
          <div>
            <h2 id="fib-heading" className="max-w-xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
              AI sounds sure. That is the trap.
            </h2>
            <p className="mt-4 max-w-lg text-lg leading-8 text-zinc-800 dark:text-zinc-200">
              Pick a sentence and watch a tiny model finish it with total confidence. Then check it. Spotting this is the first skill every AI job asks for.
            </p>
          </div>
          <HallucinateCard />
        </div>
      </section>

      {/* SW-2 (2026-12-01): start from the work you do today. SW-4 (2026-12-03): one chooser, roles and first month side by side. */}
      <section aria-labelledby="fields-heading" className="pt-4 pb-6 md:py-20">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <h2 id="fields-heading" className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
            Start from where you are today
          </h2>
          <p className="mt-2 max-w-2xl text-base leading-7 text-zinc-800 md:mt-3 md:text-lg md:leading-8 dark:text-zinc-200">Pick the work you do now, or student. See the AI roles that fit you and your first month.</p>
          <FieldChooser
            fields={getSwitches().map((w) => ({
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
        </div>
      </section>

      {/* AC-6: "Continue where you left off" lives on My progress (/dashboard), not here (HM-5, 2026-11-19). */}

      {/* Milestone 1: choose a role. */}
      <section id="roles" aria-labelledby="roles-heading" className="scroll-mt-20 py-10 md:py-28">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <Gate n={1} label="Start here" />
          <div className="mt-4 flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
            <h2 id="roles-heading" data-words className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
              <Words text="Choose your AI role" />
            </h2>
            <Link href="/paths" className="shrink-0 text-sm font-medium whitespace-nowrap text-brand-800 hover:underline dark:text-brand-300">
              Compare all roles →
            </Link>
          </div>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-zinc-800 dark:text-zinc-200">
            One roadmap per job. Not sure?{" "}
            {/* On a phone the link starts its own line, so it never breaks mid-phrase. */}
            <span className="block sm:inline">
              <Link href="/start" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                Take the 2-minute level check
              </Link>
              .
            </span>
          </p>
          <div className="mt-8" data-rise-group>
            <RoleGrid
              roles={paths.map((p) => ({
                id: p.id,
                name: p.name,
                tagline: p.tagline,
                theme: p.theme ?? "llm",
                coding: CODING_LABEL[p.coding],
                months: p.months,
                lessons: p.counts.lessons,
                stages: p.stages.map((s) => s.title),
              }))}
            />
          </div>
        </div>
      </section>

      {/* Milestone 2, UX-4 (owner request 2026-11-11): every feature in one deck of cards with tabs, instead of three long sections. */}
      <section aria-labelledby="do-heading" className="pt-6 pb-12 md:pt-10 md:pb-28">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <Gate n={2} label="Learn it in order. Prove it in the interview." />
          <div className="mt-4 grid gap-4 md:grid-cols-[1.3fr_1fr] md:items-end">
            <h2 id="do-heading" data-words className="max-w-3xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
              <Words text="Learn the topics, then prove you are ready" />
            </h2>
            <p className="max-w-md text-lg leading-8 text-zinc-800 md:justify-self-end dark:text-zinc-200">
              A map for your role and a 20-minute lesson for every topic. Then a mock interview that scores you, and a resume matched to the job.
            </p>
          </div>
          {/* MO-9: phones keep the swipeable deck; wider screens tell the same four steps as a scroll story. */}
          <div className="mt-10 md:hidden">
            <FeatureDeck cards={features} />
          </div>
          <div className="mt-16 hidden md:block">
            <StoryScroll cards={features} screens={{ interviews: <ReportCycle /> }} urls={{ roadmaps: "/roadmap/genai-engineer", lessons: "/stop/what-is-ai", interviews: "/interview/reports", hired: "/ai/resume" }} />
          </div>
        </div>
      </section>

      {/* LT-2: lessons in the learner's own language, shown with real samples. */}
      <LanguagesSection />

      {/* HM-7: the proof: learners in their own words (SO-1), what is inside, counted, and the market behind the promise,
          each figure sourced and dated (JB-4). HD-1 (2026-12-05): the page's one deep band, dark in both themes
          (data-theme="dark" on the section turns on its dark styles). HD-2 (2026-12-05, owner: the reviews and the counts
          on one green looked like one block): the reviews keep the dark band; the counts and the market sit on the light page. */}
      {testimonials.length > 0 && (
        <section aria-labelledby="voices-heading" data-theme="dark" className="bg-brand-950 py-14 text-white md:py-32">
          <div className="mx-auto max-w-page px-4 md:px-6">
            <h2 id="voices-heading" data-words className="max-w-3xl text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
              <Words text="What early learners say" />
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-8 text-brand-100">Freshers, founders and working professionals who tried Xplaind first.</p>
            <Testimonials items={testimonials} />
          </div>
        </section>
      )}
      <section aria-labelledby="trust-heading" className="py-14 md:py-32">
        <div className="mx-auto grid max-w-page gap-10 px-4 md:gap-16 md:px-6">
          <InsideToday stats={stats} heading="h2" />
          <WhyNow stats={market.stats} checked={checked} heading="h2" />
        </div>
      </section>

      {/* MO-9 (Scale): the promise, filling in word by word as it scrolls past. Wide screens only: phones keep their length budget. */}
      <section aria-label="Our promise" className="hidden pt-24 pb-4 md:block">
        <p data-fill className="xp-fill mx-auto max-w-5xl px-6 text-5xl leading-[1.12] font-semibold tracking-tight text-zinc-950 lg:text-6xl dark:text-white">
          {"No ads. No paid rankings. One clear path from the job you have to the AI job you want, in simple English, until you walk into the interview ready.".split(" ").map((w, i, all) => (
            <Fragment key={i}>
              <span data-fill-word>{w}</span>
              {i < all.length - 1 ? " " : null}
            </Fragment>
          ))}
        </p>
      </section>

      {/* Milestone 4: the finish line. A small first step, and nothing to lose by taking it. */}
      <section aria-labelledby="final-heading" className="py-12 text-left md:py-36 md:text-center">
        <div className="mx-auto max-w-4xl px-4">
          {/* Left-aligned on phones like the other milestones; centred as a closing call on larger screens. */}
          <div className="flex justify-start md:justify-center">
            <Gate n={3} label="Your AI career" />
          </div>
          <h2 id="final-heading" data-words className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
            <Words text="Start with one 20-minute lesson. Finish with an interview you are ready for." />
          </h2>
          <p className="mt-5 max-w-xl text-lg leading-8 text-zinc-800 md:mx-auto dark:text-zinc-200">
            Pick a role and open the first topic, with nothing to install.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row md:justify-center">
            <Link href="/paths" className={goButtonLg}>
              <Roll text="Start my roadmap" />
            </Link>
            <Link href="/start" className={secondaryButtonLg}>
              <Roll text="Find my level first" />
            </Link>
          </div>
          {/* PS-1: the paid step, said plainly before the FAQ. PAY-19: no price pitch here; /pricing has the numbers. */}
          <p className="mt-10 max-w-xl text-base leading-7 text-zinc-700 md:mx-auto dark:text-zinc-300">
            Mock interviews and resume reviews are in an optional pass. One payment, no auto-renewal.{" "}
            <Link href="/pricing" className="font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
              See passes
            </Link>
          </p>
        </div>
      </section>

      {/* FAQ: the doubts that stop people starting, answered honestly. */}
      <section aria-labelledby="faq-heading" className="pt-8 pb-16 md:pb-20">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <h2 id="faq-heading" data-words className="text-3xl font-semibold tracking-[-0.03em] md:text-5xl">
            <Words text="Questions you might have" />
          </h2>
          <div className="mt-8 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-5 py-2 md:py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span aria-hidden="true" className="text-xl text-zinc-500 transition-transform duration-200 group-open:rotate-45 dark:text-zinc-400">
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-7 text-zinc-700 dark:text-zinc-300">{f.a}</p>
              </details>
            ))}
          </div>
          {/* HM-7: the guides left the page; one link keeps the blog a tap away from home. */}
          <p className="mt-6 leading-7 text-zinc-700 dark:text-zinc-300">
            More in the guides: AI courses with a certificate, how to become an AI engineer in India, and more.{" "}
            <Link href="/blog" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              Read the guides
            </Link>
          </p>
        </div>
      </section>

      {/* JB-4: where the market figures in the hero come from. */}
      <section id="market-sources" aria-labelledby="sources-heading" className="scroll-mt-20 pb-12 md:pb-32">
        <div className="mx-auto max-w-3xl px-4 text-sm text-zinc-700 md:px-6 dark:text-zinc-300">
          <h2 id="sources-heading" className="font-semibold">
            Sources for the market figures
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {market.stats.map((m) => (
              <li key={m.url}>
                {m.value} {m.label}:{" "}
                <a href={m.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  {m.source}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2">Checked on {checkedMonth}. Forecasts are the publishers&apos; estimates, not promises of jobs.</p>
        </div>
      </section>
    </main>
  );
}

/** A milestone marker: the gate the reader has just reached on the road. */
function Gate({ n, label }: { n: number; label: string }) {
  return (
    <p data-gate>
      <Marker n={n} label={`Milestone ${n}`} text={label} />
    </p>
  );
}

/**
 * The signature detail: a distance marker on the road, a mono number and a short rule. Used only
 * for the steps and milestones, so the page reads as one road from the first step to the last.
 */
function Marker({ n, label, text }: { n: number; label: string; text?: string }) {
  return (
    // HD-3 (2026-12-05): the milestone in words, in the brand colour; the monospace "01" and its hairline read as template.
    <span className="flex items-center gap-2 text-base font-semibold text-brand-700 dark:text-brand-300">
      <span className="sr-only">{label}{text ? ": " : ""}</span>
      <span aria-hidden="true" className="size-2 rounded-full bg-current" data-n={n} />
      {text && <span>{text}</span>}
    </span>
  );
}
