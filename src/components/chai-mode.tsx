"use client";

import { useEffect, useState } from "react";

/**
 * FUN-4 (2026-12-06): an easter egg. Typing "chai" anywhere outside a text field warms the accent colours for a
 * minute (html[data-chai] in globals.css). Nothing is stored or sent.
 */
export function ChaiMode() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let typed = "";
    let off: number | undefined;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable='true']") || e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-4);
      if (typed !== "chai") return;
      document.documentElement.dataset.chai = "";
      setOn(true);
      window.clearTimeout(off);
      off = window.setTimeout(() => {
        delete document.documentElement.dataset.chai;
        setOn(false);
      }, 60_000);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(off);
    };
  }, []);
  return (
    <p role="status" className={on ? "pointer-events-none fixed bottom-4 left-4 z-[60] rounded-full bg-brand-800 px-4 py-2 text-sm text-white shadow-sm" : "sr-only"}>
      {on ? "Chai break: warm colours for a minute." : ""}
    </p>
  );
}
