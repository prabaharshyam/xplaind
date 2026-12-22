// PAY-24 (2026-12-22, owner: "in the pricing page, mention all the intermediate to expert lessons covered in Pro"): the
// Pro lessons by role, straight from the roadmaps, so the pricing page never goes stale. Node only.
import { isBasicsLevel } from "@/lib/lesson-access";
import { getPaths, getStop, getStops, pathStages } from "./index";
import type { Stop } from "./schema";

export type ProGroup = { title: string; lessons: { id: string; title: string }[] };
export type ProRole = { id: string; name: string; free: number; pro: number; groups: ProGroup[] };
export type ProCatalog = { free: number; pro: number; intermediate: number; expert: number; roles: ProRole[]; more: ProGroup["lessons"] };

const row = (s: Stop) => ({ id: s.id, title: s.title });

export function proCatalog(): ProCatalog {
  const stops = getStops();
  const pro = stops.filter((s) => !isBasicsLevel(s.level));
  const listed = new Set<string>();
  const roles = getPaths().map((p): ProRole => {
    // A lesson counts once per role, in the first stage or module that has it, as the role's lesson count does (CQ-10).
    const seen = new Set<string>();
    let free = 0;
    const group = (title: string, ids: readonly string[]): ProGroup => ({
      title,
      lessons: ids.flatMap((id) => {
        const s = getStop(id);
        if (!s || seen.has(id)) return [];
        seen.add(id);
        if (isBasicsLevel(s.level)) {
          free += 1;
          return [];
        }
        listed.add(id);
        return [row(s)];
      }),
    });
    const groups = [...pathStages(p).map((st) => group(st.title, st.lessons)), ...p.expert.map((m) => group(`Expert: ${m.title}`, m.lessons))].filter((g) => g.lessons.length > 0);
    return { id: p.id, name: p.name, free, pro: groups.reduce((n, g) => n + g.lessons.length, 0), groups };
  });
  return {
    free: stops.length - pro.length,
    pro: pro.length,
    intermediate: pro.filter((s) => s.level.startsWith("I")).length,
    expert: pro.filter((s) => s.tier === "expert").length,
    roles,
    // Lessons that sit on no roadmap, only in the Library.
    more: pro.filter((s) => !listed.has(s.id)).map(row),
  };
}
