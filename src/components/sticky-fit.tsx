"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";

/**
 * AQ-10: a side column that stays in view while it fits, with no scrollbar of its own. When it grows taller than the
 * window it stops being sticky and scrolls with the page instead (owner design review, 2026-12-18: no inner scrollbars).
 * `top` is the sticky offset in pixels and must match the `top-*` class passed in `className`.
 */
export function StickyFit({ className, top, children }: { className: string; top: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [fits, setFits] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setFits(el.offsetHeight + top <= window.innerHeight);
    const observer = new ResizeObserver(check);
    observer.observe(el);
    window.addEventListener("resize", check);
    check();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [top]);
  return (
    <div ref={ref} data-sticky={fits ? "on" : "off"} className={`${className} ${fits ? "sticky" : ""}`}>
      {children}
    </div>
  );
}
