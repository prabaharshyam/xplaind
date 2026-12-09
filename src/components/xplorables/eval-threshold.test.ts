import { describe, expect, it } from "vitest";
import { ANSWERS, confusion, suggest } from "./eval-threshold";

describe("eval threshold", () => {
  it("has 20 answers and no perfect threshold", () => {
    expect(ANSWERS).toHaveLength(20);
    for (let i = 0; i <= 100; i++) {
      const c = confusion(i / 100);
      expect(c.missed + c.wrong).toBeGreaterThan(0);
    }
  });

  it("flags nothing at 0 and everything at above 1", () => {
    expect(confusion(0)).toMatchObject({ caught: 0, missed: 8, wrong: 0, precision: null, recall: 0 });
    expect(confusion(1.01)).toMatchObject({ caught: 8, missed: 0, wrong: 12, recall: 1 });
  });

  it("raising the threshold never lowers recall", () => {
    let last = 0;
    for (let i = 0; i <= 100; i++) {
      const r = confusion(i / 100).recall ?? 0;
      expect(r).toBeGreaterThanOrEqual(last);
      last = r;
    }
  });

  it("suggests a line that fits the worse mistake", () => {
    expect(confusion(suggest("miss")).missed).toBe(0);
    expect(confusion(suggest("flag")).wrong).toBe(0);
    expect(suggest("flag")).toBeLessThan(suggest("same"));
    expect(suggest("same")).toBeLessThanOrEqual(suggest("miss"));
  });
});
