// EX-7: marking a guided paper: the section questions, and the learner's own explanation against the key
// points. Pure.
import type { GuidedPaper } from "@/lib/content/schema";

/** Key points the explanation covers: a point counts when the text contains one of its keywords (case ignored). */
export function coveredPoints(points: GuidedPaper["explain"]["points"], text: string): string[] {
  const t = text.toLowerCase().replace(/\s+/g, " ");
  return points.filter((p) => p.keywords.some((k) => t.includes(k.toLowerCase()))).map((p) => p.point);
}

/** All the paper's questions, in reading order. */
export const paperQuestions = (paper: Pick<GuidedPaper, "sections">) => paper.sections.flatMap((s) => s.questions);

/**
 * Stars, 0 to 3: one for two thirds of the questions right, one for all of them, and one for an
 * explanation that covers at least 60% of the key points.
 */
export function paperStars(paper: Pick<GuidedPaper, "sections" | "explain">, correct: number, explanation: string): number {
  const total = paperQuestions(paper).length;
  const covered = coveredPoints(paper.explain.points, explanation).length / paper.explain.points.length;
  return Number(correct * 3 >= total * 2) + Number(correct === total) + Number(covered >= 0.6);
}
