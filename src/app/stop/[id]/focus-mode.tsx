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
 * (globals.css, html[data-focus]). The lesson bar with Learning, Done and Next stays, so the learner can keep going.
 * It is remembered on this device and applies to lesson pages only.
 */
export function FocusMode() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    const sync = () => setOn(html.dataset.focus === "on");
    // The pre-paint script has already set the attribute from the stored choice; read it, and keep it off other pages.
    if (localStorage.getItem(FOCUS_KEY) === "1") html.dataset.focus = "on";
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
      onClick={() => toggle(!on)}
      title={on ? "Leave focus mode (Esc)" : "Hide everything but the lesson"}
      className="focus-toggle inline-flex min-h-11 items-center gap-2 rounded-full bg-black/35 py-1 pr-3.5 pl-2 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span aria-hidden="true" className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-white" : "bg-white/35"}`}>
        <span className={`absolute top-0.5 left-0.5 size-4 rounded-full transition-transform motion-reduce:transition-none ${on ? "translate-x-4 bg-brand-800" : "bg-white"}`} />
      </span>
      Focus mode
    </button>
  );
}
