import { describe, expect, it } from "vitest";
import { getBlogPost, getPaths, getStop } from "./index";
import { pathView } from "./paths";
import { expertChecklist, roadmapModel } from "./roadmap";
import { roadmapStopIds } from "@/lib/roadmap/view";

describe("roadmapModel (RM-1): one shape for every path", () => {
  it("builds a section per level or stage, with only real lessons linked", () => {
    for (const path of getPaths()) {
      const m = roadmapModel(path);
      expect(m.sections.length, path.id).toBe(path.stages.length);
      for (const s of m.sections) {
        expect(s.topics.length, `${path.id}/${s.id}`).toBeGreaterThan(0);
        for (const t of s.topics) if (t.stopId) expect(getStop(t.stopId), t.stopId).toBeDefined();
      }
      const keys = m.sections.flatMap((s) => s.topics.map((t) => t.key));
      expect(new Set(keys).size, path.id).toBe(keys.length);
      expect(roadmapStopIds(m).length, path.id).toBe(new Set(path.stages.flatMap((st) => st.lessons)).size);
    }
  });

  it("marks GenAI sections with their level, level page and level project", () => {
    const genai = roadmapModel(getPaths().find((p) => p.id === "genai-engineer")!);
    expect(genai.sections.map((s) => s.code)).toEqual(["B1", "B2", "B3", "I1", "I2", "I3", "P1", "P2", "P3"]);
    expect(genai.sections[0].href).toBe("/roadmap/genai-engineer/b1");
    expect(genai.sections.every((s) => s.project !== null)).toBe(true);
    // AQ-7: topics with no lesson yet are not shown at all.
    expect(genai.sections.every((s) => s.topics.every((t) => t.stopId !== null))).toBe(true);
  });

  it("numbers stage sections and keeps their projects", () => {
    const fde = roadmapModel(getPaths().find((p) => p.id === "forward-deployed-engineer")!);
    expect(fde.sections[0].code).toBe("1");
    expect(fde.sections[0].href).toBeNull();
    expect(fde.sections[0].project?.deliverables.length).toBeGreaterThan(0);
  });
});

describe("a role's lesson count (CQ-10)", () => {
  it("is every written lesson in its stages and its expert track, each once", () => {
    for (const path of getPaths()) {
      const stages = path.stages.flatMap((s) => s.lessons);
      const written = path.expert.flatMap((m) => m.lessons).filter((id) => getStop(id));
      const { all, expert } = pathView(path).counts;
      expect(all, path.id).toBe(new Set([...stages, ...written]).size);
      expect(all - expert, path.id).toBe(new Set(stages).size);
      // RD-3: the PDF checklist's stages and expert track add up to the same number.
      expect(new Set([...roadmapStopIds(roadmapModel(path)), ...expertChecklist(path).flatMap((m) => m.lessons.map((l) => l.id))]).size, path.id).toBe(all);
    }
  });

  it("matches the numbers typed in the AI engineer blog post", () => {
    const path = getPaths().find((p) => p.id === "ai-engineer")!;
    const { all, expert } = pathView(path).counts;
    expect(getBlogPost("how-to-become-an-ai-engineer-in-india")!.body).toContain(`has ${all} lessons: ${all - expert} in ${path.stages.length} stages, then ${expert} expert lessons`);
  });
});
