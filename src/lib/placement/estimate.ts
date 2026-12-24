// Time estimate shown on the result page (PL-5). Pure.
/** The hours a week a learner can pick, the same everywhere they are asked (VC-2). */
export const WEEKLY_HOUR_CHOICES = [3, 5, 7, 10, 15, 20] as const;
export const DEFAULT_WEEKLY_HOURS = 5;

/** Whole weeks needed at a steady weekly pace. */
export function weeksAtPace(hours: number, weeklyHours: number): number {
  if (!(weeklyHours > 0)) throw new RangeError("weeklyHours must be above 0");
  return Math.ceil(hours / weeklyHours);
}
