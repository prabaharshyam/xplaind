// VI-34 (2026-12-21, owner request: "the questions should not repeat again and again for the same role and
// experience"): the interview questions a learner was asked, and when, so the next interview draws fresh
// ones first. Kept on the device (`xplaind.interview-seen.v1`), topped up from the account's saved reports
// when signed in. Pure: no storage, no React.

/** Question id to the time it was last asked (ms since 1970), plus the last questions written for a job. */
export type SeenQuestions = { version: 1; ids: Record<string, number>; custom: string[] };

export const EMPTY_SEEN: SeenQuestions = { version: 1, ids: {}, custom: [] };
export const SEEN_KEY = "xplaind.interview-seen.v1";
/** Enough to cover every question a role has at one experience level, with room to spare. */
const MAX_IDS = 400;
/** VI-39: questions written for a job description that the planner is asked not to write again. */
export const MAX_CUSTOM = 10;
const ID = /^[a-z0-9-]{1,80}$/;

/** Reads the stored record, dropping anything malformed. */
export function parseSeen(raw: string | null): SeenQuestions {
  if (!raw) return EMPTY_SEEN;
  try {
    const v = JSON.parse(raw) as Partial<SeenQuestions>;
    if (!v || v.version !== 1 || typeof v.ids !== "object" || v.ids === null) return EMPTY_SEEN;
    const ids = Object.fromEntries(Object.entries(v.ids).filter(([id, t]) => ID.test(id) && Number.isFinite(t) && (t as number) > 0)) as Record<string, number>;
    const custom = Array.isArray(v.custom) ? v.custom.filter((c): c is string => typeof c === "string" && c.length > 0).map((c) => c.slice(0, 300)).slice(-MAX_CUSTOM) : [];
    return { version: 1, ids: trim(ids), custom };
  } catch {
    return EMPTY_SEEN;
  }
}

/** Keeps the newest MAX_IDS entries. */
function trim(ids: Record<string, number>): Record<string, number> {
  const entries = Object.entries(ids);
  if (entries.length <= MAX_IDS) return ids;
  return Object.fromEntries(entries.sort((a, b) => b[1] - a[1]).slice(0, MAX_IDS));
}

/**
 * Records questions as asked at `now`. Ids written for a job ("jd-1") are not bank questions, so their text
 * goes to `custom` instead, when given.
 */
export function markSeen(seen: SeenQuestions, ids: readonly string[], now: number, customTexts: readonly string[] = []): SeenQuestions {
  const next = { ...seen.ids };
  for (const id of ids) if (ID.test(id) && !/^jd-\d+$/.test(id)) next[id] = now;
  const custom = [...seen.custom.filter((c) => !customTexts.includes(c)), ...customTexts.map((c) => c.slice(0, 300))].slice(-MAX_CUSTOM);
  return { version: 1, ids: trim(next), custom };
}

/** Adds questions from saved reports (VI-24), keeping the later time when both know a question. */
export function mergeSeen(seen: SeenQuestions, reports: readonly { at: string; questions: readonly { id: string }[] }[]): SeenQuestions {
  const next = { ...seen.ids };
  for (const r of reports) {
    const t = Date.parse(r.at);
    if (!Number.isFinite(t)) continue;
    for (const q of r.questions) if (ID.test(q.id) && !/^jd-\d+$/.test(q.id) && !(next[q.id] >= t)) next[q.id] = t;
  }
  return { version: 1, ids: trim(next), custom: seen.custom };
}

/** A fresh seed for each draw, so a new visit never starts from the same questions. */
export function randomSeed(): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) return crypto.getRandomValues(new Uint32Array(1))[0] % 2 ** 31;
  return Math.floor(Math.random() * 2 ** 31);
}
