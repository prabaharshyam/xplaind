"use client";
// VI-12 (2026-11-17, owner request: "this entire UI looks so boring", and the AI interviewer must be the
// thing people want to buy): the pieces of the mock interview page. The page is one dark teal room; the
// lit things in it are real fragments of the AI interviewer (a follow-up quoting the learner, the live
// caption, the report), built in HTML from the product's own words, never a screenshot or a fake chart.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ZarinaOrb, type ZarinaState } from "@/components/interview/zarina";

/** The room's tokens: ground, ink, softer ink, panels, the one accent (the action) and brass (scores). */
export const room = {
  // VI-22 (2026-11-27, owner: "move to the light design"): the room follows the rest of the site, a light page with white
  // cards and the teal buttons, instead of its own dark teal (VI-12).
  ground: "bg-[var(--background)] text-zinc-900 dark:text-zinc-100",
  soft: "text-zinc-600 dark:text-zinc-400",
  panel: "bg-white dark:bg-zinc-900",
  panel2: "bg-zinc-100 dark:bg-zinc-800",
  action:
    "inline-flex min-h-12 items-center justify-center rounded-full bg-brand-700 px-6 font-semibold text-white transition-[transform,background-color] duration-150 hover:bg-brand-800 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-60 dark:bg-brand-300 dark:text-brand-950 dark:hover:bg-brand-200",
  quiet:
    "xp-glass-btn inline-flex min-h-12 items-center justify-center rounded-full px-6 font-medium text-zinc-900 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-zinc-100",
  link: "font-medium text-brand-800 underline decoration-brand-300 decoration-2 underline-offset-4 hover:decoration-brand-700 dark:text-brand-300",
  field:
    "min-h-12 w-full min-w-0 rounded-2xl border border-zinc-300 bg-white px-4 py-2 text-zinc-900 placeholder:text-zinc-500 focus:border-brand-600 focus:outline-2 focus:outline-brand-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100",
};

/**
 * Parts of a section rise into place once, as it enters the screen, staggered by their order. The
 * content is visible without script and with reduced motion (the CSS only hides it once JS has marked
 * the page, and the media query drops the travel).
 */
export function Reveal({ children, className = "", as: Tag = "div", delay = 0 }: { children: ReactNode; className?: string; as?: "div" | "section" | "li" | "p"; delay?: number }) {
  const ref = useRef<HTMLElement | null>(null);
  // "idle" until the page runs: visible, so nothing is hidden if the script never comes.
  const [state, setState] = useState<"idle" | "wait" | "in">("idle");
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // Already on screen: leave it be. Below the fold: hide it, then let it rise in when reached.
    if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
    setState("wait");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setState("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Tag
      ref={ref as never}
      data-reveal={state}
      style={{ transitionDelay: `${delay}ms` }}
      className={`xp-reveal ${className}`}
    >
      {children}
    </Tag>
  );
}

/** The interviewer's voice, as level bars; still when reduced motion is asked for. */
export function Bars({ live = true }: { live?: boolean }) {
  return (
    <span className="flex h-5 items-center gap-[3px]" aria-hidden="true">
      {[0.45, 0.8, 1, 0.7, 0.5, 0.85, 0.4].map((h, i) => (
        <span
          key={i}
          className={`w-[3px] origin-center rounded-full bg-brand-300 ${live ? "motion-safe:animate-[xp-voice_0.9s_ease-in-out_infinite]" : ""}`}
          style={{ height: `${Math.round(h * 20)}px`, animationDelay: `${i * 0.11}s` }}
        />
      ))}
    </span>
  );
}

// AQ-1: Zarina's orb in place of the old letter avatar.
const Z = ({ small = false, state = "idle" }: { small?: boolean; state?: ZarinaState }) => (
  <span className={`${small ? "size-8" : "size-10"} grid shrink-0 place-items-center`}>
    <ZarinaOrb size="sm" state={state} />
  </span>
);

/** A real exchange, where the follow-up is built from the learner's own words; `compact` for the setup's side column. */
export function Exchange({ compact = false }: { compact?: boolean }) {
  return (
    <figure data-ui className={`w-full rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] dark:bg-zinc-900 dark:ring-white/10 ${compact ? "p-5" : "max-w-[34rem] p-5 md:p-7"}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-3">
          <Z small={compact} />
          <span className="min-w-0">
            <span className={`block font-semibold ${compact ? "text-sm" : ""}`}>Zarina</span>
            <span className={`block text-zinc-600 dark:text-zinc-400 ${compact ? "text-xs" : "text-sm"}`}>GenAI Engineer · question 2 of 5</span>
          </span>
        </span>
        <span className={`tabular-nums text-zinc-600 dark:text-zinc-400 ${compact ? "text-xs" : "text-sm"}`}>06:42</span>
      </div>
      <ol className={`flex flex-col ${compact ? "mt-4 gap-3 text-sm leading-6" : "mt-6 gap-4 text-lg leading-7"}`}>
        <li>
          <span className={`block text-zinc-600 dark:text-zinc-400 ${compact ? "text-xs" : "text-sm"}`}>Zarina asked</span>
          How would you split documents for a RAG system?
        </li>
        <li className={`rounded-2xl bg-zinc-100 dark:bg-zinc-800 ${compact ? "px-3 py-2.5" : "p-4"}`}>
          <span className={`block text-zinc-600 dark:text-zinc-400 ${compact ? "text-xs" : "text-sm"}`}>You said</span>
          I&apos;d use chunks of about <mark className="rounded-full bg-brass-300 px-1.5 text-brand-950">300 tokens</mark> with a little overlap, so
          each one stays on one idea.
        </li>
        <li>
          <span className={`flex items-center gap-2 text-zinc-600 dark:text-zinc-400 ${compact ? "text-xs" : "text-sm"}`}>
            Zarina follows up <Bars />
          </span>
          <span className={`font-medium text-zinc-900 dark:text-zinc-100 ${compact ? "text-[0.9375rem] leading-6" : "text-xl leading-8"}`}>
            You said 300 tokens. Why that size, and what breaks first if your chunks are too small?
          </span>
        </li>
      </ol>
      <figcaption className="sr-only">An example from the AI interviewer: the follow-up question quotes the candidate&apos;s own answer.</figcaption>
    </figure>
  );
}

// ---- how it works: four stages, one slider -----------------------------------

const STAGES = [
  { name: "She asks", clause: "Zarina asks the question aloud", detail: "Zarina asks one question aloud, in a natural Indian English voice." },
  { name: "You answer", clause: "You answer, she waits for you", detail: "You answer in your own words. She waits, even through a pause." },
  { name: "She digs in", clause: "She follows up on your words", detail: "She asks a follow-up built from what you just said." },
  { name: "Your report", clause: "You get the panel's verdict", detail: "A verdict, skill scores and a four-week plan, with your own words quoted." },
] as const;

function AskFragment() {
  return (
    // AQ-1: a small call screen, so visitors see Zarina's orb light up as she speaks without starting an interview.
    <div data-ui className="flex w-full max-w-[28rem] flex-col items-center gap-5 overflow-hidden rounded-3xl bg-linear-to-b from-brand-950 to-zinc-950 p-6 pt-10 text-center text-white">
      <ZarinaOrb size="lg" state="speaking" />
      <span className="mt-4 flex items-center gap-2 text-sm font-medium text-brand-200">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-brand-300" /> Speaking
      </span>
      <p className="text-2xl leading-9 font-light text-balance text-white/95">
        Okay, next question. When would you fine-tune a model instead of improving the prompt?
      </p>
      <p className="text-sm text-white/75">In a natural Indian English voice. Questions 1 of 5 · 3 to 5 years</p>
    </div>
  );
}

function AnswerFragment() {
  return (
    <div data-ui className="flex w-full max-w-[28rem] flex-col gap-5 rounded-3xl bg-white p-6 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
      <span className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
        <span className="size-2.5 rounded-full bg-brand-300 motion-safe:animate-[xp-think_1.2s_ease-in-out_infinite]" aria-hidden="true" /> Listening
      </span>
      <p className="text-xl leading-8">
        If the task needs a fixed output style across thousands of calls, and prompting has plateaued, then fine-tuning, but first I&apos;d check the
        evals…
      </p>
      <p className="rounded-2xl bg-zinc-100 px-4 py-3 text-sm dark:bg-zinc-800">Pausing to think is fine. She waits 5 seconds, longer after an &ldquo;and&rdquo;.</p>
    </div>
  );
}

function FollowFragment() {
  return (
    <div data-ui className="flex w-full max-w-[28rem] flex-col gap-4 rounded-3xl bg-white p-6 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">You said &ldquo;first I&apos;d check the evals&rdquo;</p>
      <p className="text-2xl leading-9 font-medium">Which evals exactly? Name two numbers you would look at before deciding.</p>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Follow-up 1 of up to 2 · never a hint, never &ldquo;good answer&rdquo;</p>
    </div>
  );
}

/** A sample of the report, at true size: the verdict, skills with the candidate's words, one gap, a week of the plan. */
export function ReportFragment() {
  const skills = [
    { name: "Retrieval and chunking", score: 4, quote: "so each one stays on one idea" },
    { name: "Evaluating LLM output", score: 2, quote: "first I'd check the evals" },
    { name: "Communication", score: 4, quote: "If the task needs a fixed output style" },
  ];
  return (
    <div data-ui className="flex w-full max-w-[28rem] flex-col gap-5 rounded-3xl bg-brand-50 p-6 text-brand-950 ring-1 ring-brand-100 dark:bg-brand-950/40 dark:text-brand-50 dark:ring-brand-900">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-lg font-semibold">Verdict: Lean hire</p>
        <p className="text-3xl font-semibold tabular-nums">
          61<span className="text-base font-medium text-brand-700"> / 100</span>
        </p>
      </div>
      <ul className="flex flex-col gap-4">
        {skills.map((s) => (
          <li key={s.name}>
            <span className="flex justify-between gap-3 text-base font-medium">
              {s.name}
              <span className="tabular-nums">{s.score} / 5</span>
            </span>
            <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-brand-100" aria-hidden="true">
              <span className="block h-full rounded-full bg-brass-500" style={{ width: `${s.score * 20}%` }} />
            </span>
            <span className="mt-1 block text-sm text-brand-800 dark:text-zinc-600 dark:text-zinc-400">You said: &ldquo;{s.quote}&rdquo;</span>
          </li>
        ))}
      </ul>
      <p className="rounded-2xl bg-brand-100 p-3 text-sm leading-6">
        <span className="font-semibold">Week 1:</span> run one eval set of 20 questions on your RAG app and report two numbers.
      </p>
    </div>
  );
}

export function Stages({ stage, onStage }: { stage: number; onStage: (n: number) => void }) {
  const fragments = [<AskFragment key="a" />, <AnswerFragment key="b" />, <FollowFragment key="c" />, <ReportFragment key="d" />];
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] overflow-hidden rounded-2xl ring-1 ring-zinc-900/[0.06] md:grid-cols-2 dark:ring-white/10">
      <div className="order-2 flex flex-col justify-center gap-6 bg-white p-5 md:order-1 md:p-6 dark:bg-zinc-900">
        <p aria-live="polite" className="sr-only">
          {STAGES[stage].clause}
        </p>
        <ol className="flex flex-col gap-2">
          {STAGES.map((s, i) => (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => onStage(i)}
                aria-pressed={i === stage}
                className={`flex min-h-11 w-full items-start gap-3 rounded-2xl px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${i === stage ? "bg-brand-50 text-brand-950 ring-1 ring-brand-100 dark:bg-brand-950/40 dark:text-brand-50 dark:ring-brand-900" : "text-zinc-700 hover:bg-zinc-50 dark:text-zinc-300 dark:hover:bg-zinc-800"}`}
              >
                <span aria-hidden="true" className={`mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold ${i === stage ? "bg-brand-700 text-white" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"}`}>
                  {i + 1}
                </span>
                <span className="flex flex-col gap-1">
                  <span className="text-[0.9375rem] leading-6 font-semibold">{s.name}</span>
                  <span className="text-sm leading-6 font-normal">{s.detail}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
        <div>
          <label htmlFor="stage-range" className="sr-only">
            Step of the interview
          </label>
          <input
            id="stage-range"
            type="range"
            min={0}
            max={3}
            step={1}
            value={stage}
            onChange={(e) => onStage(Number(e.target.value))}
            aria-valuetext={`${STAGES[stage].name}: ${STAGES[stage].clause}`}
            className="xp-range w-full"
            style={{ ["--xp-fill" as string]: `${(stage / 3) * 100}%` }}
          />
        </div>
      </div>
      <div className="order-1 grid min-h-[20rem] place-items-center bg-zinc-100 p-5 md:order-2 dark:bg-zinc-800 md:min-h-[26rem] md:p-8">
        <div key={stage} className="flex w-full justify-center motion-safe:animate-[xp-fade_220ms_ease-out]">
          {fragments[stage]}
        </div>
      </div>
    </div>
  );
}
