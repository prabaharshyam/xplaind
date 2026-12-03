"use client";

import { useEffect, useRef, useState } from "react";

const VIEWS = ["Verdict", "Skills", "Plan"] as const;
const DWELL = 3200;
/** WCAG 2.2.2: it turns through the views twice, then rests on the verdict. */
const ROUNDS = 2;

const SKILLS = [
  { name: "RAG design", score: 78 },
  { name: "Evaluation", score: 54 },
  { name: "Communication", score: 81 },
  { name: "System thinking", score: 66 },
];
const PLAN = ["Faithfulness checks on your RAG answers", "Build a 30-question test set", "Explain trade-offs out loud, 2 minutes each", "Second mock interview, same role"];

/**
 * MO-9 (owner, 2026-12-03, from Applied Compute's self-running product view): a sample AI interview report that turns
 * through its three parts on its own: the hiring verdict, a score for each skill and the 4-week plan. It runs only while on
 * screen, stops after two rounds, and stays on the verdict under reduced motion. Decorative: the step beside it says the
 * same in words, and every figure is labelled as a sample.
 */
export function ReportCycle({ active = true }: { active?: boolean }) {
  const [view, setView] = useState(0);
  const [turns, setTurns] = useState(0);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Under reduced motion it never counts as seen, so it stays on the verdict.
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting && !matchMedia("(prefers-reduced-motion: reduce)").matches), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = active && seen && turns < VIEWS.length * ROUNDS - 1;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => {
      setView((v) => (v + 1) % VIEWS.length);
      setTurns((n) => n + 1);
    }, DWELL);
    return () => window.clearTimeout(t);
  }, [running, view]);

  return (
    <div ref={root} aria-hidden="true" className="text-zinc-900 dark:text-zinc-100">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-zinc-600 dark:text-zinc-400">Interview report · GenAI Engineer</p>
        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">Sample</span>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1 rounded-full bg-zinc-100 p-1 text-xs font-medium dark:bg-zinc-800">
        {VIEWS.map((v, i) => (
          <span key={v} className={`relative overflow-hidden rounded-full py-1 text-center transition-colors duration-300 ${i === view ? "bg-white text-zinc-950 shadow-sm dark:bg-zinc-950 dark:text-white" : "text-zinc-600 dark:text-zinc-400"}`}>
            {v}
            {i === view && running && <span key={turns} style={{ animationDuration: `${DWELL}ms` }} className="xp-tab-progress absolute right-3 bottom-0.5 left-3 h-px bg-zinc-400" />}
          </span>
        ))}
      </div>

      <div className="mt-4 grid min-h-[13.5rem] [&>*]:[grid-area:1/1]">
        {/* Verdict */}
        <div className={screen(view === 0)}>
          <div className="flex items-center gap-5">
            <svg viewBox="0 0 36 36" className="size-24 shrink-0 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="3" />
              <circle
                cx="18"
                cy="18"
                r="15.9"
                fill="none"
                className="stroke-brand-700 transition-[stroke-dashoffset] duration-1000 ease-out dark:stroke-brand-300"
                strokeWidth="3"
                strokeLinecap="round"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={view === 0 ? 28 : 100}
              />
            </svg>
            <div>
              <p className="font-mono text-4xl font-semibold tabular-nums">72</p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">out of 100</p>
            </div>
          </div>
          <p className="mt-4 text-xs font-medium tracking-wide text-zinc-600 uppercase dark:text-zinc-400">Hiring verdict</p>
          <p className="mt-1 text-xl font-semibold tracking-tight">Lean hire</p>
          <p className="mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-300">Strong on RAG design. Evaluation needs work before a final round.</p>
        </div>

        {/* Skills */}
        <ul className={`${screen(view === 1)} space-y-3.5`}>
          {SKILLS.map((s, i) => (
            <li key={s.name}>
              <div className="flex justify-between text-sm">
                <span>{s.name}</span>
                <span className="font-mono tabular-nums">{s.score}</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                <div
                  style={{ transform: `scaleX(${view === 1 ? s.score / 100 : 0})`, transitionDelay: `${i * 90}ms` }}
                  className={`h-full origin-left rounded-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${s.score < 60 ? "bg-rose-500" : "bg-brand-700 dark:bg-brand-300"}`}
                />
              </div>
            </li>
          ))}
        </ul>

        {/* Plan */}
        <ol className={`${screen(view === 2)} space-y-2.5`}>
          {PLAN.map((p, i) => (
            <li key={p} className="flex gap-3 rounded-2xl bg-zinc-50 p-2.5 text-sm dark:bg-zinc-800/60">
              <span className="w-14 shrink-0 font-mono text-xs leading-5 text-zinc-600 dark:text-zinc-400">Week {i + 1}</span>
              <span className="leading-5">{p}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

const screen = (on: boolean) =>
  `transition-[opacity,translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "opacity-100 translate-y-0" : "pointer-events-none opacity-0 translate-y-2"}`;
