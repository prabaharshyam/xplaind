// SP-1 (2026-12-16, owner: "shouldn't the sprint start the day the user decides to start?"): a Proof Sprint
// starts the day the learner joins, in Asia/Kolkata. Weeks 1 to 4 are for building, ending on a fixed
// date the learner sees everywhere; then two weeks to ship and defend.
import { daysBetween, todayInIST } from "@/lib/dates";

export const BUILD_DAYS = 28;
export const DEFEND_DAYS = 14;
/** Within this many days of joining, a learner may still change their project. */
export const CHANGE_DAYS = 7;

/** A date `n` days after `day` (both YYYY-MM-DD). */
export function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

/** The last build day of a sprint that starts on `start`. */
export function sprintEnd(start: string): string {
  return addDays(start, BUILD_DAYS - 1);
}

export type SprintPhase =
  | { kind: "build"; week: 1 | 2 | 3 | 4; day: number }
  | { kind: "defend"; daysLeft: number }
  | { kind: "over" };

/** Where a sprint that starts on `start` stands on `today`. A start in the future counts as day 1. */
export function sprintPhase(start: string, today: string = todayInIST()): SprintPhase {
  const d = Math.max(0, daysBetween(start, today));
  if (d < BUILD_DAYS) return { kind: "build", week: (Math.floor(d / 7) + 1) as 1 | 2 | 3 | 4, day: d + 1 };
  if (d < BUILD_DAYS + DEFEND_DAYS) return { kind: "defend", daysLeft: BUILD_DAYS + DEFEND_DAYS - d };
  return { kind: "over" };
}

/** Whether the learner is in a sprint that has not finished (they cannot start another one). */
export function isActive(start: string, today: string = todayInIST()): boolean {
  return sprintPhase(start, today).kind !== "over";
}

/** A date read aloud, e.g. "Monday 4 January 2027". */
export function sprintLabel(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d))).replace(",", "");
}
