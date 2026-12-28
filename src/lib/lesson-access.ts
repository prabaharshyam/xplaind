// PAY-23 (2026-12-22, owner: "implement the pay wall, for all the intermediate to expert level lessons. Only the Basics
// are free."): which lessons need a Pro pass. Pure and safe in client code. The rule is the level, so a new lesson falls
// on the right side by itself: the three beginner levels are the basics, everything above is Pro, except FREE_LESSONS.
import type { LevelId } from "@/lib/levels";

/**
 * SA-5 (2026-12-22, owner approved): the AI System Architect path has no basics lesson, so its first three are free with
 * an account, on every roadmap that has them. Keep this short: each one here leaves Pro.
 */
export const FREE_LESSONS: ReadonlySet<string> = new Set(["client-discovery", "kpi-that-matters", "scope-of-work"]);

export type LessonAccess = { id: string; level: LevelId };

export const isFreeLesson = ({ id, level }: LessonAccess): boolean => level.startsWith("B") || FREE_LESSONS.has(id);

/** Pages mark Pro lessons only where passes are on sale (next.config.ts), so nothing says "Pro" while nothing is locked. */
export const proOnSale = (): boolean => process.env.NEXT_PUBLIC_PRO_OPEN === "1";

/** Whether a list should mark this lesson as Pro. */
export const showsPro = (id: string, level: string | null | undefined): boolean => proOnSale() && Boolean(level) && !isFreeLesson({ id, level: level as LevelId });

/**
 * OL-1 (2026-12-28, site audit): three basics lessons anyone can read in full, in five languages, with no account, so a
 * visitor can judge the lessons before signing up. All three must be free lessons.
 */
export const OPEN_LESSONS = ["prompting-without-jargon", "python-functions", "how-ai-products-work"] as const;
export const isOpenLesson = (id: string): boolean => (OPEN_LESSONS as readonly string[]).includes(id);
