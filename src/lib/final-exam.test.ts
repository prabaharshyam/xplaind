import { describe, expect, it } from "vitest";
import { EXAM_MINUTES, examState, inTime, passMark, pickQuestions, score } from "./final-exam";

// A seeded random so picks are repeatable.
const seeded = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const lessons = (n: number, per: number) => Array.from({ length: n }, (_, i) => Array.from({ length: per }, (_, j) => `l${i}-${j}`));
const lessonOf = (id: string) => id.split("-")[0];

describe("EX-1 pickQuestions", () => {
  it("takes 60 questions, no repeats, one lesson each when the role has 60 or more lessons", () => {
    const picked = pickQuestions(lessons(90, 3), seeded());
    expect(picked).toHaveLength(60);
    expect(new Set(picked).size).toBe(60);
    expect(new Set(picked.map(lessonOf)).size).toBe(60);
  });
  it("covers every lesson before taking a second from any", () => {
    const picked = pickQuestions(lessons(25, 3), seeded(7));
    const counts = new Map<string, number>();
    for (const id of picked) counts.set(lessonOf(id), (counts.get(lessonOf(id)) ?? 0) + 1);
    expect(picked).toHaveLength(60);
    expect(counts.size).toBe(25);
    expect(Math.max(...counts.values()) - Math.min(...counts.values())).toBeLessThanOrEqual(1);
  });
  it("takes all it has when the pool is smaller, and skips empty lessons", () => {
    expect(pickQuestions([...lessons(18, 3), []], seeded())).toHaveLength(54);
  });
  it("differs between tries", () => {
    expect(pickQuestions(lessons(90, 3), seeded(1))).not.toEqual(pickQuestions(lessons(90, 3), seeded(2)));
  });
});

describe("EX-1 scoring", () => {
  const correct = new Map([["q1", "a"], ["q2", "b"], ["q3", "c"]]);
  it("counts right answers only for the attempt's questions", () => {
    expect(score(["q1", "q2", "q3"], { q1: "a", q2: "a", q9: "x" }, correct)).toBe(1);
    expect(score(["q1", "q2"], { q1: "a", q2: "b", q3: "c" }, correct)).toBe(2);
  });
  it("passes at 70%", () => {
    expect(passMark(60)).toBe(42);
    expect(passMark(54)).toBe(38);
  });
});

describe("EX-1 examState", () => {
  const t0 = new Date("2026-12-08T10:00:00Z");
  const at = (min: number) => new Date(t0.getTime() + min * 60_000);
  it("is locked until every lesson is done", () => {
    expect(examState(false, [], t0).status).toBe("locked");
    expect(examState(true, [], t0).status).toBe("ready");
  });
  it("runs for 60 minutes, then waits a day after a fail", () => {
    const open = [{ startedAt: t0, submittedAt: null, passed: null }];
    expect(examState(true, open, at(30))).toEqual({ status: "in_progress", endsAt: at(EXAM_MINUTES) });
    expect(examState(true, open, at(61)).status).toBe("wait");
    const failed = [{ startedAt: t0, submittedAt: at(40), passed: false }];
    expect(examState(true, failed, at(60 * 23))).toEqual({ status: "wait", retakeAt: at(60 * 24) });
    expect(examState(true, failed, at(60 * 24)).status).toBe("ready");
  });
  it("stays passed once passed", () => {
    expect(examState(true, [{ startedAt: at(5000), submittedAt: null, passed: null }, { startedAt: t0, submittedAt: at(50), passed: true }], at(6000)).status).toBe("passed");
  });
  it("takes a submit up to 2 minutes after the time is up", () => {
    expect(inTime(t0, at(61.9))).toBe(true);
    expect(inTime(t0, at(62.1))).toBe(false);
  });
});
