// DR-1: the learner's daily drills on this device, newest last, and the same in their account when signed in.
import { REVIEW_BELOW, type DrillDay } from "@/lib/interview/drill";
import { read, write } from "./storage";

export const DRILL_KEY = "xplaind.drills.v1";
const MAX = 200;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

export function parseDrills(raw: string | null): DrillDay[] {
  try {
    const v = JSON.parse(raw ?? "[]") as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter((d): d is DrillDay => !!d && DAY.test(d.day) && typeof d.questionId === "string" && Number.isFinite(d.score)).slice(-MAX);
  } catch {
    return [];
  }
}

export const deviceDrills = (): DrillDay[] => parseDrills(read(DRILL_KEY));

/** Keeps the best score per day (one drill a day), merging the account's drills in. */
export function mergeDrills(a: readonly DrillDay[], b: readonly DrillDay[]): DrillDay[] {
  const byDay = new Map<string, DrillDay>();
  for (const d of [...a, ...b]) {
    const had = byDay.get(d.day);
    if (!had || d.score > had.score) byDay.set(d.day, d);
  }
  return [...byDay.values()].sort((x, y) => (x.day < y.day ? -1 : 1)).slice(-MAX);
}

/** Saves today's drill on the device and, signed in, in the account. */
export function recordDrill(d: DrillDay): void {
  write(DRILL_KEY, JSON.stringify(mergeDrills(deviceDrills(), [d])));
  void fetch("/api/drills", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ questionId: d.questionId, score: d.score }) }).catch(() => undefined);
}

export const isWeakScore = (score: number) => score < REVIEW_BELOW;
