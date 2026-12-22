// SP-2: the fields and their sprint projects, as the sprint pages show them. Server only (reads content).
import { getProject, getStop, getSwitches } from "@/lib/content";

export type SprintProject = { id: string; title: string; summary: string; difficulty: string; hours: number; lessons: { id: string; title: string; level: string | null }[] };
export type SprintField = { id: string; field: string; projects: SprintProject[] };

export function sprintCatalog(): SprintField[] {
  return getSwitches().map((w) => ({
    id: w.id,
    field: w.field,
    projects: w.sprint_projects.flatMap((id) => {
      const p = getProject(id);
      if (!p) return [];
      return [{ id: p.id, title: p.title, summary: p.summary, difficulty: p.difficulty, hours: p.hours, lessons: p.lessons.map((l) => ({ id: l, title: getStop(l)?.title ?? l, level: getStop(l)?.level ?? null })) }];
    }),
  }));
}
