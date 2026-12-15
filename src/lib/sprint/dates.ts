// SP-1 (2026-12-15, owner: monthly sprints): a Proof Sprint starts on the first Monday of each month,
// in Asia/Kolkata. Weeks 1 to 4 are for building; then two weeks to ship and defend. A learner can join
// the next sprint any time before it starts, or the current one in its first week.
import { daysBetween, todayInIST } from "@/lib/dates";

export const JOIN_LATE_DAYS = 7;
export const BUILD_DAYS = 28;
export const DEFEND_DAYS = 14;

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** The first Monday of a month (month 1 to 12), as YYYY-MM-DD. */
export function firstMonday(year: number, month: number): string {
  const dow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 Sunday … 6 Saturday
  return iso(year, month, 1 + ((8 - dow) % 7));
}

/** The sprint a learner joins on `today`: the current one in its first week, otherwise the next one. */
export function joinableSprint(today: string = todayInIST()): string {
  const [y, m] = today.split("-").map(Number);
  const thisMonth = firstMonday(y, m);
  const since = daysBetween(thisMonth, today);
  if (since < 0) return thisMonth;
  if (since < JOIN_LATE_DAYS) return thisMonth;
  return m === 12 ? firstMonday(y + 1, 1) : firstMonday(y, m + 1);
}

export type SprintPhase =
  | { kind: "before"; daysToStart: number }
  | { kind: "build"; week: 1 | 2 | 3 | 4; day: number }
  | { kind: "defend"; daysLeft: number }
  | { kind: "over" };

/** Where a sprint that starts on `start` stands on `today`. */
export function sprintPhase(start: string, today: string = todayInIST()): SprintPhase {
  const d = daysBetween(start, today);
  if (d < 0) return { kind: "before", daysToStart: -d };
  if (d < BUILD_DAYS) return { kind: "build", week: (Math.floor(d / 7) + 1) as 1 | 2 | 3 | 4, day: d + 1 };
  if (d < BUILD_DAYS + DEFEND_DAYS) return { kind: "defend", daysLeft: BUILD_DAYS + DEFEND_DAYS - d };
  return { kind: "over" };
}

/** Whether a learner may still join the sprint that starts on `start`. */
export function canJoin(start: string, today: string = todayInIST()): boolean {
  return daysBetween(start, today) < JOIN_LATE_DAYS && joinableSprint(today) === start;
}

/** A sprint start date read aloud, e.g. "Monday 4 January 2027". */
export function sprintLabel(start: string): string {
  const [y, m, d] = start.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(Date.UTC(y, m - 1, d))).replace(",", "");
}
