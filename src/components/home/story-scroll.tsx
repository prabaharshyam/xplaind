"use client";

import Link from "next/link";
import { cloneElement, isValidElement, type ReactElement, type ReactNode, useEffect, useRef, useState } from "react";
import type { DeckCard } from "./feature-deck";

/**
 * MO-9 (owner, 2026-12-03, from Wispr Flow's sticky step list): on wide screens the home page's features are one story
 * told as you scroll. The steps sit on the left; an app window on the right stays in place and changes to the step you are
 * reading, and a line on the left fills as you go. Phones keep the swipeable deck (FeatureDeck), which is shorter.
 */
export function StoryScroll({ cards, screens = {} }: { cards: DeckCard[]; screens?: Record<string, ReactNode> }) {
  // AQ-2: the screen in front and the one leaving change in the same update, so their fades start on the same frame
  // and the new screen only appears once the old one has gone.
  const [view, setView] = useState<{ active: number; leaving: number | null }>({ active: 0, leaving: null });
  const { active, leaving } = view;
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  useEffect(() => {
    if (leaving === null) return;
    const t = window.setTimeout(() => setView((v) => ({ ...v, leaving: null })), 400);
    return () => window.clearTimeout(t);
  }, [active, leaving]);

  useEffect(() => {
    // The step crossing the middle of the screen is the one being read.
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const i = Number((e.target as HTMLElement).dataset.step);
          setView((v) => (v.active === i ? v : { active: i, leaving: v.active }));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const s of steps.current) if (s) io.observe(s);
    return () => io.disconnect();
  }, []);

  const n = cards.length;
  return (
    <div data-story className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-16 lg:gap-24">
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
        {/* AQ-2: real screenshots of the product, each in its own frame, in a calm panel that stays in place. */}
        {/* The screens are taller than the panel, so they start at its top and its lower edge crops them, like a
            device rising from the bottom of a picture; nothing is faded. */}
        <div aria-hidden="true" className="sticky top-28 flex aspect-[16/11] max-w-[40rem] items-start justify-center overflow-hidden rounded-3xl bg-zinc-100 p-8 pb-0 dark:bg-zinc-900/60">
          <div className="grid w-full justify-items-center [&>*]:[grid-area:1/1]">
            {cards.map((c, i) => (
              <div key={c.id} data-front={i === active ? "" : undefined} data-leaving={i === leaving ? "" : undefined} className="story-screen w-full">
                {/* A screen of its own is told whether it is in front, so anything moving in it only runs there. */}
                {isValidElement(screens[c.id]) ? cloneElement(screens[c.id] as ReactElement<{ active?: boolean }>, { active: i === active }) : c.visual}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
