import { afterEach, describe, expect, it, vi } from "vitest";
import { getStop, translationLangs } from "@/lib/content";
import { LEVEL_IDS } from "./levels";
import { FREE_LESSONS, isFreeLesson, isOpenLesson, OPEN_LESSONS, showsPro } from "./lesson-access";

afterEach(() => vi.unstubAllEnvs());

describe("which lessons are Pro (PAY-23)", () => {
  it("keeps the three beginner levels free and puts every other level in Pro", () => {
    expect(LEVEL_IDS.filter((level) => isFreeLesson({ id: "any-lesson", level }))).toEqual(["B1", "B2", "B3"]);
  });
  it("opens the architect path's first three lessons, and only those, above the basics (SA-5)", () => {
    expect([...FREE_LESSONS]).toEqual(["client-discovery", "kpi-that-matters", "scope-of-work"]);
    for (const id of FREE_LESSONS) {
      const s = getStop(id)!;
      expect(s.level.startsWith("B"), id).toBe(false); // else it need not be listed
      expect(isFreeLesson(s), id).toBe(true);
    }
  });
  it("opens three samples to everyone, all of them free lessons in five languages (OL-1)", () => {
    expect(OPEN_LESSONS).toHaveLength(3);
    for (const id of OPEN_LESSONS) {
      expect(isFreeLesson(getStop(id)!), id).toBe(true);
      expect(translationLangs(id), id).toHaveLength(4);
    }
    expect(isOpenLesson("client-discovery")).toBe(false);
  });
  it("marks nothing while passes are not on sale", () => {
    vi.stubEnv("NEXT_PUBLIC_PRO_OPEN", "");
    expect(showsPro("x", "P3")).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_PRO_OPEN", "1");
    expect(showsPro("x", "P3")).toBe(true);
    expect(showsPro("x", "I1")).toBe(true);
    expect(showsPro("x", "B3")).toBe(false);
    expect(showsPro("x", null)).toBe(false);
    expect(showsPro("scope-of-work", "P1")).toBe(false);
  });
});
