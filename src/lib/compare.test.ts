// CP-3: every {token} in a comparison is one we fill, so a page never shows a raw brace.
import { describe, expect, it } from "vitest";
import { getComparisons } from "@/lib/content";
import { fillFacts } from "./compare";

describe("comparisons", () => {
  it("fills every token", () => {
    const rows = getComparisons().flatMap((c) => c.rows);
    expect(rows.some((r) => r.us.includes("{"))).toBe(true);
    for (const r of rows) expect(fillFacts(r.us)).not.toMatch(/[{}]/);
  });
});
