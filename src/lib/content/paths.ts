// Paths shaped for pages and client islands. Node only (reads content).
import { type LessonSummary, type PathRef, type PathView, liveTopicCount } from "@/lib/paths";
import { SWITCH_HOURS, roughly, switchPlan } from "@/lib/switch";
import { getPaths, getStop, pathStages } from "./index";
import type { CareerSwitch, Goal, Stop } from "./schema";

export const lessonSummary = (s: Stop): LessonSummary => ({
  id: s.id,
  title: s.title,
  outcome: s.outcome,
  level: s.level,
  hours: s.hours,
  gap_tags: s.gap_tags,
  theme: s.theme,
});

export const pathRef = (p: Goal): PathRef => ({ id: p.id, name: p.name, placement: p.placement });
export const pathRefs = (): PathRef[] => getPaths().map(pathRef);

export function pathView(path: Goal): PathView {
  const stages = pathStages(path).map((st) => ({
    id: st.id,
    title: st.title,
    summary: st.summary,
    lessons: st.lessons.map((id) => lessonSummary(getStop(id)!)),
    planned: st.planned,
    ...(st.project ? { project: st.project } : {}),
  }));
  const lessons = stages.flatMap((st) => st.lessons);
  const inStages = new Set(lessons.map((l) => l.id));
  const expert = new Set(path.expert.flatMap((m) => m.lessons).filter((id) => !inStages.has(id) && getStop(id))).size;
  return {
    ...pathRef(path),
    tagline: path.tagline,
    description: path.description,
    who_for: path.who_for,
    needs: path.needs,
    coding: path.coding,
    layout: path.layout,
    theme: path.theme,
    stages,
    counts: {
      lessons: lessons.length,
      planned: stages.reduce((n, st) => n + st.planned.length, 0),
      hours: lessons.reduce((n, l) => n + l.hours, 0),
      expert,
      all: liveTopicCount({ stages }) + expert,
    },
  };
}

/** Every path's lessons in path order, keyed by path id, for islands that follow the learner's path. */
export const lessonsByPath = (): Record<string, LessonSummary[]> =>
  Object.fromEntries(getPaths().map((p) => [p.id, pathView(p).stages.flatMap((st) => st.lessons)]));

/**
 * SW-7: how long each of a field's roles takes, from the same calculation as the field's own page (SW-1), so the home
 * page, /switch and /switch/<field> always say the same time.
 */
export const switchTimes = (w: CareerSwitch): { pathId: string; time: string }[] =>
  switchPlan(w.roles.map((r) => ({ pathId: r.path, why: r.why })), w.known_lessons, lessonsByPath(), SWITCH_HOURS).map((p) => ({ pathId: p.pathId, time: roughly(p.weeks) }));
