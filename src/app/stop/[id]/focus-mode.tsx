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

/**
 * FM-1 (2026-12-14, owner, after the AWS documentation's focus mode): a switch on the lesson page that leaves only the
 * lesson: the menu bar, app rail, "On this page", the videos panel, the header art and the footer step aside
 * (globals.css, html[data-focus]). The switch lives in the lesson bar, which stays in both modes, so it never moves
 * (owner, 2026-12-14: "should be at the same place before and after toggling"); Learning, Done and Next stay too.
 * It is remembered on this device and applies to lesson pages only.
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
      delete html.dataset.focus;
    };
  }, []);

  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) {
        apply(false);
        setOn(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on]);

  const toggle = (next: boolean) => {
    apply(next);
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
      className="focus-toggle flex min-h-11 shrink-0 items-center gap-2 rounded-full px-1 text-sm font-medium text-zinc-800 hover:bg-zinc-900/5 focus-visible:outline-2 focus-visible:outline-brand-700 sm:px-2.5 dark:text-zinc-100 dark:hover:bg-white/10"
    >
      <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-brand-800 dark:bg-brand-300" : "bg-zinc-300 dark:bg-zinc-600"}`}>
        <span className={`absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow-sm transition-transform motion-reduce:transition-none ${on ? "translate-x-4" : ""}`} />
      </span>
      <span className="hidden sm:inline">Focus</span>
    </button>
  );
}
