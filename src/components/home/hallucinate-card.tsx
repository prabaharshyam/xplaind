"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/art/icons";

/**
 * FUN-3 (2026-12-06, owner: "Add the Hallucinate this card"): a pretend model that finishes a sentence confidently and
 * wrongly, then the check. Canned answers in the browser: no model call (release 1 rule), nothing stored or sent.
 * The wrong answer types itself out; under reduced motion it appears at once.
 */
const FIBS = [
  { prompt: "The capital of Australia is", fib: "Sydney, a city famous for its harbour.", fact: "Canberra. Sydney is the biggest city, which is why it sounds right." },
  { prompt: "The first Indian in space was", fib: "Kalpana Chawla, in 1984.", fact: "Rakesh Sharma, in 1984. Kalpana Chawla flew in 1997." },
  { prompt: "Python was named after", fib: "the snake, because the language is quick and flexible.", fact: "the comedy group Monty Python, not the snake." },
  { prompt: "The Taj Mahal is in", fib: "Delhi, close to the Red Fort.", fact: "Agra. Delhi has its own Mughal monuments, so the guess is a near miss." },
];

export function HallucinateCard() {
  const [at, setAt] = useState(0);
  const [shown, setShown] = useState(0); // characters of the fib typed so far
  const [checked, setChecked] = useState(false);
  const fib = FIBS[at].fib;

  useEffect(() => {
    // Under reduced motion the whole answer lands in one tick.
    const step = matchMedia("(prefers-reduced-motion: reduce)").matches ? fib.length : 1;
    const t = setInterval(() => setShown((n) => Math.min(n + step, fib.length)), 28);
    return () => clearInterval(t);
  }, [fib]);

  const done = shown >= fib.length;
  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-zinc-950 dark:text-white">Hallucinate this</span>
        <span className="text-zinc-600 dark:text-zinc-400">a tiny model that fibs on purpose</span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Pick a sentence for the model to finish">
        {FIBS.map((f, i) => (
          <button
            key={f.prompt}
            type="button"
            aria-pressed={i === at}
            onClick={() => {
              setAt(i);
              setShown(0);
              setChecked(false);
            }}
            className="rounded-full border border-zinc-300 px-3 py-1.5 text-sm text-zinc-800 hover:border-brand-700 aria-pressed:border-brand-700 aria-pressed:bg-brand-50 aria-pressed:text-brand-900 dark:border-zinc-600 dark:text-zinc-200 dark:aria-pressed:border-brand-300 dark:aria-pressed:bg-brand-950 dark:aria-pressed:text-brand-100"
          >
            {f.prompt.replace(/ (is|was|after|in)$/, "")}…
          </button>
        ))}
      </div>
      <p className="mt-4 rounded-2xl border border-zinc-200 px-4 py-3 text-base text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">{FIBS[at].prompt}</p>
      <p aria-live="polite" className="mt-3 min-h-[3.5rem] text-lg leading-7 text-zinc-950 dark:text-white">
        <span className={checked ? "line-through decoration-brand-700 decoration-2 dark:decoration-brand-300" : ""}>{fib.slice(0, shown)}</span>
        {!done && <span aria-hidden="true" className="ml-0.5 inline-block h-5 w-0.5 translate-y-0.5 bg-brand-700 motion-safe:animate-pulse dark:bg-brand-300" />}
      </p>
      {checked ? (
        <div role="status" className="mt-3 flex gap-3 rounded-2xl bg-zinc-100 px-4 py-3 text-sm leading-6 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
          <Icon name="search" size={18} className="mt-0.5 shrink-0 text-brand-700 dark:text-brand-300" />
          <span>
            <b className="font-semibold">Confident. Wrong.</b> It is {FIBS[at].fact} Models write what sounds likely, not what has been checked.
          </span>
        </div>
      ) : (
        <button
          type="button"
          disabled={!done}
          onClick={() => setChecked(true)}
          className="mt-3 rounded-full bg-brand-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-800 disabled:opacity-50 dark:bg-brand-300 dark:text-brand-950 dark:hover:bg-brand-200"
        >
          Check it
        </button>
      )}
      <Link href="/stop/catching-hallucinations" prefetch={false} className="mt-4 inline-block text-sm font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
        Learn the ways to catch a made-up answer
      </Link>
    </div>
  );
}
