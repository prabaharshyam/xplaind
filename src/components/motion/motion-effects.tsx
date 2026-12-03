"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * MO-3: tilts any element marked data-tilt a few degrees toward the pointer, and (MO-7) moves a
 * soft light across it. One listener
 * for the whole site, so server components only add the attribute. Off for touch screens
 * and reduced motion (the CSS ignores the angles there too).
 */
export function MotionEffects() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    let current: HTMLElement | null = null;
    let frame = 0;
    const reset = (el: HTMLElement) => {
      el.style.removeProperty("--tilt-x");
      el.style.removeProperty("--tilt-y");
      el.style.removeProperty("--spot-x");
      el.style.removeProperty("--spot-y");
      el.removeAttribute("data-tilting");
    };
    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt]") ?? null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const max = Number(el.dataset.tilt) || 6;
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--tilt-x", `${(-y * max).toFixed(2)}deg`);
        el.style.setProperty("--tilt-y", `${(x * max).toFixed(2)}deg`);
        el.style.setProperty("--spot-x", `${((x + 0.5) * 100).toFixed(1)}%`);
        el.style.setProperty("--spot-y", `${((y + 0.5) * 100).toFixed(1)}%`);
        el.setAttribute("data-tilting", "");
      });
    };
    const onLeave = () => {
      if (current) reset(current);
      current = null;
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);
  return null;
}

/** MO-1: replays the page's rise-in each time the route changes (not on the first load). */
export function PageEnter() {
  const pathname = usePathname();
  const first = useRef(true);
  // MO-8: images still loading fade in when they arrive (Applied Compute), instead of painting in strips.
  // The priority images of a page's first screen are left alone, so they paint as early as they can.
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const img of document.querySelectorAll<HTMLImageElement>('main img:not([fetchpriority="high"])')) {
      if (img.complete) continue;
      img.setAttribute("data-loading", "");
      const done = () => img.removeAttribute("data-loading");
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", done, { once: true });
    }
  }, [pathname]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = document.getElementById("page");
    if (!el) return;
    // The home page runs its own intro, and a transform on the page container would trap the
    // road's fixed layer (MO-6) inside it, so it skips this one.
    if (el.querySelector(".journey-sky")) return;
    el.classList.remove("lx-enter");
    void el.offsetWidth; // restart the animation
    el.classList.add("lx-enter");
    // Cards inside run their own animations; only the page's own end counts.
    const done = (e: AnimationEvent) => {
      if (e.target === el) el.classList.remove("lx-enter");
    };
    el.addEventListener("animationend", done);
    return () => el.removeEventListener("animationend", done);
  }, [pathname]);
  return null;
}
