import type { CSSProperties } from "react";

/**
 * MO-9 (owner, 2026-12-03, from Wispr Flow's nav): on hover the label's letters roll up one after another and the same
 * letters roll in from below. Each letter carries its copy as a text shadow, so there is no duplicate text on screen.
 * Letters in their own boxes are read out one by one ("L e a r n"), so screen readers get the plain label from a hidden
 * copy and the letters are hidden from them. Mouse only; still under reduced motion (globals.css, .xp-roll).
 */
export function Roll({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="xp-roll">
        {[...text].map((ch, i) => (
          <span key={i} style={{ "--i": i } as CSSProperties}>
            {ch}
          </span>
        ))}
      </span>
    </>
  );
}
