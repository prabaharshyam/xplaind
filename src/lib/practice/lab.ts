// EX-3: running and scoring a lab. The program is the lab's setup, then the learner's code, then a line
// that prints the metric with a marker the page (and `npm run labs:check`) reads back. Pure.
import type { Lab } from "@/lib/content/schema";

export const SCORE_MARK = "__XPLAIND_SCORE__";

/** The whole program to run for one attempt. */
export function labProgram(lab: Pick<Lab, "setup" | "metric">, code: string): string {
  return `${lab.setup}\n\n${code}\n\nprint(${JSON.stringify(SCORE_MARK)}, float(${lab.metric.expression}))\n`;
}

/** The score a run printed, or null when the run did not get that far. Learner output above it is ignored. */
export function parseScore(output: string): number | null {
  const line = output.split("\n").reverse().find((l) => l.startsWith(SCORE_MARK));
  const n = line ? Number(line.slice(SCORE_MARK.length).trim()) : NaN;
  return Number.isFinite(n) ? n : null;
}

/** Output without the marker line, as the learner should see it. */
export const visibleOutput = (output: string) => output.split("\n").filter((l) => !l.startsWith(SCORE_MARK)).join("\n");

/** Stars, 0 to 3: how many of the three targets the score reached. */
export function labStars(lab: Pick<Lab, "metric">, score: number | null): number {
  if (score === null) return 0;
  const up = lab.metric.higher_is_better;
  return lab.metric.targets.filter((t) => (up ? score >= t : score <= t)).length;
}
