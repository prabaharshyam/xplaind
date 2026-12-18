// LS-6: part-by-part lesson progress, and APP-9's week of study days. Pure: no storage, no React.
// Days are YYYY-MM-DD in Asia/Kolkata (CLAUDE.md), passed in by the caller.

/** The parts of one lesson the learner marked done (0-based), out of how many parts it had. */
export type PartRecord = { done: number[]; of: number };
/** What the browser keeps: parts per lesson, and the days a part was marked done. */
export type SavedParts = { version: 1; lessons: Record<string, PartRecord>; days: string[] };

export const EMPTY_PARTS: SavedParts = { version: 1, lessons: {}, days: [] };
const MAX_DAYS = 120;
const isDay = (d: unknown): d is string => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isCount = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0 && (n as number) <= 40;

/** Reads stored parts, dropping anything malformed. */
export function parseParts(raw: string | null): SavedParts {
  if (!raw) return EMPTY_PARTS;
  try {
    const v = JSON.parse(raw) as Partial<SavedParts>;
    if (!v || v.version !== 1 || typeof v.lessons !== "object" || v.lessons === null) return EMPTY_PARTS;
    const lessons: Record<string, PartRecord> = {};
    for (const [id, r] of Object.entries(v.lessons)) {
      if (!/^[a-z0-9-]{1,80}$/.test(id) || !r || !isCount(r.of) || !Array.isArray(r.done)) continue;
      const done = [...new Set(r.done.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < r.of))].sort((a, b) => a - b);
      if (done.length) lessons[id] = { done, of: r.of };
    }
    const days = Array.isArray(v.days) ? [...new Set(v.days.filter(isDay))].sort().slice(-MAX_DAYS) : [];
    return { version: 1, lessons, days };
  } catch {
    return EMPTY_PARTS;
  }
}

/** Marks a part done, or takes the mark back. Marking also records today as a study day. */
export function togglePart(saved: SavedParts, stopId: string, index: number, of: number, today: string): SavedParts {
  const now = saved.lessons[stopId]?.done ?? [];
  const marking = !now.includes(index);
  const done = (marking ? [...now, index] : now.filter((i) => i !== index)).filter((i) => i < of).sort((a, b) => a - b);
  const lessons = { ...saved.lessons };
  if (done.length) lessons[stopId] = { done, of };
  else delete lessons[stopId];
  const days = marking && !saved.days.includes(today) ? [...saved.days, today].sort().slice(-MAX_DAYS) : saved.days;
  return { version: 1, lessons, days };
}

/** The parts done for a lesson, and the first one not done yet (null when all are done). */
export function partsOf(saved: SavedParts, stopId: string, of: number): { done: number[]; current: number | null } {
  const done = (saved.lessons[stopId]?.done ?? []).filter((i) => i < of);
  const current = Array.from({ length: of }, (_, i) => i).find((i) => !done.includes(i)) ?? null;
  return { done, current };
}

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** Monday to Sunday of today's week, each marked studied (a part done that day), today or still to come. */
export function weekRhythm(days: readonly string[], today: string): { day: string; name: string; studied: boolean; today: boolean; future: boolean }[] {
  const [y, m, d] = today.split("-").map(Number);
  const monday = d - ((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7);
  return DAY_NAMES.map((name, i) => {
    const day = new Date(Date.UTC(y, m - 1, monday + i)).toISOString().slice(0, 10);
    return { day, name, studied: days.includes(day), today: day === today, future: day > today };
  });
}
