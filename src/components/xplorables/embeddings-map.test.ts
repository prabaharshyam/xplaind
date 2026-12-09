import { describe, expect, it } from "vitest";
import { WORDS, nearest } from "./embeddings-map";

describe("embeddings map", () => {
  it("finds three neighbours, closest first, from the same cluster for a clear word", () => {
    const n = nearest("dosa");
    expect(n).toHaveLength(3);
    expect(n.every((x) => x.g === "food")).toBe(true);
    expect(n[0].d).toBeLessThanOrEqual(n[1].d);
    expect(n[1].d).toBeLessThanOrEqual(n[2].d);
  });
  it("never lists the word itself and has unique words", () => {
    expect(nearest("bank").map((x) => x.w)).not.toContain("bank");
    expect(new Set(WORDS.map((w) => w.w)).size).toBe(WORDS.length);
  });
});
