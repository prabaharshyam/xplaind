import { describe, expect, it } from "vitest";
import { getPaths } from "@/lib/content";
import { JobTry } from "@/lib/content/schema";
import { ROLE_SCENES } from "./role-scenes";

describe("role drawings (HD-13) and Try the job (HD-14)", () => {
  it("every roadmap has its own drawing and its own question, taught by a lesson on that roadmap", () => {
    for (const p of getPaths()) {
      expect(ROLE_SCENES[p.id], p.id).toBeDefined();
      expect(p.try, p.id).toBeDefined();
      expect(p.stages.flatMap((s) => s.lessons), p.id).toContain(p.try!.lesson);
    }
  });

  it("every drawing stands on its own colour", () => {
    const grounds = Object.values(ROLE_SCENES).map((s) => s.ground);
    expect(new Set(grounds).size).toBe(grounds.length);
  });

  it("a question has exactly one right answer", () => {
    const option = (right: boolean, i: number) => ({ label: `Option ${i}`, reply: "Because.", right });
    const ask = (rights: boolean[]) => JobTry.safeParse({ question: "What first?", lesson: "rag-app", options: rights.map(option) }).success;
    expect(ask([true, false, false])).toBe(true);
    expect(ask([false, false, false])).toBe(false);
    expect(ask([true, true, false])).toBe(false);
  });
});
