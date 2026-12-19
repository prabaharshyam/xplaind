"use client";

import { useState } from "react";

/**
 * AQ-10: the lesson's explainer video with a branded start screen: the poster, the title and the length, and one big
 * play button. Only a tap swaps in the real player (it then starts at once), so the page loads no video until asked.
 */
export function LessonVideo({ url, poster, title, minutes, captions }: { url: string; poster?: string; title: string; minutes: number; captions?: string }) {
  const [playing, setPlaying] = useState(false);
  const frame = "relative block aspect-video w-full overflow-hidden rounded-2xl bg-brand-950";

  if (playing)
    return (
      <video src={url} poster={poster} autoPlay controls playsInline preload="metadata" className={`${frame} accent-brand-500`} aria-label={`Explainer video: ${title}`}>
        {captions && <track kind="captions" src={captions} srcLang="en" label="English" default />}
        <a href={url}>Download the video</a>
      </video>
    );

  return (
    <button type="button" onClick={() => setPlaying(true)} className={`${frame} group text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}>
      {/* The button's name comes from its text, so what it shows is part of what it is called (WCAG 2.5.3):
          "Play the video: <title>, 4 min". */}
      <span className="sr-only">Play the video: {poster && `${title}, `}</span>
      {poster && (
        // A plain img: posters are pre-sized files on Blob, and next/image would send them through paid optimisation.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" className="absolute inset-0 size-full object-cover" />
      )}
      {/* The scrim sits on the picture only, so the white chip always reads (WCAG 1.4.3). */}
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-b from-transparent to-brand-950/85" />
      {/* The posters already carry the lesson title in the display face, so the title is drawn here only when there is
          no poster; the play button sits in the corner, clear of the poster's own title. */}
      <span className="absolute inset-x-0 bottom-0 flex flex-col items-start gap-3 p-4 md:p-6">
        {!poster && (
          <span className="line-clamp-2 font-display text-xl leading-tight font-bold text-white md:text-[1.625rem]">
            {title}
            <span className="sr-only">, </span>
          </span>
        )}
        <span className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-14 place-items-center rounded-full bg-white text-brand-950 shadow-lg transition-transform duration-150 group-hover:scale-105 group-active:scale-[0.97] motion-reduce:transition-none md:size-18">
            <svg viewBox="0 0 28 28" className="ml-0.5 size-6 md:size-7" fill="currentColor">
              <path d="M8 4.5v19a1 1 0 0 0 1.5.86l16-9.5a1 1 0 0 0 0-1.72l-16-9.5A1 1 0 0 0 8 4.5Z" />
            </svg>
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-sm text-white">
            {minutes} min
          </span>
        </span>
      </span>
    </button>
  );
}
