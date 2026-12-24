export const DIFFICULTY_LABEL = { starter: "Starter", intermediate: "Intermediate", advanced: "Advanced" } as const;
export type Difficulty = keyof typeof DIFFICULTY_LABEL;
/** UX-28: the difficulty tag's colours (colour on data, from the brand families). */
export const DIFFICULTY_TAG: Record<Difficulty, string> = {
  starter: "bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200",
  intermediate: "bg-sky-50 text-sky-900 dark:bg-sky-950/60 dark:text-sky-200",
  advanced: "bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200",
};
const ORDER = Object.keys(DIFFICULTY_LABEL) as Difficulty[];
/** Starters first, and inside a difficulty the shortest first (VC-2), so a newcomer's first card is a 3-hour project. */
export const byDifficulty = (a: { difficulty: Difficulty; hours: number }, b: { difficulty: Difficulty; hours: number }): number =>
  ORDER.indexOf(a.difficulty) - ORDER.indexOf(b.difficulty) || a.hours - b.hours;
