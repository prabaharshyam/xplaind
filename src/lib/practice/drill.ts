// EX-2: scoring a drill. The learner names one cause and picks fixes; the system "runs again" with the
// result the drill file gives for that kind of fix. Pure: no storage, no React.
import type { Drill } from "@/lib/content/schema";

export type DrillAnswer = { cause: string | null; fixes: readonly string[]; hints: number };
/** What the fixes did: all needed and nothing harmful, some needed, nothing that matters, or harm done. */
export type DrillOutcome = "fixed" | "partial" | "unchanged" | "worse";

export function drillOutcome(drill: Pick<Drill, "fixes">, fixes: readonly string[]): DrillOutcome {
  const chosen = drill.fixes.filter((f) => fixes.includes(f.id));
  if (chosen.some((f) => f.harmful)) return "worse";
  const needed = drill.fixes.filter((f) => f.needed);
  const got = needed.filter((f) => fixes.includes(f.id)).length;
  return got === needed.length ? "fixed" : got > 0 ? "partial" : "unchanged";
}

/** The number the team watches after the fixes. */
export function drillResult(drill: Pick<Drill, "fixes" | "result">, fixes: readonly string[]): string {
  const o = drillOutcome(drill, fixes);
  return o === "unchanged" ? drill.result.before : drill.result[o];
}

/**
 * Stars, 0 to 3: one for the right cause, one for fixing it, and one for doing both with no hint and no
 * fix that was not needed, the way an expert would.
 */
export function drillStars(drill: Pick<Drill, "causes" | "fixes">, a: DrillAnswer): number {
  const causeOk = drill.causes.some((c) => c.correct && c.id === a.cause);
  const fixed = drillOutcome(drill, a.fixes) === "fixed";
  const exact = a.fixes.every((id) => drill.fixes.some((f) => f.id === id && f.needed));
  return Number(causeOk) + Number(fixed) + Number(causeOk && fixed && exact && a.hints === 0);
}
