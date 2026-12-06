/**
 * FUN-1 (2026-12-05, owner: the site looks serious, add subtle fun): jargon in plain words, as small stickers under
 * the hero. FUN-2: a sideways one-row strip on phones (one line of height, so the home page keeps its length cap at
 * 360 px); from 768 px they wrap, tilt a little, wear a dashed die-cut edge, and straighten on hover. Nothing
 * tilts or moves under reduced motion.
 */
const JARGON: { term: string; plain: string; tilt: string; dark?: boolean }[] = [
  { term: "token", plain: "a Scrabble tile for AI", tilt: "md:motion-safe:-rotate-2" },
  { term: "embedding", plain: "a map of meaning", tilt: "md:motion-safe:rotate-1" },
  { term: "RAG", plain: "an open-book exam for the model", tilt: "md:motion-safe:-rotate-1", dark: true },
  { term: "agent", plain: "a model with a to-do list", tilt: "md:motion-safe:rotate-2" },
];

export function JargonChips() {
  return (
    <div
      role="region"
      aria-label="Jargon in plain words"
      tabIndex={0}
      className="-mx-4 mt-3 snap-x scroll-px-4 md:scroll-px-0 snap-mandatory overflow-x-auto px-4 pb-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 md:mx-0 md:mt-8 md:overflow-visible md:px-0 md:pb-0"
    >
      <p className="sr-only text-sm font-medium text-zinc-700 md:not-sr-only dark:text-zinc-300">Jargon, in plain words</p>
      <ul className="flex gap-3 md:mt-3 md:flex-wrap">
        {JARGON.map((j) => (
          <li
            key={j.term}
            className={`shrink-0 snap-start rounded-2xl border px-3.5 py-1.5 text-sm md:py-2 whitespace-nowrap shadow-sm transition-transform duration-150 motion-safe:md:hover:-translate-y-0.5 motion-safe:md:hover:rotate-0 md:whitespace-normal md:outline-2 md:outline-offset-2 md:outline-dashed md:outline-brand-300 dark:md:outline-brand-700 ${j.tilt} ${
              j.dark
                ? "border-brand-800 bg-brand-800 text-white dark:border-brand-700 dark:bg-brand-800"
                : "border-zinc-200 bg-white text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
            }`}
          >
            <b className={`font-semibold ${j.dark ? "text-brand-300" : "text-brand-800 dark:text-brand-300"}`}>{j.term}</b> <span aria-hidden="true">·</span> {j.plain}
          </li>
        ))}
      </ul>
    </div>
  );
}
