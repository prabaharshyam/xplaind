// EX-4: the best stars a learner won on each practice piece, kept on the device (`xplaind.practice.v1`),
// like lesson parts. Pure: no storage, no React.

export type PracticeKind = "drill" | "lab" | "paper" | "mission";
export type SavedStars = { version: 1; best: Record<string, number> };

export const EMPTY_STARS: SavedStars = { version: 1, best: {} };
export const PRACTICE_STORE = "xplaind.practice.v1";
const KEY = /^(drill|lab|paper|mission):[a-z0-9-]{1,80}$/;

export const starKey = (kind: PracticeKind, id: string) => `${kind}:${id}`;

export function parseStars(raw: string | null): SavedStars {
  if (!raw) return EMPTY_STARS;
  try {
    const v = JSON.parse(raw) as Partial<SavedStars>;
    if (!v || v.version !== 1 || typeof v.best !== "object" || v.best === null) return EMPTY_STARS;
    const best = Object.fromEntries(Object.entries(v.best).filter(([k, n]) => KEY.test(k) && Number.isInteger(n) && (n as number) >= 0 && (n as number) <= 3));
    return { version: 1, best: best as Record<string, number> };
  } catch {
    return EMPTY_STARS;
  }
}

/** Keeps the better of the stored and the new result. */
export function recordStars(saved: SavedStars, kind: PracticeKind, id: string, stars: number): SavedStars {
  const k = starKey(kind, id);
  const n = Math.max(0, Math.min(3, Math.round(stars)));
  return (saved.best[k] ?? -1) >= n ? saved : { version: 1, best: { ...saved.best, [k]: n } };
}

/** Stars won out of stars possible over a list of pieces, for a module or a whole expert track. */
export function starTotal(saved: SavedStars, pieces: readonly { kind: PracticeKind; id: string }[]): { won: number; of: number } {
  return { won: pieces.reduce((n, p) => n + (saved.best[starKey(p.kind, p.id)] ?? 0), 0), of: pieces.length * 3 };
}
