"use client";
// XP-1: a fixed token budget filled by instructions, documents, chat turns and a reply reserve; oldest turns drop first.
import { useState } from "react";
import { Choice, Lab, Readout, Slider } from "./kit";

const BUDGETS = [
  { value: "8000", label: "8K" },
  { value: "32000", label: "32K" },
  { value: "128000", label: "128K" },
] as const;
/** Made-up sizes for new chat turns, used in turn so the chat looks real. */
const TURN_SIZES = [400, 1200, 600, 2000, 800, 1500];

type Turn = { id: number; tokens: number };

/** Keeps system, documents and the reply reserve; drops the oldest chat turns until the rest fits. */
export function fitWindow(budget: number, system: number, docs: number, reply: number, turns: number[]) {
  const fixed = system + docs + reply;
  const kept = turns.map(() => true);
  let turnTokens = turns.reduce((s, t) => s + t, 0);
  for (let i = 0; i < turns.length && fixed + turnTokens > budget; i++) {
    kept[i] = false;
    turnTokens -= turns[i];
  }
  const used = system + docs + turnTokens;
  return { kept, used, replyRoom: Math.max(0, budget - used), dropped: kept.filter((k) => !k).length, tooBig: fixed > budget };
}

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toLocaleString("en-IN", { maximumFractionDigits: 1 })}K` : String(n));

const COLOURS = {
  system: "bg-brand-900 dark:bg-brand-200",
  docs: "bg-brand-600 dark:bg-brand-400",
  turn: "bg-brand-300 dark:bg-brand-700",
  reply: "bg-amber-300 dark:bg-amber-600",
};

export default function ContextWindow() {
  const [budget, setBudget] = useState("8000");
  const [system, setSystem] = useState(800);
  const [docs, setDocs] = useState(2000);
  const [reply, setReply] = useState(1000);
  const [turns, setTurns] = useState<Turn[]>([
    { id: 1, tokens: 400 },
    { id: 2, tokens: 1200 },
  ]);
  const total = Number(budget);
  const fit = fitWindow(total, system, docs, reply, turns.map((t) => t.tokens));
  const pct = (n: number) => `${(Math.min(n, total) / total) * 100}%`;

  const changeBudget = (v: string) => {
    const b = Number(v);
    setBudget(v);
    setDocs((d) => Math.min(d, b));
    setReply((r) => Math.min(r, b / 4));
  };
  const addTurn = () =>
    setTurns((ts) => {
      const id = (ts.at(-1)?.id ?? 0) + 1;
      return [...ts, { id, tokens: TURN_SIZES[(id - 1) % TURN_SIZES.length] }];
    });

  return (
    <Lab
      controls={
        <>
          <Choice label="Context window size" value={budget} options={BUDGETS} onChange={changeBudget} />
          <Slider label="System instructions" value={system} min={0} max={4000} step={100} onChange={setSystem} format={(v) => `${k(v)} tokens`} />
          <Slider label="Retrieved documents" value={docs} min={0} max={total} step={total / 80} onChange={setDocs} format={(v) => `${k(v)} tokens`} />
          <Slider label="Space reserved for the reply" value={reply} min={0} max={total / 4} step={total / 64} onChange={setReply} format={(v) => `${k(v)} tokens`} hint="Set this aside first, or the answer gets cut short." />
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={addTurn} className="min-h-11 rounded-full bg-brand-800 px-5 font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-brand-300 dark:text-brand-950">
              Add a chat turn
            </button>
            <button type="button" onClick={() => setTurns([])} className="min-h-11 rounded-full border border-zinc-300 px-5 font-medium hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-700">
              Clear chat
            </button>
          </div>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Readout label="Tokens used" value={`${k(fit.used)} of ${k(total)}`} tone={fit.tooBig ? "warn" : "plain"} />
        <Readout label="Room left for the reply" value={`${k(fit.replyRoom)} tokens`} tone={fit.replyRoom < reply || fit.replyRoom === 0 ? "warn" : "good"} />
        <Readout label="Chat turns dropped" value={`${fit.dropped} of ${turns.length}`} tone={fit.dropped ? "warn" : "plain"} />
      </div>

      <p className="mt-6 text-sm font-medium">The window, left to right</p>
      <div className="mt-2 flex h-10 overflow-hidden rounded-2xl bg-zinc-200 dark:bg-zinc-800" aria-hidden>
        <span className={`h-full shrink-0 transition-[width] duration-300 motion-reduce:transition-none ${COLOURS.system}`} style={{ width: pct(system) }} />
        <span className={`h-full shrink-0 transition-[width] duration-300 motion-reduce:transition-none ${COLOURS.docs}`} style={{ width: pct(docs) }} />
        {turns.map((t, i) =>
          fit.kept[i] ? <span key={t.id} className={`h-full shrink-0 border-l border-white dark:border-zinc-900 ${COLOURS.turn}`} style={{ width: pct(t.tokens) }} /> : null,
        )}
        <span className={`h-full shrink-0 transition-[width] duration-300 motion-reduce:transition-none ${COLOURS.reply}`} style={{ width: pct(reply) }} />
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
        {(
          [
            ["system", "Instructions"],
            ["docs", "Documents"],
            ["turn", "Chat turns"],
            ["reply", "Reply reserve"],
          ] as const
        ).map(([key, label]) => (
          <span key={key}>
            <span aria-hidden className={`mr-1 inline-block size-2.5 rounded-full align-middle ${COLOURS[key]}`} />
            {label}
          </span>
        ))}
        <span>Grey: still free</span>
      </p>

      {fit.tooBig && (
        <p className="mt-4 rounded-2xl bg-rose-50 p-3 text-sm text-rose-900 dark:bg-rose-950 dark:text-rose-200" role="alert">
          Instructions, documents and the reply reserve alone are bigger than the window. Dropping chat cannot fix this: send fewer documents or a shorter summary.
        </p>
      )}

      <p className="mt-6 text-sm font-medium">Chat history, oldest first</p>
      {turns.length === 0 ? (
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">No chat yet. Add a turn.</p>
      ) : (
        <ol className="mt-2 flex flex-col gap-1.5">
          {turns.map((t, i) => (
            <li
              key={t.id}
              className={`flex items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-sm ${fit.kept[i] ? "border-brand-200 bg-white dark:border-brand-900 dark:bg-zinc-950" : "border-dashed border-zinc-300 text-zinc-500 line-through dark:border-zinc-700 dark:text-zinc-500"}`}
            >
              <span>
                Turn {t.id} ({t.id % 2 ? "you" : "assistant"})
              </span>
              <span className="tabular-nums">
                {k(t.tokens)} tokens{fit.kept[i] ? "" : ", dropped"}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className="mt-5 text-sm leading-6">
        The model only sees what is inside the window. When it is full, apps usually drop or summarise the oldest chat first, so the model forgets what was said at the start.
      </p>
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">The token counts are made up to show the idea.</p>
    </Lab>
  );
}
