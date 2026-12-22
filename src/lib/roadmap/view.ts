// One shape for every roadmap, whether a path is laid out by level or by stage.
// Pure data, shared by the roadmap page and its client islands.
import type { LevelId } from "@/lib/levels";
import type { ThemeId } from "@/lib/themes";

export type RoadmapTopic = {
  /** Unique within the roadmap. */
  key: string;
  title: string;
  summary: string;
  /** The lesson that teaches it, or null while it is still being written. */
  stopId: string | null;
  optional: boolean;
  level: LevelId | null;
  hours: number | null;
  theme: ThemeId | null;
};

/** `guide` is the guided project id (GP-4), when the project has a step-by-step guide. */
export type RoadmapProject = { title: string; brief: string; deliverables: string[]; guide: string | null };

export type RoadmapSection = {
  id: string;
  /** Short marker on the spine: a level id such as "B2", or the stage number. */
  code: string;
  title: string;
  summary: string;
  /** A page with more about this section, if there is one. */
  href: string | null;
  topics: RoadmapTopic[];
  project: RoadmapProject | null;
};

export type RoadmapModel = {
  pathId: string;
  name: string;
  placement: "ladder" | "none";
  sections: RoadmapSection[];
};

/** RD-3: an expert module as the PDF checklist prints it. Kept out of RoadmapModel, which progress and certificates read. */
export type ExpertChecklistModule = { title: string; lessons: { id: string; title: string; hours: number }[]; drills: { id: string; title: string; minutes: number }[] };

/**
 * AQ-7: what the roadmap shows. Topics with no lesson yet are left out, a section left with no topics is
 * hidden, and numbered stages are renumbered so the visible ones run 1, 2, 3. Level codes (B1, B2) stay.
 */
export function liveSections(sections: readonly RoadmapSection[]): RoadmapSection[] {
  return sections
    .map((s) => ({ ...s, topics: s.topics.filter((t) => t.stopId !== null) }))
    .filter((s) => s.topics.length > 0)
    .map((s, i) => (/^\d+$/.test(s.code) ? { ...s, code: String(i + 1) } : s));
}

/** Written lessons in roadmap order, without repeats. */
export const roadmapStopIds = (m: RoadmapModel): string[] => [
  ...new Set(m.sections.flatMap((s) => s.topics.flatMap((t) => (t.stopId ? [t.stopId] : [])))),
];

/** Key for a project in the learner's saved progress. A guide has one record, whichever path links it. */
export const projectKey = (pathId: string, sectionId: string, guide?: string | null): string =>
  guide ? guideKey(guide) : `${pathId}/${sectionId}`;
export const guideKey = (guide: string): string => `guide/${guide}`;
