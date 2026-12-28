// LF-1: the four answers to "How did this lesson feel?". The same ids are checked by the database.
export const FEELINGS = [
  { id: "loved", label: "Loved it" },
  { id: "fine", label: "It was fine" },
  { id: "lost", label: "Lost me" },
  { id: "too_much", label: "Too much" },
] as const;
export type Feeling = (typeof FEELINGS)[number]["id"];
export const FEELING_IDS = FEELINGS.map((f) => f.id) as [Feeling, ...Feeling[]];
export const isFeeling = (v: unknown): v is Feeling => (FEELING_IDS as unknown[]).includes(v);
