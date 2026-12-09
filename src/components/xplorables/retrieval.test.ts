import { describe, expect, it } from "vitest";
import { PASSAGES, QUESTIONS, fuse, keywordScores, rank } from "./retrieval";

const top3 = (qid: string) => {
  const q = QUESTIONS.find((x) => x.id === qid)!;
  const kw = rank(keywordScores(q.q), false);
  const mean = rank(q.meaning, true);
  const ids = (l: { i: number }[]) => l.slice(0, 3).map((x) => PASSAGES[x.i].id);
  return { answer: q.answer, kw: ids(kw), mean: ids(mean), hybrid: ids(fuse([kw, mean])) };
};

describe("retrieval", () => {
  it("keyword search misses the reworded question, meaning search finds it", () => {
    const r = top3("q2");
    expect(r.kw).not.toContain(r.answer);
    expect(r.mean[0]).toBe(r.answer);
  });
  it("meaning search misses the exact code, keyword search finds it", () => {
    const r = top3("q3");
    expect(r.kw[0]).toBe(r.answer);
    expect(r.mean).not.toContain(r.answer);
  });
  it("the hybrid list always contains the right passage", () => {
    for (const q of QUESTIONS) expect(top3(q.id).hybrid).toContain(q.answer);
  });
  it("has one meaning score per passage", () => {
    for (const q of QUESTIONS) expect(q.meaning).toHaveLength(PASSAGES.length);
  });
});
