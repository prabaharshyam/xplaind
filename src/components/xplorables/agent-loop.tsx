"use client";
// XP-1: an agent books a meeting through plan, act, observe and decide steps; a step limit stops a failing loop.
import { useEffect, useState } from "react";
import { Lab, Readout, Slider, Toggle } from "./kit";

type Kind = "plan" | "act" | "observe" | "decide" | "stop" | "done";
export type Phase = { kind: Kind; text: string; calls: number; tokens: number };

const TASK = "Book a 30-minute meeting with Priya next week";
/** Made-up token cost of a model call: each call re-reads a longer history. */
const callTokens = (n: number) => 900 + 400 * (n - 1);

/** Scripts the whole run for a step limit (counted in model calls) and whether the calendar tool fails. */
export function runAgent(maxCalls: number, failing: boolean) {
  const phases: Phase[] = [];
  let calls = 0;
  let tokens = 0;
  const push = (kind: Kind, text: string) => phases.push({ kind, text, calls, tokens });
  const think = (kind: Kind, text: string) => {
    if (calls >= maxCalls) return false;
    calls += 1;
    tokens += callTokens(calls);
    push(kind, text);
    return true;
  };
  if (!think("plan", "Plan: find when Priya is free next week, then book 30 minutes in a free slot.")) return { phases, status: "stopped" as const, calls, tokens };
  let slots = false;
  let tries = 0;
  for (;;) {
    if (!slots) {
      tries += 1;
      push("act", `Call calendar.find_free_slots({ person: "Priya", week: "next", minutes: 30 })${tries > 1 ? `, try ${tries}` : ""}`);
      if (failing) push("observe", 'Result: { "error": "calendar service timed out" }');
      else {
        push("observe", 'Result: { "slots": ["Tue 11:00", "Thu 15:30"] }');
        slots = true;
      }
      const next = failing ? "The calendar did not answer. Try the same call again." : "Tuesday 11:00 is free for both of us. Book it.";
      if (!think("decide", next)) {
        push("stop", failing ? `Stopped at the limit of ${maxCalls} model calls: the calendar tool kept failing. Nothing was booked. Tell the user and ask a person to check the calendar.` : `Stopped at the limit of ${maxCalls} model calls before booking. Nothing was booked yet.`);
        return { phases, status: "stopped" as const, calls, tokens };
      }
    } else {
      push("act", 'Call calendar.create_event({ with: "Priya", start: "Tue 11:00", minutes: 30 })');
      push("observe", 'Result: { "status": "booked", "id": "EV-418" }');
      if (!think("decide", "The meeting is booked. Reply to the user.")) {
        push("stop", `Stopped at the limit of ${maxCalls} model calls. The meeting was booked, but the agent never told the user. Check what it did.`);
        return { phases, status: "stopped" as const, calls, tokens };
      }
      push("done", "Done: booked Tuesday 11:00 to 11:30 with Priya.");
      return { phases, status: "done" as const, calls, tokens };
    }
  }
}

const STYLE: Record<Kind, { label: string; cls: string }> = {
  plan: { label: "Plan", cls: "bg-brand-100 text-brand-900 dark:bg-brand-900 dark:text-brand-100" },
  decide: { label: "Decide", cls: "bg-brand-100 text-brand-900 dark:bg-brand-900 dark:text-brand-100" },
  act: { label: "Act", cls: "bg-amber-100 text-amber-900 dark:bg-amber-900 dark:text-amber-100" },
  observe: { label: "Observe", cls: "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100" },
  stop: { label: "Stopped", cls: "bg-rose-100 text-rose-900 dark:bg-rose-900 dark:text-rose-100" },
  done: { label: "Done", cls: "bg-emerald-100 text-emerald-900 dark:bg-emerald-900 dark:text-emerald-100" },
};
const btn = "min-h-11 rounded-full px-5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:opacity-40";

export default function AgentLoop() {
  const [max, setMax] = useState(6);
  const [failing, setFailing] = useState(false);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const run = runAgent(max, failing);
  const total = run.phases.length;
  const atEnd = shown >= total;
  const last = shown > 0 ? run.phases[shown - 1] : null;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => {
      setShown((s) => {
        if (s + 1 >= total) setPlaying(false);
        return Math.min(total, s + 1);
      });
    }, 800);
    return () => window.clearInterval(timer);
  }, [playing, total]);

  const reset = () => {
    setPlaying(false);
    setShown(0);
  };
  const play = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setShown(total);
    if (atEnd) setShown(0);
    setPlaying(true);
  };

  return (
    <Lab
      controls={
        <>
          <Slider label="Step limit (model calls)" value={max} min={2} max={10} onChange={(v) => { setMax(v); reset(); }} hint="The agent stops when it has used this many model calls." />
          <Toggle label="The calendar tool keeps failing" note="Every call to the calendar times out." checked={failing} onChange={(v) => { setFailing(v); reset(); }} />
          <div className="flex flex-wrap gap-2">
            <button type="button" disabled={atEnd || playing} onClick={() => setShown((s) => s + 1)} className={`${btn} bg-brand-800 text-white hover:bg-brand-700 dark:bg-brand-300 dark:text-brand-950`}>
              Step
            </button>
            <button type="button" onClick={playing ? () => setPlaying(false) : play} className={`${btn} border border-zinc-300 hover:border-brand-700 dark:border-zinc-700`}>
              {playing ? "Pause" : "Play"}
            </button>
            <button type="button" onClick={reset} className={`${btn} border border-zinc-300 hover:border-brand-700 dark:border-zinc-700`}>
              Reset
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Model calls" value={`${last?.calls ?? 0} of ${max}`} tone={last && last.calls >= max ? "warn" : "plain"} />
            <Readout label="Tokens used" value={(last?.tokens ?? 0).toLocaleString("en-IN")} />
          </div>
        </>
      }
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">Task</p>
      <p className="text-lg font-semibold">“{TASK}”</p>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden>
        <span className="h-full bg-brand-700 transition-[width] duration-300 motion-reduce:transition-none dark:bg-brand-300" style={{ width: `${total ? (shown / total) * 100 : 0}%` }} />
      </div>
      {shown === 0 ? (
        <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Press Step or Play to start the agent.</p>
      ) : (
        <ol className="mt-4 flex flex-col gap-2" aria-live="polite">
          {run.phases.slice(0, shown).map((p, i) => (
            <li key={i} className={`rounded-2xl border p-3 text-sm ${p.kind === "stop" ? "border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950" : "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLE[p.kind].cls}`}>{STYLE[p.kind].label}</span>
                {(p.kind === "plan" || p.kind === "decide") && <span className="text-xs text-zinc-600 tabular-nums dark:text-zinc-400">model call {p.calls}, {callTokens(p.calls).toLocaleString("en-IN")} tokens</span>}
              </div>
              <p className={`mt-1.5 leading-6 ${p.kind === "act" || p.kind === "observe" ? "font-mono text-xs break-words" : ""}`}>{p.text}</p>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-5 text-sm leading-6">Plan and decide steps are model calls and cost tokens. Act and observe are your code running a tool. Without a limit, a failing tool would keep the loop, and the bill, going.</p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">The steps and token counts are made up to show the idea.</p>
    </Lab>
  );
}
