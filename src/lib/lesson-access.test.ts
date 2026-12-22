import { afterEach, describe, expect, it, vi } from "vitest";
import { LEVEL_IDS } from "./levels";
import { isBasicsLevel, showsPro } from "./lesson-access";

afterEach(() => vi.unstubAllEnvs());

describe("which lessons are Pro (PAY-23)", () => {
  it("keeps the three beginner levels free and puts every other level in Pro", () => {
    expect(LEVEL_IDS.filter(isBasicsLevel)).toEqual(["B1", "B2", "B3"]);
  });
  it("marks nothing while passes are not on sale", () => {
    vi.stubEnv("NEXT_PUBLIC_PRO_OPEN", "");
    expect(showsPro("P3")).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_PRO_OPEN", "1");
    expect(showsPro("P3")).toBe(true);
    expect(showsPro("I1")).toBe(true);
    expect(showsPro("B3")).toBe(false);
    expect(showsPro(null)).toBe(false);
  });
});
