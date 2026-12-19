"use client";

import { useEffect, useState } from "react";

/** FM-1: the key that keeps focus mode on across lessons on this device. Read before paint by FOCUS_SCRIPT. */
export const FOCUS_KEY = "xp-focus";

/** Turns focus mode on or off on this page and remembers the choice on this device. */
function apply(next: boolean) {
  const html = document.documentElement;
  if (next) html.dataset.focus = "on";
  else delete html.dataset.focus;
  try {
    if (next) localStorage.setItem(FOCUS_KEY, "1");
    else localStorage.removeItem(FOCUS_KEY);
  } catch {
    /* private mode: it still works for this page */
  }
}

/** FM-2: the lesson block the reader is looking at (a third of the way down the screen), and where it sits now. */
function readingAnchor(): { el: Element; top: number } | null {
  const column = document.querySelector(".lesson-main");
  if (!column) return null;
  const y = window.innerHeight / 3;
  let best: Element | null = null;
  for (const el of column.querySelectorAll("h2, h3, p, li, pre, figure, table, blockquote")) {
    const r = el.getBoundingClientRect();
    if (r.height === 0) continue;
    if (r.bottom >= y) { best = el; break; }
  }
  return best ? { el: best, top: best.getBoundingClientRect().top } : null;
}

/** FM-2: put that block back where it was, so the text the reader is on does not jump when the layout changes. */
function restore(anchor: ReturnType<typeof readingAnchor>) {
  if (!anchor || !anchor.el.isConnected) return;
  const moved = anchor.el.getBoundingClientRect().top - anchor.top;
  if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: "instant" });
}

// FM-2 timings: a soft fade out, the switch while nothing is visible, a slightly slower fade back (globals.css).
const FADE_OUT_MS = 180;
const FADE_IN_MS = 320;
let timers: number[] = [];

/**
 * FM-2 (2026-12-18, owner: "make the transition smooth and give a calm experience"): rather than the page snapping to a
 * new layout, the lesson and the parts that leave fade out, the layout changes while they are hidden, the reader's
 * place is kept, and everything fades back in. The bar with the switch never fades. Reduced motion: an instant switch,
 * still keeping the place.
 */
function switchCalmly(next: boolean) {
  const html = document.documentElement;
  timers.forEach(clearTimeout);
  timers = [];
  const anchor = readingAnchor();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    delete html.dataset.focusFade;
    apply(next);
    restore(anchor);
    return;
  }
  html.dataset.focusFade = "out";
  timers.push(
    window.setTimeout(() => {
      apply(next);
      void html.offsetHeight; // lay out the new page while it is still faded, so parts that reappear start hidden
      restore(anchor);
      html.dataset.focusFade = "in";
      timers.push(window.setTimeout(() => delete html.dataset.focusFade, FADE_IN_MS + 40));
    }, FADE_OUT_MS),
  );
}

/**
 * FM-1 (2026-12-14, owner, after the AWS documentation's focus mode): a switch on the lesson page that leaves only the
 * lesson: the menu bar, app rail, "On this page", the videos panel, the header art and the footer step aside
 * (globals.css, html[data-focus]). The switch lives in the lesson bar, which stays in both modes, so it never moves
 * (owner, 2026-12-14: "should be at the same place before and after toggling"); Learning, Done and Next stay too.
 * It is remembered on this device and applies to lesson pages only.
 * FM-3 (2026-12-18, owner: "We don't need Focus mode in mobile view, as this doesn't make any difference"): below the
 * lg breakpoint, where the side panels are already gone, the switch is hidden and the focus styles do not apply.
 */
export function FocusMode() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setOn(html.dataset.focus === "on");
    // The pre-paint script has already set the attribute from the stored choice; read it, and keep it off other pages.
    // Storage can be blocked (private mode, strict settings); then focus mode just starts off.
    try {
      if (localStorage.getItem(FOCUS_KEY) === "1") html.dataset.focus = "on";
    } catch {
      /* stays off */
    }
    sync();
    return () => {
      timers.forEach(clearTimeout);
      timers = [];
      delete html.dataset.focus;
      delete html.dataset.focusFade;
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) {
        switchCalmly(false);
        setOn(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);

  const toggle = (next: boolean) => {
    switchCalmly(next);
    setOn(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label="Focus mode"
      onClick={() => toggle(!on)}
      title={on ? "Leave focus mode (Esc)" : "Focus mode: hide everything but the lesson"}
      className="focus-toggle hidden min-h-11 shrink-0 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-900/5 focus-visible:outline-2 focus-visible:outline-brand-700 lg:flex dark:text-zinc-100 dark:hover:bg-white/10"
    >
      <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ease-out ${on ? "bg-brand-800 dark:bg-brand-300" : "bg-zinc-300 dark:bg-zinc-600"}`}>
        <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${on ? "translate-x-4" : ""}`} />
      </span>
      <span>Focus</span>
    </button>
  );
}
