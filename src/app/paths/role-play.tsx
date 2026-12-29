"use client";

import { useEffect } from "react";

/** Shows a role's drawing finished or not. The finishing parts play as they appear (globals.css, .iso-win). */
const finish = (scene: Element, done: boolean) => scene.toggleAttribute("data-done", done);

/**
 * HD-13: each role's drawing finishes itself as it scrolls into view, and again under the pointer. The server sends every
 * drawing finished, so those on screen at load play once with the page (CSS alone), and nothing is missing without
 * JavaScript or with reduced motion.
 */
export function RolePlay() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scenes = [...document.querySelectorAll("main li [data-scene]")];
    const waiting = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.intersectionRatio >= 0.6) {
            finish(e.target, true);
            io.unobserve(e.target);
          } else if (!e.isIntersecting && !waiting.has(e.target)) {
            waiting.add(e.target);
            finish(e.target, false);
          }
        }
      },
      { threshold: [0, 0.6] },
    );
    const stop = new AbortController();
    for (const s of scenes) {
      io.observe(s);
      s.closest("a")?.addEventListener(
        "pointerenter",
        (e) => {
          if (e.pointerType !== "mouse") return;
          finish(s, false);
          void s.getBoundingClientRect(); // so the same parts can play again
          finish(s, true);
        },
        { signal: stop.signal },
      );
    }
    return () => {
      io.disconnect();
      stop.abort();
      for (const s of scenes) finish(s, true);
    };
  }, []);
  return null;
}
