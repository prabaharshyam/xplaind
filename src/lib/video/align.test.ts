import { describe, expect, it } from "vitest";
import { alignWords, cueIndexes } from "./align";

describe("VID-1 alignWords", () => {
  it("takes heard times for matching words and spreads the rest", () => {
    const heard = [
      { word: "Scores", start: 0, end: 0.4 },
      { word: "about", start: 0.5, end: 0.8 },
      { word: "0.98", start: 1, end: 2 },
      { word: "here", start: 3, end: 3.4 },
    ];
    const t = alignWords("Scores about nought point nine eight here.", heard, 4);
    expect(t[0]).toBe(0);
    expect(t[1]).toBe(0.5);
    expect(t[6]).toBe(3);
    // The four unheard words fall evenly between 0.5 and 3.
    expect(t.slice(2, 6)).toEqual([1, 1.5, 2, 2.5]);
  });
});

describe("VID-1 cueIndexes", () => {
  it("finds phrases in order, ignoring case and punctuation", () => {
    const say = "Here's a puzzle. A customer types, how do I get my money back? Money back, again.";
    expect(cueIndexes(say, ["here's", "money back", "money back"])).toEqual([0, 11, 11]);
    expect(cueIndexes(say, ["money back", "a puzzle"])).toEqual([11, -1]);
  });
});
