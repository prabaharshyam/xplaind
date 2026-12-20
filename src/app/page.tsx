import { proOpen } from "@/lib/billing/config";
import { accountsEnabled } from "@/lib/supabase/config";
import { siteGraph } from "@/lib/content/structured";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { RoleGrid } from "@/components/home/role-grid";
import { FieldChooser } from "@/components/home/field-chooser";
import { Testimonials } from "@/components/home/testimonials";
import { MiniResume } from "@/components/home/showcase";
import { Shot } from "@/components/home/shot";
import { FeatureDeck, type DeckCard } from "@/components/home/feature-deck";
import { StoryScroll } from "@/components/home/story-scroll";
import { Roll } from "@/components/motion/roll";
import { ExplainedSection } from "@/components/home/explained";
import { HeroLanguages } from "@/components/home/hero-languages";
import { heroSamples } from "@/lib/home/hero-samples";
import { InsideToday, WhyNow } from "@/components/home/proof";
import { RoadScene } from "@/components/three/road-scene";
import { JsonLd } from "@/components/json-ld";
import { getContent, getPaths, getProjects, getStop, getStops, getTestimonials, getSwitches, getTranslation } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { getJobs } from "@/lib/content/jobs";
import { pathView } from "@/lib/content/paths";
import { CODING_LABEL, liveStages, liveTopicCount } from "@/lib/paths";
import { goButtonLg, secondaryButtonLg } from "@/components/ui";

/** AQ-6: the hero shows this lesson's quick answer in each language: the first lesson a new learner opens. */
const SAMPLE_LESSON = "what-is-ai";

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
  // AQ-2 (owner, 2026-12-18): real screenshots of the product in place of the drawn mock-ups (public/product/,
  // `npm run shots`). The resume card keeps its drawn, labelled example until a real resume shot exists.
  // Phones show the shots in a box of one height, the top of each in view; wide screens get the story panel's own screens below.
  const phoneShot = (children: ReactNode) => <div className="flex max-h-[18rem] justify-center gap-3 overflow-hidden rounded-b-3xl">{children}</div>;
  const features: DeckCard[] = [
    {
      id: "roadmaps",
      tab: "Roadmaps",
      eyebrow: "Roadmaps",
      title: "See the whole journey on one map",
      text: "Every topic your AI role needs, in order, to interview day.",
      cta: { href: "/paths", label: "Choose your role" },
      more: { href: "/roadmap/genai-engineer", label: "See a roadmap" },
      tone: "violet",
      bare: true,
      visual: phoneShot(<Shot name="roadmap" device="desktop" className="w-full" sizes="(min-width: 768px) 50vw, 100vw" />),
    },
    {
      id: "lessons",
      tab: "Lessons",
      eyebrow: "Lessons and courses",
      title: "Understand any topic in one short lesson",
      text: "Explained simply, with how to answer it in an interview, an exercise to try and an AI tutor to ask.",
      cta: { href: "/stop/what-is-ai", label: "Read the first lesson" },
      more: { href: "/library/topics", label: "Browse topics" },
      tone: "sky",
      bare: true,
      visual: phoneShot(<Shot name="lesson-phone" device="phone" />),
    },
    {
      id: "interviews",
      tab: "Interviews",
      eyebrow: "Mock interview with Zarina",
      title: "Then rehearse the real thing, out loud",
      text: "Zarina asks, follows up and scores you like a real interview, then gives you a detailed report.",
      points: ["Hiring verdict", "Score per skill", "4-week plan"],
      cta: { href: "/interview/simulator", label: "Try 2 questions with your account" },
      more: { href: "/interview", label: "Question bank" },
      tone: "rose",
      bare: true,
      visual: phoneShot(
        <>
          <Shot name="call" device="phone" width="w-[48%] max-w-[15rem]" sizes="(min-width: 768px) 240px, 48vw" />
          <Shot name="report-phone" device="phone" width="w-[48%] max-w-[15rem]" sizes="(min-width: 768px) 240px, 48vw" />
        </>,
      ),
    },
    {
      id: "hired",
      tab: "Resume",
      eyebrow: "Resume review",
      title: "Get past the first filter",
      text: "Get a match score and line-by-line fixes for the job you want.",
      cta: { href: "/ai/resume", label: "Check my resume" },
      more: { href: "/jobs", label: "Jobs and salaries" },
      tone: "teal",
      visual: <MiniResume />,
    },
  ];
  // The story panel (768 px and up): the same four, each screen in its own frame.
  const screens = {
    roadmaps: <Shot name="roadmap" device="desktop" className="w-full" sizes="(min-width: 1280px) 36rem, 45vw" />,
    lessons: <Shot name="lesson-phone" device="phone" />,
    interviews: (
      <div className="relative w-full">
        <Shot name="report" device="desktop" className="w-[78%]" sizes="(min-width: 1280px) 28rem, 36vw" />
        <Shot name="call" device="phone" width="w-[38%] max-w-[13rem]" className="absolute top-16 right-0" sizes="(min-width: 1280px) 13rem, 17vw" />
      </div>
    ),
    hired: (
      <div className="w-full max-w-[24rem] pt-6">
        <MiniResume />
      </div>
    ),
  };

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
        {/* AQ-2 (owner, 2026-12-18): from 1280 px the hero has two columns, the promise on the left and the product itself on
            the right: a real interview report, with the call on a phone over its lower-left corner. Below 1280 px it stays
            text only. */}
        <div className="mx-auto w-full max-w-page px-4 pt-8 pb-6 md:px-6 md:py-14 xl:grid xl:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] xl:items-center xl:gap-12">
          <div>
          {/* HM-7 (2026-11-27, owner: "fix/do the 4-12", item 4): the hero is the promise and the two ways in; the
              market figures moved to the proof section, and "How Xplaind works" and the guides left the page. */}
          {/* VI-17 (2026-11-18, site review: the home page never mentioned the AI interviewer): the feature
              people pay for, on the first screen of every device. */}
          {/* HM-6 (2026-11-19, owner: the pill looked like a typical AI badge and "Try" sat alone on one line): a plain
              editorial note in the page's own mono-and-hairline style, with the call to action on its own line. */}
          {/* SW-2 (2026-12-01, owner: "position for working professionals"): the note leads to the path from their field. */}
          <Link data-hero-fade href="/switch" className="group block max-w-md rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-700">
            {/* HD-1: the monospace "New" label and its hairline are gone; the sentence carries the note. */}
            <span className="block text-base leading-6 font-medium text-zinc-900 dark:text-zinc-100">Your path into AI, from any job.</span>
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
              Find mine
              <span aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5">
                →
              </span>
            </span>
          </Link>
          <h1 id="hero-heading" className="mt-6 max-w-5xl text-[2.05rem] leading-[1.04] font-semibold tracking-[-0.035em] text-zinc-950 sm:text-5xl lg:text-6xl xl:text-7xl dark:text-white">
            {/* SW-3 (2026-12-02, owner): from any job, students second. "Learn AI online" is in the title and
                metadata for search, not the headline (owner). */}
            {/* HD-2 (2026-12-18, owner): "Move into an AI career" stays on one line; a break before "career" read wrong. */}
            {/* AQ-7: plain text, so the whole headline is there at first paint, with or without JavaScript. */}
            <span className="whitespace-nowrap">Move into an AI career</span> from any job.{" "}
            {/* AQ-6 (2026-12-19, owner, MARKET = india-first): the second line says who it is for. */}
            <span className="block pb-1 text-brand-700 dark:text-brand-300">
              {/* Quick fix (re-audit, 2026-12-20): the highlight's padding is pulled back, so "your" lines up and no gap is left before the full stop. */}
              Explained in <span className="xp-highlight -mx-[0.12em]">your language</span>.
            </span>
          </h1>
          <p data-hero-fade className="mt-5 max-w-2xl text-base leading-7 text-zinc-900 sm:mt-7 sm:text-lg sm:leading-8 md:text-xl md:leading-9 dark:text-zinc-100">
            {/* AQ-6: the mock interview is in English only (owner, 2026-12-19), so the line says so. */}
            Roadmaps and short lessons in English, Tamil, Hindi, Tanglish and Hinglish, and an AI mock interview in English, as at work.
          </p>
          <div data-hero-fade className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row">
            <Link href="/switch" className={goButtonLg}>
              <Roll text="Find my path into AI" />
            </Link>
            <Link href="/interview/simulator" className={secondaryButtonLg}>
              <Roll text="Try a 2-question interview" />
            </Link>
          </div>
          {/* FUN-2: a handwritten aside under the buttons, from 768 px only (the phone home page has a length cap). */}
          <p aria-hidden="true" className="mt-3 hidden -rotate-1 font-[family-name:var(--font-hand)] text-2xl text-brand-800 md:block dark:text-brand-300">
            ↑ no code needed, honestly.
          </p>
          {/* AQ-6: the ticks and the jargon chips gave way to the lessons themselves, in each language. */}
          <HeroLanguages samples={heroSamples(SAMPLE_LESSON, getStop(SAMPLE_LESSON)?.answer ?? "", (lang) => getTranslation(SAMPLE_LESSON, lang)?.answer)} />
          </div>
          <div data-hero-shot className="relative hidden w-full max-w-[34rem] justify-self-end xl:block">
            {/* Not priority: the column is hidden below 1280 px, and a preloaded picture would still be downloaded on
                every phone. Lazy pictures in a hidden column are never fetched; here it is in view, so it loads at once. */}
            <Shot name="report" device="desktop" sizes="34rem" />
            <Shot name="call" device="phone" width="w-[10rem]" className="absolute -bottom-16 -left-10" sizes="10rem" />
          </div>
        </div>
      </section>

      {/* SW-2 (2026-12-01): start from the work you do today. SW-4 (2026-12-03): one chooser, roles and first month side by side. */}
      <section aria-labelledby="fields-heading" className="pt-4 pb-6 md:py-10">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <h2 id="fields-heading" className="max-w-3xl text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            Start from where you are today
          </h2>
          <p className="mt-2 max-w-3xl text-base leading-7 text-zinc-800 md:mt-2 md:text-lg md:leading-7 dark:text-zinc-200">Pick the work you do now, or student. See the AI roles that fit you and your first month.</p>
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

      {/* AQ-6: how lessons explain things, straight after "Start from where you are today". The languages are pitched
          once, in the hero (owner, 2026-12-19). */}
      <ExplainedSection />

      {/* AC-6: "Continue where you left off" lives on My progress (/dashboard), not here (HM-5, 2026-11-19). */}

      {/* Milestone 1: choose a role. */}
      <section id="roles" aria-labelledby="roles-heading" className="scroll-mt-20 py-10 md:py-28">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <Gate n={1} label="Start here" />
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
          <div className="mt-8" data-rise-group>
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
        </div>
      </section>

      {/* Milestone 2, UX-4 (owner request 2026-11-11): every feature in one deck of cards with tabs, instead of three long sections. */}
      <section aria-labelledby="do-heading" className="pt-6 pb-10 md:pt-10 md:pb-28">
        <div className="mx-auto max-w-page px-4 md:px-6">
          <Gate n={2} label="Learn it in order. Walk in ready." />
          <h2 id="do-heading" className="mt-4 max-w-3xl text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
            Learn each topic, then walk into the interview ready
          </h2>
          {/* MO-9: phones keep the swipeable deck; wider screens tell the same four steps as a scroll story. */}
          <div className="mt-10 md:hidden">
            <FeatureDeck cards={features} />
          </div>
          <div className="mt-16 hidden md:block">
            <StoryScroll cards={features} screens={screens} />
          </div>
        </div>
      </section>

      {/* HM-7: the proof: learners in their own words (SO-1), what is inside, counted, and the market behind the promise,
          each figure sourced and dated (JB-4). HD-1 (2026-12-05): the page's one deep band, dark in both themes
          (data-theme="dark" on the section turns on its dark styles). HD-2 (2026-12-05, owner: the reviews and the counts
          on one green looked like one block): the reviews keep the dark band; the counts and the market sit on the light page. */}
      {testimonials.length > 0 && (
        <section aria-labelledby="voices-heading" data-theme="dark" className="bg-brand-950 py-12 text-white md:py-32">
          <div className="mx-auto max-w-page px-4 md:px-6">
            <h2 id="voices-heading" className="max-w-3xl text-2xl font-semibold tracking-[-0.02em] md:text-4xl">
              What early learners say
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-8 text-brand-100">Freshers, founders and working professionals who tried Xplaind first.</p>
            <Testimonials items={testimonials} />
          </div>
        </section>
      )}
      <section aria-labelledby="trust-heading" className="py-12 md:py-32">
        <div className="mx-auto grid max-w-page gap-10 px-4 md:gap-16 md:px-6">
          <InsideToday stats={stats} heading="h2" />
          <WhyNow stats={market.stats} checked={checked} heading="h2" />
        </div>
      </section>

      {/* MO-9 (Scale): the promise. Wide screens only: phones keep their length budget. AQ-7: solid from the start; the
          scroll fill started at a colour below 3:1, so it is gone. */}
      <section aria-label="Our promise" className="hidden pt-24 pb-4 md:block">
        <p className="mx-auto max-w-5xl px-6 text-5xl leading-[1.12] font-semibold tracking-tight text-zinc-950 lg:text-6xl dark:text-white">
          No ads. No paid rankings. One clear path from your job to the AI job you want.
        </p>
      </section>

      {/* Milestone 4: the finish line. A small first step, and nothing to lose by taking it. */}
      <section aria-labelledby="final-heading" className="py-10 text-left md:py-36 md:text-center">
        <div className="mx-auto max-w-4xl px-4">
          {/* Left-aligned on phones like the other milestones; centred as a closing call on larger screens. */}
          <div className="flex justify-start md:justify-center">
            <Gate n={3} label="Your AI career" />
          </div>
          <h2 id="final-heading" className="mt-5 text-2xl font-semibold tracking-[-0.02em] text-balance md:text-4xl">
            Start with one short lesson. Finish with an interview you are ready for.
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
