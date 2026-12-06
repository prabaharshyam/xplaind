"use client";

import { useEffect } from "react";

/**
 * A short, quiet moment and a toast. FUN-4 (2026-12-06, owner: "implement all the recommendations"): no confetti. A
 * teal ring closes, the tick draws itself and a brass ring settles (brass marks what a learner earns, BR-10), with
 * one dry line under the message. Under reduced motion the badge shows its final frame. The toast is announced.
 */
export function Celebrate({ message, line, onDone }: { message: string; line?: string; onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 4500);
    return () => window.clearTimeout(t);
  }, [onDone]);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
      <div role="status" className="xp-glass-strong flex items-center gap-3 rounded-3xl py-3 pr-5 pl-3 text-zinc-900 dark:text-white">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true" className="xp-pass shrink-0">
          <circle cx="20" cy="20" r="17" stroke="#D9B26A" strokeWidth="2" className="xp-pass-brass" />
          <circle cx="20" cy="20" r="13" fill="#0E4A50" />
          <circle cx="20" cy="20" r="13" stroke="#7FD1C7" strokeWidth="2.5" pathLength="1" className="xp-pass-ring" transform="rotate(-90 20 20)" />
          <path d="M14 20.5l4 4 8-9" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" className="xp-pass-tick" />
        </svg>
        <span>
          <span className="block font-medium">{message}</span>
          {line && <span className="block text-sm text-zinc-700 dark:text-zinc-300">{line}</span>}
        </span>
      </div>
    </div>
  );
}
