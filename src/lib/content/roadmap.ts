// Builds the shared roadmap model from a path. Node only (reads content).
import { type LevelId, isLevelId, levelWords } from "@/lib/levels";
import { roadmapHref } from "@/lib/paths";
import { topicsWithStops } from "@/lib/roadmap/map";
import { type ExpertChecklistModule, type RoadmapModel, type RoadmapSection, type RoadmapTopic, liveSections } from "@/lib/roadmap/view";
import { getDrill, getLevel, getProject, getStop, getStopsInOrder, pathStages } from "./index";
import { pathView } from "./paths";
import type { Goal } from "./schema";

export function roadmapModel(path: Goal): RoadmapModel {
  const view = pathView(path);
  const byLevel = path.layout === "levels";
  const ladder = byLevel ? getStopsInOrder() : [];
  const guides = new Map(
    pathStages(path).flatMap((st) => {
      const g = st.guide ? getProject(st.guide) : undefined;
      return g ? [[st.id, g] as const] : [];
    }),
  );
  const sections: RoadmapSection[] = view.stages.map((st, i) => {
    const lessons: RoadmapTopic[] = st.lessons.map((l) => ({
      key: l.id,
      title: l.title,
      summary: l.outcome,
      stopId: l.id,
      optional: false,
      level: l.level,
      hours: l.hours,
      theme: l.theme ?? null,
    }));
    const level = byLevel && isLevelId(st.id) ? getLevel(st.id as LevelId) : undefined;
    // Level topics with no lesson yet; topics a lesson covers are already listed. AQ-7: liveSections leaves them out
    // below, so they appear on their own once their lesson exists.
    const unwritten: RoadmapTopic[] = level
      ? topicsWithStops(level.id, level.topics, ladder)
          .filter((t) => t.stopId === null)
          .map((t) => ({ key: `${st.id}:${t.id}`, title: t.title, summary: t.summary, stopId: null, optional: t.optional, level: level.id, hours: null, theme: null }))
      : st.planned.map((t, j) => ({ key: `${st.id}:planned-${j}`, title: t.title, summary: t.summary, stopId: null, optional: false, level: null, hours: null, theme: null }));
    const guide = guides.get(st.id);
    const project = guide
      ? { title: guide.title, brief: guide.summary, deliverables: guide.deliverables, guide: guide.id }
      : st.project
        ? { ...st.project, guide: null }
        : level
          ? { title: `${level.name} project`, brief: `${level.exit_check}.`, deliverables: [], guide: null }
          : null;
    return {
      id: st.id,
      // VC-1: a level-laid path is numbered and named like the others, with its level in words ("Beginner 1: AI newcomer").
      code: String(i + 1),
      title: level ? `${levelWords(level.id)}: ${level.name}` : st.title,
      summary: st.summary,
      href: level ? `${roadmapHref(path.id)}/${level.id.toLowerCase()}` : null,
      topics: [...lessons, ...unwritten],
      project,
    };
  });
  return { pathId: path.id, name: view.name, placement: view.placement, sections: liveSections(sections) };
}

/** RD-3: the expert track for the PDF checklist: each module's written lessons and its drills. */
export const expertChecklist = (path: Goal): ExpertChecklistModule[] =>
  path.expert
    .map((m) => ({
      title: m.title,
      lessons: m.lessons.flatMap((id) => {
        const s = getStop(id);
        return s ? [{ id, title: s.title, hours: s.hours }] : [];
      }),
      drills: m.drills.flatMap((id) => {
        const d = getDrill(id);
        return d ? [{ id, title: d.title, minutes: d.minutes }] : [];
      }),
    }))
    .filter((m) => m.lessons.length + m.drills.length > 0);
