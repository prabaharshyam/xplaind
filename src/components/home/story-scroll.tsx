"use client";

import Link from "next/link";
import { cloneElement, isValidElement, type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import type { DeckCard } from "./feature-deck";

/**
 * MO-9 (owner, 2026-12-03, from Wispr Flow's sticky step list): on wide screens the home page's features are one story
 * told as you scroll. The steps sit on the left; an app window on the right stays in place and changes to the step you are
 * reading, and a line on the left fills as you go. Phones keep the swipeable deck (FeatureDeck), which is shorter.
 */
export function StoryScroll({ cards, screens = {}, urls = {} }: { cards: DeckCard[]; screens?: Record<string, ReactNode>; urls?: Record<string, string> }) {
  const [active, setActive] = useState(0);
  const steps = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    // The step crossing the middle of the screen is the one being read.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const s of steps.current) if (s) io.observe(s);
    return () => io.disconnect();
  }, []);

  const n = cards.length;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-16 lg:gap-24">
      <div className="relative">
        <span aria-hidden="true" className="absolute top-0 bottom-0 left-0 w-px bg-zinc-200 dark:bg-zinc-800" />
        <span
          aria-hidden="true"
          style={{ transform: `scaleY(${(active + 1) / n})` }}
          className="absolute top-0 bottom-0 left-0 w-px origin-top bg-zinc-950 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:bg-white"
        />
        <ol>
          {cards.map((c, i) => {
            const on = i === active;
            return (
              <li
                key={c.id}
                ref={(el) => {
                  steps.current[i] = el;
                }}
                data-step={i}
                className="flex min-h-[62vh] flex-col justify-center py-10 pl-10 first:min-h-[48vh] first:justify-start first:pt-2 last:min-h-[56vh]"
              >
                <p className={`flex items-center gap-3 text-sm font-medium transition-colors duration-500 ${on ? "text-brand-800 dark:text-brand-300" : "text-zinc-600 dark:text-zinc-400"}`}>
                  {c.eyebrow}
                </p>
                <h3 className={`mt-3 text-3xl leading-tight font-semibold tracking-tight transition-colors duration-500 lg:text-4xl ${on ? "text-zinc-950 dark:text-white" : "text-zinc-500 dark:text-zinc-400"}`}>{c.title}</h3>
                <p className={`mt-4 max-w-md text-lg leading-8 transition-colors duration-500 ${on ? "text-zinc-700 dark:text-zinc-300" : "text-zinc-500 dark:text-zinc-400"}`}>{c.text}</p>
                <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Link href={c.cta.href} className="xp-go inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
                    {c.cta.label}
                  </Link>
                  {c.more && (
                    <Link href={c.more.href} className="inline-flex min-h-11 items-center text-zinc-700 underline underline-offset-4 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white">
                      {c.more.label}
                    </Link>
                  )}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="relative">
        <div aria-hidden="true" className="sticky top-28 rounded-3xl bg-zinc-100 p-6 lg:p-8 dark:bg-zinc-900/60">
          <div className="overflow-clip rounded-2xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5 dark:bg-zinc-900 dark:ring-white/10">
            <div className="flex items-center gap-1.5 border-b border-zinc-100 px-4 py-2.5 dark:border-zinc-800">
              <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="size-2.5 rounded-full bg-zinc-300 dark:bg-zinc-700" />
              <span className="ml-3 flex-1 truncate rounded-full bg-zinc-100 px-3 py-0.5 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                xplaind.app{urls[cards[active].id] ?? cards[active].cta.href}
              </span>
            </div>
            {/* HD-3 (2026-12-05): the screens were drawn for a phone-width card, so in this wide window their text was 11 to 13 px.
                zoom (not a transform) lays them out larger, so the type stays sharp. */}
            <div className="grid min-h-[22rem] place-items-center p-6 [&>*]:[grid-area:1/1] lg:[zoom:1.2] xl:[zoom:1.3]">
              {cards.map((c, i) => (
                <div
                  key={c.id}
                  data-front={i === active ? "" : undefined}
                  className={`story-screen w-full transition-[opacity,translate,scale] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    i === active ? "translate-y-0 scale-100 opacity-100" : `pointer-events-none scale-[0.98] opacity-0 ${i < active ? "-translate-y-3" : "translate-y-3"}`
                  }`}
                >
                  {/* A screen of its own (the self-running report) is told whether it is in front, so it only runs there. */}
                  {isValidElement(screens[c.id]) ? cloneElement(screens[c.id] as ReactElement<{ active?: boolean }>, { active: i === active }) : c.visual}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
