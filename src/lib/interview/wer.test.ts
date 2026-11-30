import { describe, expect, it } from "vitest";
import { wer } from "./wer";

describe("word error rate (VS-4)", () => {
  it("is 0 for the same words, ignoring case and punctuation", () => {
    expect(wer("We retrieve the top five chunks.", "we retrieve the top five chunks")).toBe(0);
  });
  it("counts substitutions, deletions and insertions against the reference", () => {
    expect(wer("we retrieve the top five chunks", "we receive the top chunks")).toBeCloseTo(2 / 6);
    expect(wer("rag is retrieval", "rag is retrieval augmented")).toBeCloseTo(1 / 3);
    expect(wer("", "")).toBe(0);
  });
});
