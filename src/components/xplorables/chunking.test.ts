import { describe, expect, it } from "vitest";
import { chunkByParagraph, chunkByWords } from "./chunking";

const text = Array.from({ length: 10 }, (_, i) => `w${i}`).join(" ") + ".";

describe("chunking", () => {
  it("cuts by size with overlap and covers every word", () => {
    const c = chunkByWords(text, 4, 1);
    expect(c.map((x) => x.words.join(" "))).toEqual(["w0 w1 w2 w3", "w3 w4 w5 w6", "w6 w7 w8 w9."]);
    expect(c.map((x) => x.overlap)).toEqual([0, 1, 1]);
    expect(c.map((x) => x.cut)).toEqual([true, true, false]);
  });
  it("splits paragraphs and flags ones that do not end a sentence", () => {
    const c = chunkByParagraph("One two.\n\nThree four");
    expect(c).toHaveLength(2);
    expect(c.map((x) => x.cut)).toEqual([false, true]);
  });
  it("handles empty text", () => {
    expect(chunkByWords("   ", 20, 5)).toEqual([]);
  });
});
