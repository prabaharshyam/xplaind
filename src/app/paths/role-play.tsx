"use client";

import { useEffect, useState } from "react";
import { useMotionOk } from "@/components/figure/parts";
import { quietButton } from "@/components/ui";

/** How long a scene shows the problem, and then the job being done, before it tells the story again. */
const PROBLEM = 1800;
const DONE = 6200;

/** Tells one scene's story again and again until the returned function stops it, finished and still. */
function tell(scene: Element, wait: number) {
  let timer: ReturnType<typeof setTimeout>;
  const show = (done: boolean) => {
    scene.toggleAttribute("data-done", done);
    timer = setTimeout(() => show(!done), done ? DONE : PROBLEM);
  };
  timer = setTimeout(() => show(false), wait);
  scene.toggleAttribute("data-live", true);
  return () => {
    clearTimeout(timer);
    scene.toggleAttribute("data-done", true);
    scene.toggleAttribute("data-live", false);
  };
}

/**
 * HD-13 (owner, 2026-12-30: "so everything was a still images?"): every role's scene keeps telling its story while it is on
 * screen, and rests when it is not. One button stops them all (WCAG 2.2.2). With reduced motion they wait for that button.
 * The server sends every scene finished, so nothing is missing without JavaScript.
 */
export function RolePlay() {
  const motionOk = useMotionOk();
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? motionOk;

  useEffect(() => {
    if (!playing) return;
    const stops = new Map<Element, () => void>();
    const scenes = [...document.querySelectorAll("main li [data-scene]")];
    const io = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting && !stops.has(target)) stops.set(target, tell(target, (scenes.indexOf(target) % 3) * 500));
          if (!isIntersecting) {
            stops.get(target)?.();
            stops.delete(target);
          }
        }
      },
      { threshold: 0.3 },
    );
    for (const s of scenes) io.observe(s);
    return () => {
      io.disconnect();
      for (const stop of stops.values()) stop();
    };
  }, [playing]);

  return (
    <div className="mb-3 flex justify-end">
      <button type="button" className={quietButton} onClick={() => setChoice(!playing)}>
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 fill-current">{playing ? <path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" /> : <path d="M4 2.5v11l9-5.5z" />}</svg>
        {playing ? "Pause animations" : "Play animations"}
      </button>
    </div>
  );
}
