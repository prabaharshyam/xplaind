import { describe, expect, it } from "vitest";
import { EMPTY_SEEN, MAX_CUSTOM, markSeen, mergeSeen, parseSeen, randomSeed } from "./seen";

describe("questions a learner was asked before (VI-34)", () => {
  it("records bank questions with the time, and job questions by their text", () => {
    const s = markSeen(EMPTY_SEEN, ["rag-chunking", "jd-1"], 100, ["How would you size the GPU fleet for this team?"]);
    expect(s.ids).toEqual({ "rag-chunking": 100 });
    expect(s.custom).toEqual(["How would you size the GPU fleet for this team?"]);
    expect(markSeen(s, ["rag-chunking"], 200).ids["rag-chunking"]).toBe(200);
  });

  it("keeps only the last few job questions", () => {
    let s = EMPTY_SEEN;
    for (let i = 0; i < MAX_CUSTOM + 3; i++) s = markSeen(s, [], i, [`Question number ${i}?`]);
    expect(s.custom).toHaveLength(MAX_CUSTOM);
    expect(s.custom.at(-1)).toBe(`Question number ${MAX_CUSTOM + 2}?`);
  });

  it("reads back what it wrote and drops anything malformed", () => {
    const s = markSeen(EMPTY_SEEN, ["a-1"], 5);
    expect(parseSeen(JSON.stringify(s))).toEqual(s);
    expect(parseSeen("not json")).toEqual(EMPTY_SEEN);
    expect(parseSeen(JSON.stringify({ version: 1, ids: { "Bad Id": 1, "ok-1": -3, "ok-2": 9 }, custom: [3] }))).toEqual({ version: 1, ids: { "ok-2": 9 }, custom: [] });
  });

  it("adds questions from the account's saved reports, keeping the later time", () => {
    const s = markSeen(EMPTY_SEEN, ["a-1"], Date.parse("2026-12-20T00:00:00Z"));
    const merged = mergeSeen(s, [
      { at: "2026-12-01T00:00:00Z", questions: [{ id: "a-1" }, { id: "b-1" }] },
      { at: "not a date", questions: [{ id: "c-1" }] },
    ]);
    expect(merged.ids).toEqual({ "a-1": Date.parse("2026-12-20T00:00:00Z"), "b-1": Date.parse("2026-12-01T00:00:00Z") });
  });

  it("draws a seed in range", () => {
    for (let i = 0; i < 20; i++) {
      const seed = randomSeed();
      expect(seed >= 0 && seed < 2 ** 31 && Number.isInteger(seed)).toBe(true);
    }
  });
});
