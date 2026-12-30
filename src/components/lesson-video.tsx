"use client";

import { useState } from "react";

/**
 * AQ-10: the lesson's explainer video with a branded start screen: the title, the length and one big play button. Only a
 * tap swaps in the real player (it then starts at once), so the page loads no video until asked.
 * VC-2: the start screen is drawn here, on the notebook's grid paper, and not the poster picture: the pictures carry an
 * internal level code ("level B1"), and this one says the level in words. The poster still fills the player's first moment.
 */
export function LessonVideo({ url, poster, title, level, minutes, captions }: { url: string; poster?: string; title: string; /** In words: "Beginner 1". */ level: string; minutes: number; captions?: string }) {
  const [playing, setPlaying] = useState(false);
  const frame = "relative aspect-video w-full overflow-hidden rounded-2xl";

  if (playing)
    return (
      // VID-3: watching only. No download in the player's menu or on right-click; the terms say the same.
      <video src={url} poster={poster} autoPlay controls controlsList="nodownload" onContextMenu={(e) => e.preventDefault()} playsInline preload="metadata" className={`${frame} block bg-brand-950 accent-brand-500`} aria-label={`Explainer video: ${title}`}>
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        Your browser cannot play this video.
      </video>
    );

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      className={`${frame} nb-grid group flex flex-col justify-between bg-white p-4 text-left ring-1 ring-zinc-900/10 ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:p-7 dark:bg-zinc-900 dark:ring-white/10`}
    >
      {/* The button's name comes from its text, so what it shows is part of what it is called (WCAG 2.5.3):
          "Play the video: <title>, 4 min". */}
      <span className="sr-only">Play the video: </span>
      <span className="block">
        <span aria-hidden="true" className="flex items-center gap-2 font-mono text-xs text-brand-800 lowercase md:text-sm dark:text-brand-300">
          <span className="nb-rule" />
          explainer · {level}
        </span>
        <span className="mt-2 line-clamp-2 max-w-[26ch] font-display text-xl leading-tight font-extrabold tracking-[-0.02em] text-zinc-950 sm:text-3xl md:mt-3 md:line-clamp-3 md:text-4xl dark:text-white">{title}</span>
        <span className="sr-only">, </span>
      </span>
      <span className="flex items-center gap-3">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-brand-800 text-white transition-transform duration-150 group-hover:scale-105 group-active:scale-[0.97] motion-reduce:transition-none md:size-16 dark:bg-brand-300 dark:text-brand-950">
          <svg viewBox="0 0 28 28" className="ml-0.5 size-6 md:size-7" fill="currentColor">
            <path d="M8 4.5v19a1 1 0 0 0 1.5.86l16-9.5a1 1 0 0 0 0-1.72l-16-9.5A1 1 0 0 0 8 4.5Z" />
          </svg>
        </span>
        <span className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">{minutes} min</span>
      </span>
    </button>
  );
}
