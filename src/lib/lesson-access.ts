// PAY-23 (2026-12-22, owner: "implement the pay wall, for all the intermediate to expert level lessons. Only the Basics
// are free."): which lessons need a Pro pass. Pure and safe in client code. The rule is the level alone, so a new lesson
// falls on the right side by itself: the three beginner levels are the basics, everything above is Pro.
import type { LevelId } from "@/lib/levels";

export const isBasicsLevel = (level: LevelId): boolean => level.startsWith("B");

/** Pages mark Pro lessons only where passes are on sale (next.config.ts), so nothing says "Pro" while nothing is locked. */
export const proOnSale = (): boolean => process.env.NEXT_PUBLIC_PRO_OPEN === "1";

/** Whether a list should mark this lesson as Pro. */
export const showsPro = (level: string | null | undefined): boolean => proOnSale() && Boolean(level) && !isBasicsLevel(level as LevelId);
