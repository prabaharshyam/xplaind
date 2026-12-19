"use client";

import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { pressItem, textLink } from "@/components/ui";
import { labelLang } from "@/lib/label-lang";
import type { HeroSample } from "@/lib/home/hero-samples";

/** Tamil and Hindi script sit taller than Latin, so they get a little more line height. */
const tallScript = (lang: string) => lang === "ta" || lang === "hi";

/**
 * AQ-6 (2026-12-19, owner, MARKET = india-first): the hero says who Xplaind is for by showing it. Five language chips
 * (a radio group: arrow keys move the choice, one tab stop) swap the first lesson's quick answer in place, with a link to
 * that lesson in that language. The text swaps at once; under motion-safe the card only nudges 4 px. On phones the
 * chips scroll sideways with no scrollbar and a soft fade at the right edge.
 */
export function HeroLanguages({ samples }: { samples: HeroSample[] }) {
  const [at, setAt] = useState(0);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  if (samples.length < 2) return null;
  const s = samples[at] ?? samples[0];

  const choose = (i: number) => {
    const next = (i + samples.length) % samples.length;
    setAt(next);
    chips.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) choose(at + step);
    else if (e.key === "Home") choose(0);
    else if (e.key === "End") choose(samples.length - 1);
    else return;
    e.preventDefault();
  };

  return (
    // No data-hero-fade: the entrance fade animates opacity, and this block is reading text (docs/brand.md, Motion).
    <div data-hero-languages className="mt-8">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Read the first lesson in
      </p>
      <div
        role="radiogroup"
        aria-label="Lesson language"
        onKeyDown={onKey}
        className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 py-1 [mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:[mask-image:none] [&::-webkit-scrollbar]:hidden"
      >
        {samples.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => {
              chips.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={i === at}
            tabIndex={i === at ? 0 : -1}
            lang={labelLang(x.htmlLang)}
            onClick={() => setAt(i)}
            className={`inline-flex h-11 shrink-0 items-center rounded-full px-4 text-[15px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:focus-visible:outline-brand-300 ${
              i === at
                ? "bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950"
                : `bg-white text-zinc-800 ring-1 ring-zinc-200 hover:ring-zinc-300 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700 dark:hover:ring-zinc-600 ${pressItem}`
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>
      {/* Re-keyed on each choice, so the 4 px nudge plays again; the words themselves never fade. */}
      <div key={s.id} className="mt-3 max-w-2xl rounded-2xl bg-white p-5 ring-1 ring-zinc-200 motion-safe:animate-[xp-card-nudge_150ms_ease-out] dark:bg-zinc-900 dark:ring-zinc-800">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">What is AI? · the quick answer</p>
        <p lang={s.htmlLang} className={`mt-2 text-[18px] text-zinc-900 dark:text-zinc-100 ${tallScript(s.htmlLang) ? "leading-[32px]" : "leading-[30px]"}`}>
          {s.text}
        </p>
        <Link href={s.href} hrefLang={s.htmlLang} className={`mt-3 inline-flex min-h-11 items-center font-medium ${textLink}`}>
          Read this lesson <span aria-hidden="true">&nbsp;→</span>
        </Link>
      </div>
    </div>
  );
}
