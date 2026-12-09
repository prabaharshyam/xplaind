import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getStops } from "@/lib/content";
import { XPLORABLES, X_TOPICS, xplorablesFor } from "./catalog";

const root = path.resolve(__dirname, "../../..");

describe("Xplorables (XP-1)", () => {
  it("has more labs than Fanout's 16, each with a unique id", () => {
    expect(XPLORABLES.length).toBeGreaterThan(16);
    expect(new Set(XPLORABLES.map((x) => x.id)).size).toBe(XPLORABLES.length);
  });

  it("links only to lessons that exist, in a known topic, with things to notice", () => {
    const ids = new Set(getStops().map((s) => s.id));
    for (const x of XPLORABLES) {
      expect(X_TOPICS, x.id).toContain(x.topic);
      expect(x.lessons.filter((l) => !ids.has(l)), x.id).toEqual([]);
      expect(x.notice.length, x.id).toBeGreaterThanOrEqual(2);
    }
    expect(xplorablesFor("embeddings").map((x) => x.id)).toContain("embeddings-map");
  });

  it("every catalog entry has a built lab, registered in the lab host", () => {
    const host = readFileSync(path.join(root, "src/components/xplorables/lab-host.tsx"), "utf8");
    for (const x of XPLORABLES) {
      expect(existsSync(path.join(root, `src/components/xplorables/${x.id}.tsx`)), x.id).toBe(true);
      expect(host, x.id).toMatch(new RegExp(`["']?${x.id}["']?: dynamic\\(`));
    }
  });
});
