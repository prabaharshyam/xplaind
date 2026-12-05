/**
 * FUN-1 (2026-12-05, owner: the site looks serious, add subtle fun): jargon in plain words, as small tilted
 * stickers under the hero. Hidden on phones (the home page there has a length cap), and still under reduced
 * motion; the tilt straightens on hover.
 */
const JARGON: { term: string; plain: string; tilt: string }[] = [
  { term: "token", plain: "a Scrabble tile for AI", tilt: "md:motion-safe:-rotate-2" },
  { term: "embedding", plain: "a map of meaning", tilt: "md:motion-safe:rotate-1" },
  { term: "RAG", plain: "an open-book exam for the model", tilt: "md:motion-safe:-rotate-1" },
  { term: "agent", plain: "a model with a to-do list", tilt: "md:motion-safe:rotate-2" },
];

export function JargonChips() {
  return (
    <div className="mt-8 hidden md:block">
      <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Jargon, in plain words</p>
      <ul className="mt-3 flex flex-wrap gap-3">
        {JARGON.map((j) => (
          <li
            key={j.term}
            className={`rounded-2xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-800 shadow-sm transition-transform duration-150 motion-safe:md:hover:-translate-y-0.5 motion-safe:md:hover:rotate-0 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 ${j.tilt}`}
          >
            <b className="font-semibold text-brand-800 dark:text-brand-300">{j.term}</b> <span aria-hidden="true">·</span> {j.plain}
          </li>
        ))}
      </ul>
    </div>
  );
}
