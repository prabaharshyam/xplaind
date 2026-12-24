// DR-1 (2026-12-01, owner chose it): the daily drill. One interview question a day, answered out loud and
// scored, so practice becomes a habit. Pure: no network, no database, no React.

export type DrillDay = { day: string; questionId: string; score: number };
export type DrillQuestion = { id: string; paths: readonly string[]; /** A beginner question: the kind a first drill is picked from. */ basic?: boolean };

/** Below this an answer comes back for review. */
export const REVIEW_BELOW = 70;
/** Days before a weak answer is asked again: after the 1st, 2nd and 3rd try. */
const GAPS = [1, 3, 7];

const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** A stable number for a day and a learner's role, so the pick does not change on reload. */
function seedOf(s: string): number {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * Today's question. In order: today's drill if already done (the same one stays), a weak answer that is
 * due again (1, 3 and then 7 days after each try, most overdue first), a question the learner's reports
 * marked weak (score 2 of 5 or less) and not drilled this week, then a new question for their role,
 * picked the same way all day. Until the first drill is done, that new question is a beginner one. Pure, for tests.
 */
export function pickDrill(
  bank: readonly DrillQuestion[],
  opts: { today: string; pathId: string | null; history: readonly DrillDay[]; weak?: readonly string[] },
): { questionId: string; why: "today" | "review" | "weak" | "new" } | null {
  const known = new Set(bank.map((q) => q.id));
  const done = opts.history.find((h) => h.day === opts.today);
  if (done && known.has(done.questionId)) return { questionId: done.questionId, why: "today" };

  const byQ = new Map<string, DrillDay[]>();
  for (const h of opts.history) byQ.set(h.questionId, [...(byQ.get(h.questionId) ?? []), h]);
  const due = [...byQ]
    .filter(([id]) => known.has(id))
    .map(([id, tries]) => {
      const last = tries.reduce((a, b) => (a.day > b.day ? a : b));
      const gap = GAPS[Math.min(tries.length, GAPS.length) - 1];
      return { id, last, overdue: daysBetween(addDays(last.day, gap), opts.today) };
    })
    .filter((x) => x.last.score < REVIEW_BELOW && x.overdue >= 0)
    .sort((a, b) => b.overdue - a.overdue);
  if (due.length) return { questionId: due[0].id, why: "review" };

  const recent = new Set(opts.history.filter((h) => daysBetween(h.day, opts.today) < 7).map((h) => h.questionId));
  const weak = (opts.weak ?? []).find((id) => known.has(id) && !recent.has(id));
  if (weak) return { questionId: weak, why: "weak" };

  const asked = new Set(opts.history.map((h) => h.questionId));
  const forRole = bank.filter((q) => !opts.pathId || q.paths.includes(opts.pathId));
  const basics = opts.history.length ? [] : forRole.filter((q) => q.basic);
  const pool = basics.length ? basics : forRole.filter((q) => !asked.has(q.id));
  const from = pool.length ? pool : forRole.length ? forRole : bank;
  if (!from.length) return null;
  return { questionId: from[seedOf(`${opts.today}|${opts.pathId ?? ""}`) % from.length].id, why: "new" };
}

/** Days in a row with a drill, ending today, or yesterday when today's is still to do. Pure. */
export function drillStreak(history: readonly DrillDay[], today: string): number {
  const days = new Set(history.map((h) => h.day));
  let day = days.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (days.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}
