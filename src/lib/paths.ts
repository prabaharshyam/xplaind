// Which path a learner is on. Pure and safe in client code: no content loading.
import type { ThemeId } from "@/lib/themes";
import { type LevelId, LOWEST_LEVEL } from "@/lib/levels";

export const DEFAULT_PATH_ID = "genai-engineer";

/** What a client island needs to know about a path. */
export type PathRef = { id: string; name: string; placement: "ladder" | "none" };

/**
 * The learner's path: the one they chose, else the one they took the test for,
 * else the default. An id that no longer exists is ignored.
 */
export function currentPathId(known: readonly string[], chosen?: string | null, tested?: string | null): string {
  for (const id of [chosen, tested]) if (id && known.includes(id)) return id;
  return known.includes(DEFAULT_PATH_ID) ? DEFAULT_PATH_ID : (known[0] ?? DEFAULT_PATH_ID);
}

/** Where the test-based skip starts on a path. A path with no test skips nothing. */
export function startFor(path: Pick<PathRef, "placement">, tested: LevelId | null | undefined): LevelId {
  return path.placement === "ladder" && tested ? tested : LOWEST_LEVEL;
}

/** Where "Find my level" goes for a path. /start itself asks for the role (PL-9). */
export const testHref = (pathId: string): string => `/start/${pathId}`;
export const roadmapHref = (pathId: string): string => `/roadmap/${pathId}`;

/** A lesson as a path's map shows it. */
export type LessonSummary = {
  id: string;
  title: string;
  outcome: string;
  level: LevelId;
  hours: number;
  gap_tags: string[];
  /** Visual theme (icon and colours). */
  theme?: ThemeId;
};

export type StageView = {
  id: string;
  title: string;
  summary: string;
  lessons: LessonSummary[];
  planned: { title: string; summary: string }[];
  project?: { title: string; brief: string; deliverables: string[] };
};

export type PathView = PathRef & {
  tagline: string;
  description: string;
  who_for: string;
  /** VC-2: what to have before starting, shown wherever the role is offered. */
  needs?: string;
  coding: "none" | "some" | "yes";
  layout: "levels" | "stages";
  theme?: ThemeId;
  stages: StageView[];
  /**
   * The stages' written lessons, topics still being written, and hours of written lessons. CQ-10: `expert` is the
   * expert track's written lessons that no stage already has, and `all` is what the role's lesson count shows.
   */
  counts: { lessons: number; planned: number; hours: number; expert: number; all: number };
};

export const CODING_LABEL = { none: "No coding", some: "Light code", yes: "Python" } as const;

/** Item 5 (owner, 2026-12-20): the roadmaps are pitched as the hottest AI roles of 2027, so every roadmap title says 2027. */
export const ROLES_YEAR = "2027";

/**
 * AQ-7: the stages a visitor sees: only those with at least one written lesson. Planned topics stay in
 * content/ and appear on their own once their lesson exists.
 */
export const liveStages = <S extends { lessons: readonly unknown[] }>(stages: readonly S[]): S[] =>
  stages.filter((s) => s.lessons.length > 0);

/** AQ-7: a path's written stage lessons, each once. Planned topics never count. Pages show `counts.all` (CQ-10). */
export function liveTopicCount(path: { stages: readonly { lessons: readonly { id: string }[] }[] }): number {
  return new Set(path.stages.flatMap((s) => s.lessons.map((l) => l.id))).size;
}

/** CQ-10: a role's lesson count as pages show it, with the expert share named so it agrees with "N stages" and progress. */
export const lessonCountLabel = (c: { all: number; expert: number }): string => `${c.all} lessons${c.expert > 0 ? `, ${c.expert} expert` : ""}`;
