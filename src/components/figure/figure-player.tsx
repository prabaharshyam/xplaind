"use client";
// FG-1: plays a lesson figure step by step. The server renders the last step, so readers without JavaScript and
// search engines see the whole picture; in the browser it goes back to step 1 and plays by itself once half of
// it is on screen, pausing when it scrolls away or the tab is hidden (owner, 2026-12-12: auto-play). Back, Next
// and the step dots pause it. Under prefers-reduced-motion it never plays by itself and stays on the last step
// until the reader steps through it. "Read the steps" is its text alternative.
import { useEffect, useRef, useState } from "react";
import { type Figure, type Panel, type PanelState, holdMs, stateAt } from "@/lib/figure/figure";
import { Bars, Calc, Card, Chat, Code, Cycle, Line, Network, Pipeline, Scatter, Tokens, Vector, useMotionOk } from "./parts";

function PanelView({ p, s }: { p: Panel; s: PanelState }) {
  switch (p.kind) {
    case "tokens":
      return <Tokens p={p} s={s} />;
    case "vector":
      return <Vector p={p} s={s} />;
    case "calc":
      return <Calc p={p} s={s} />;
    case "network":
      return <Network p={p} s={s} />;
    case "bars":
      return <Bars p={p} s={s} />;
    case "line":
      return <Line p={p} s={s} />;
    case "scatter":
      return <Scatter p={p} s={s} />;
    case "code":
      return <Code p={p} s={s} />;
    case "cycle":
      return <Cycle p={p} s={s} />;
    case "pipeline":
      return <Pipeline p={p} s={s} />;
    case "chat":
      return <Chat p={p} s={s} />;
    case "card":
      return <Card p={p} s={s} />;
  }
}

const BTN =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium text-brand-800 transition-colors hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-40 disabled:hover:bg-transparent dark:text-brand-200 dark:hover:bg-brand-950/60";

function Glyph({ d }: { d: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="currentColor">
      <path d={d} />
    </svg>
  );
}
const PLAY = "M4 2.5v11l9.5-5.5z";
const PAUSE = "M3.5 2.5h3v11h-3zm6 0h3v11h-3z";
const BACK = "M12.5 2.5v11L5 8zM3 2.5h2v11H3z";
const NEXT = "M3.5 2.5v11L11 8zM11 2.5h2v11h-2z";
const REPLAY = "M8 2.5a5.5 5.5 0 1 1-5.2 3.7l1.4.5A4 4 0 1 0 8 4v2L4.5 3.2 8 .5z";

export function FigurePlayer({ figure }: { figure: Figure }) {
  const last = figure.steps.length - 1;
  const motionOk = useMotionOk();
  // "auto" until the reader touches a control: it plays where motion is allowed and shows the last step where not.
  const [mode, setMode] = useState<"auto" | "playing" | "paused">("auto");
  const [picked, setPicked] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  // Until the figure first comes into view it changes without transitions, so the jump from the server's last step
  // back to step 1 is instant: no half-faded text for a moment after load (an axe scan once caught it mid-fade).
  const [seen, setSeen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const ref = useRef<HTMLElement>(null);
  const step = picked ?? (motionOk ? 0 : last);
  const playing = mode === "playing" || (mode === "auto" && motionOk);
  const manual = mode !== "auto";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // "Half in view" means half of the figure, or half of the screen for a figure taller than the screen (phones).
    const io = new IntersectionObserver(
      ([e]) => {
        const on = e.isIntersecting && e.intersectionRect.height >= Math.min(e.boundingClientRect.height, window.innerHeight) * 0.5;
        setInView(on);
        if (on) setSeen(true);
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1] },
    );
    io.observe(el);
    const vis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, []);

  useEffect(() => {
    if (!playing || !inView || !tabVisible) return;
    const t = setTimeout(() => {
      if (step < last) setPicked(step + 1);
      else setMode("paused");
    }, holdMs(figure.steps[step].caption));
    return () => clearTimeout(t);
  }, [playing, inView, tabVisible, step, last, figure]);

  const go = (n: number) => {
    setMode("paused");
    setPicked(Math.max(0, Math.min(last, n)));
  };
  const toggle = () => {
    if (playing) return setMode("paused");
    if (step === last) setPicked(0);
    setMode("playing");
  };

  const state = stateAt(figure, step);
  const ended = step === last && !playing;

  return (
    <figure
      ref={ref}
      data-still={seen ? undefined : ""}
      aria-label={`Animated figure: ${figure.title}`}
      className="not-prose my-6 rounded-2xl border border-zinc-200 bg-white p-4 md:p-5 dark:border-zinc-800 dark:bg-zinc-950 [&_li]:mt-0! [&_ol]:list-none! [&_ol]:pl-0! [&_p]:mt-0! [&_ul]:list-none! [&_ul]:pl-0!"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{figure.title}</p>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">{figure.numbers === "illustrative" ? "Illustrative numbers" : `Numbers: ${figure.source}`}</p>
      </div>

      <div aria-hidden className="mt-4 grid gap-3 sm:grid-cols-2">
        {figure.panels.map((p) => {
          const s = state.panels[p.id];
          const hot = state.touched.includes(p.id);
          return (
            <section
              key={p.id}
              className={`min-w-0 rounded-2xl border p-3 transition-[opacity,border-color,box-shadow] duration-500 motion-reduce:transition-none ${p.wide || p.kind === "code" ? "sm:col-span-2" : ""} ${s.visible ? "opacity-100" : "opacity-0"} ${hot ? "border-brass-400 shadow-[0_0_0_3px] shadow-brass-100 dark:border-brass-500 dark:shadow-brass-900/50" : "border-zinc-200 dark:border-zinc-800"} bg-zinc-50/70 dark:bg-zinc-900/60`}
            >
              {p.label && <p className="mb-2 text-xs font-medium text-zinc-600 dark:text-zinc-400">{p.label}</p>}
              <PanelView p={p} s={s} />
            </section>
          );
        })}
      </div>

      {/* On a phone the panels stack, so the caption and controls stay pinned above the lesson bar while the figure scrolls by. */}
      <div className="mt-4 border-t border-zinc-200 bg-white pt-3 max-sm:sticky max-sm:bottom-[calc(max(0.5rem,env(safe-area-inset-bottom))+4.75rem)] max-sm:z-10 max-sm:-mx-4 max-sm:px-4 max-sm:pb-1 max-sm:shadow-[0_-10px_16px_-14px_rgb(0_0_0/0.35)] dark:border-zinc-800 dark:bg-zinc-950">
        <p aria-live={manual ? "polite" : "off"} className="min-h-12 text-sm leading-6 text-pretty text-zinc-800 dark:text-zinc-200">
          <span className="mr-2 font-semibold text-brand-800 dark:text-brand-300">
            {step + 1}/{last + 1}
          </span>
          {figure.steps[step].caption}
        </p>
        <div className="mt-1 flex flex-wrap items-center gap-1">
          <button type="button" className={BTN} onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step">
            <Glyph d={BACK} />
          </button>
          <button type="button" className={BTN} onClick={toggle} aria-label={playing ? "Pause" : ended ? "Play again" : "Play"}>
            <Glyph d={playing ? PAUSE : ended ? REPLAY : PLAY} />
            <span className="max-sm:hidden">{playing ? "Pause" : ended ? "Replay" : "Play"}</span>
          </button>
          <button type="button" className={BTN} onClick={() => go(step + 1)} disabled={step === last} aria-label="Next step">
            <Glyph d={NEXT} />
          </button>
          <ol className="ml-auto flex items-center" aria-label="Steps">
            {figure.steps.map((_, i) => (
              <li key={i}>
                <button type="button" onClick={() => go(i)} aria-label={`Step ${i + 1}`} aria-current={i === step ? "step" : undefined} className="group grid h-11 w-7 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-brand-700">
                  <span className={`block rounded-full transition-all duration-300 ${i === step ? "h-2.5 w-5 bg-brand-700 dark:bg-brand-300" : i < step ? "size-2.5 bg-brand-400 dark:bg-brand-600" : "size-2.5 bg-zinc-300 group-hover:bg-zinc-400 dark:bg-zinc-700"}`} />
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div>
        <details className="mt-2 text-sm">
          <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-brand-800 dark:text-brand-300">Read the steps</summary>
          <ol className="mt-1 space-y-1 pb-1 text-zinc-700 dark:text-zinc-300">
            {figure.steps.map((s, i) => (
              <li key={i}>
                <span className="mr-1.5 font-semibold">{i + 1}.</span>
                {s.caption}
              </li>
            ))}
          </ol>
        </details>
      </div>

      {figure.takeaway && (
        <figcaption className="mt-3 border-t border-dashed border-brand-300 pt-3 text-sm leading-6 font-medium text-brand-800 dark:border-brand-800 dark:text-brand-200">→ {figure.takeaway}</figcaption>
      )}
    </figure>
  );
}
