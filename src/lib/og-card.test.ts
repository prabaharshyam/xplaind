import { describe, expect, it } from "vitest";
import { getPath, getSwitches } from "@/lib/content";
import { switchTimes } from "@/lib/content/paths";
import { CODING_LABEL } from "@/lib/paths";
import { HOME_ROLES, ogCard, shortTitle } from "./og-card";

describe("the main share picture (SE-18)", () => {
  it("shows the same roles, coding and time as the home page does for software testing", () => {
    const testing = getSwitches().find((s) => s.id === "testing")!;
    const home = switchTimes(testing)
      .slice(0, 3)
      .map((r) => {
        const p = getPath(r.pathId)!;
        return { name: p.name, note: `${CODING_LABEL[p.coding]} · ${r.time}` };
      });
    // A long name may lose its last word to fit the card ("AI Governance & Compliance Specialist").
    expect(HOME_ROLES.roles.map((r) => r.note)).toEqual(home.map((r) => r.note));
    HOME_ROLES.roles.forEach((r, i) => expect(home[i].name.startsWith(r.name)).toBe(true));
  });

  it("cuts a very long title at a word, and leaves the rest alone", () => {
    expect(shortTitle("What is RAG?")).toBe("What is RAG?");
    const long = shortTitle("Compute weekly retention by cohort, ".repeat(10));
    expect(long.length).toBeLessThanOrEqual(180);
    expect(long).toMatch(/[a-z]…$/);
  });

  it("draws a PNG with and without the roles card", async () => {
    for (const panel of [undefined, HOME_ROLES]) {
      const res = ogCard({ eyebrow: "Role roadmap", title: "A title", footer: "A footer", panel });
      expect(res.headers.get("content-type")).toBe("image/png");
      expect((await res.arrayBuffer()).byteLength).toBeGreaterThan(10_000);
    }
  });
});
