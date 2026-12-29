import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getPaths } from "@/lib/content";
import { JobTry } from "@/lib/content/schema";
import { ROLE_SCENES, RoleCover } from "./role-scenes";

describe("role drawings (HD-13) and Try the job (HD-14)", () => {
  it("every roadmap has its own drawing and its own question, taught by a lesson on that roadmap", () => {
    for (const p of getPaths()) {
      expect(ROLE_SCENES[p.id], p.id).toBeDefined();
      expect(p.try, p.id).toBeDefined();
      expect(p.stages.flatMap((s) => s.lessons), p.id).toContain(p.try!.lesson);
    }
  });

  it("every scene has an unfinished and a finished state that differ", () => {
    for (const role of Object.keys(ROLE_SCENES)) {
      const html = renderToStaticMarkup(createElement(RoleCover, { role }));
      expect(html, role).toContain('class="iso-win"');
      expect(html, role).toContain('class="iso-before"');
      expect(html, role).not.toContain("NaN");
    }
  });

  it("a question has exactly one right answer", () => {
    const option = (right: boolean, i: number) => ({ label: `Option ${i}`, reply: "Because.", right });
    const ask = (rights: boolean[]) => JobTry.safeParse({ question: "What first?", lesson: "rag-app", options: rights.map(option) }).success;
    expect(ask([true, false, false])).toBe(true);
    expect(ask([false, false, false])).toBe(false);
    expect(ask([true, true, false])).toBe(false);
  });
});
