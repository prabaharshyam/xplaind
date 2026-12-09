"use client";
// XP-1: the same answer at the same speed, shown all at once or streamed; streaming brings the first word forward.
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Lab, Readout, Slider } from "./kit";

const ANSWER =
  "A UPI payment moves money between two bank accounts in a few seconds. When you scan a shop's QR code, your app sends the request to your bank, which checks your PIN and your balance. Your bank then passes the request through the NPCI network to the shop's bank, which adds the money to the shop's account. Both banks confirm, and you see a success message. If something fails midway, the money usually comes back to your account within a few working days.";
const WORDS = ANSWER.split(" ");
/** A rough average for English: a word is about 1.3 tokens. */
const TOKENS_PER_WORD = 1.3;

export function timings(words: number, speed: number, ttft: number) {
  const tokens = Math.round(words * TOKENS_PER_WORD);
  const done = ttft + tokens / speed;
  return { tokens, streamFirst: ttft + tokens / words / speed, done, wholeFirst: done };
}

/** How many words a streaming reader can see after `elapsed` seconds. */
export function wordsShown(elapsed: number, words: number, speed: number, ttft: number) {
  const { tokens } = timings(words, speed, ttft);
  return Math.max(0, Math.min(words, Math.floor(((elapsed - ttft) * speed * words) / tokens + 1e-9)));
}

const sec = (s: number) => `${s.toFixed(1)} s`;

function Panel({ title, elapsed, first, done, children }: { title: string; elapsed: number | null; first: number; done: number; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col rounded-2xl bg-white p-4 dark:bg-zinc-950">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-semibold">{title}</p>
        <p className="text-sm tabular-nums text-zinc-600 dark:text-zinc-400">{elapsed === null ? "0.0 s" : sec(elapsed)}</p>
      </div>
      <div className="mt-3 min-h-64 text-sm leading-6">{children}</div>
      <dl className="mt-3 grid grid-cols-2 gap-2 border-t border-zinc-200 pt-3 text-sm dark:border-zinc-800">
        <div>
          <dt className="text-xs text-zinc-600 dark:text-zinc-400">First word</dt>
          <dd className="font-semibold tabular-nums">{elapsed !== null && elapsed >= first ? sec(first) : "..."}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-600 dark:text-zinc-400">Finished</dt>
          <dd className="font-semibold tabular-nums">{elapsed !== null && elapsed >= done ? sec(done) : "..."}</dd>
        </div>
      </dl>
    </div>
  );
}

export default function Latency() {
  const [speed, setSpeed] = useState(30);
  const [ttft, setTtft] = useState(0.8);
  const [elapsed, setElapsed] = useState<number | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const t = timings(WORDS.length, speed, ttft);
  const shown = elapsed === null ? 0 : wordsShown(elapsed, WORDS.length, speed, ttft);
  const finished = elapsed !== null && elapsed >= t.done;

  const reset = () => {
    cancelAnimationFrame(raf.current);
    setElapsed(null);
  };
  const play = () => {
    cancelAnimationFrame(raf.current);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setElapsed(t.done);
      return;
    }
    const start = performance.now();
    function tick(now: number) {
      const e = (now - start) / 1000;
      setElapsed(Math.min(e, t.done));
      if (e < t.done) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
  };

  const idle = <p className="text-zinc-500">Press Play to send the question.</p>;

  return (
    <Lab
      controls={
        <>
          <Slider label="Speed" value={speed} min={10} max={100} step={5} onChange={(v) => { setSpeed(v); reset(); }} format={(v) => `${v} tokens/s`} hint="How fast the model writes once it starts." />
          <Slider label="Time to first token" value={ttft} min={0.2} max={3} step={0.1} onChange={(v) => { setTtft(v); reset(); }} format={sec} hint="Thinking time before the first piece comes out." />
          <button type="button" onClick={play} className="min-h-11 rounded-full bg-brand-800 px-5 font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-brand-300 dark:text-brand-950">
            {elapsed === null ? "Play" : "Play again"}
          </button>
          <div className="grid grid-cols-2 gap-2">
            <Readout label="First word, streaming" value={sec(t.streamFirst)} tone="good" />
            <Readout label="First word, all at once" value={sec(t.wholeFirst)} tone="warn" />
          </div>
          <p className="text-sm">Both finish at {sec(t.done)}: {t.tokens} tokens at {speed} tokens a second, after {sec(ttft)} of thinking.</p>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Panel title="All at once" elapsed={elapsed} first={t.wholeFirst} done={t.done}>
          {elapsed === null ? idle : finished ? (
            <p>{ANSWER}</p>
          ) : (
            <p className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
              <span aria-hidden className="inline-block size-2.5 rounded-full bg-brand-700 motion-safe:animate-pulse dark:bg-brand-300" />
              Waiting for the full answer...
            </p>
          )}
        </Panel>
        <Panel title="Streaming" elapsed={elapsed} first={t.streamFirst} done={t.done}>
          {elapsed === null ? idle : shown === 0 ? <p className="text-zinc-600 dark:text-zinc-400">Thinking...</p> : <p>{WORDS.slice(0, shown).join(" ")}</p>}
        </Panel>
      </div>
      <p className="sr-only" role="status">{finished ? `Finished. Streaming showed the first word at ${sec(t.streamFirst)}; all at once showed nothing until ${sec(t.done)}.` : ""}</p>
      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">The timings are worked out from your two settings, not measured from a real model.</p>
    </Lab>
  );
}
