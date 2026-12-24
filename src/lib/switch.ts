// SW-1 (2026-12-01, owner: "position for working professionals"): a plan into AI from the learner's
// current field. Pure: no network, no database, no React.

export type RoleLessons = { id: string; hours: number }[];
export type SwitchRole = { pathId: string; why: string };
export type RolePlan = {
  pathId: string;
  why: string;
  lessons: number;
  /** Lessons the field usually knows already, skipped in the estimate. */
  skipped: number;
  hours: number;
  /** At the learner's hours a week, rounded up. */
  weeks: number;
};

export const HOURS_CHOICES = [3, 5, 7, 10, 15] as const;
/** The hours a week every time on the site is for, until the learner picks their own. */
export const SWITCH_HOURS = 5;

/**
 * Each fitting role with how much of its roadmap is left once the field's known lessons are skipped, and
 * how many weeks that is at the learner's hours a week. An estimate: people learn at different speeds.
 */
export function switchPlan(roles: readonly SwitchRole[], known: readonly string[], lessonsByPath: Record<string, RoleLessons>, hoursPerWeek: number): RolePlan[] {
  const skip = new Set(known);
  const perWeek = Math.max(1, hoursPerWeek);
  return roles
    .filter((r) => lessonsByPath[r.pathId])
    .map((r) => {
      const all = lessonsByPath[r.pathId];
      const left = all.filter((l) => !skip.has(l.id));
      const hours = Math.round(left.reduce((n, l) => n + l.hours, 0));
      return { pathId: r.pathId, why: r.why, lessons: all.length, skipped: all.length - left.length, hours, weeks: Math.ceil(hours / perWeek) };
    });
}

/** "about 4 months" from weeks, in plain words. */
export function roughly(weeks: number): string {
  if (weeks <= 1) return "about a week";
  if (weeks < 8) return `about ${weeks} weeks`;
  const months = Math.round(weeks / 4.3);
  return months <= 1 ? "about a month" : `about ${months} months`;
}
