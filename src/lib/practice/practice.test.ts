import { describe, expect, it } from "vitest";
import type { Drill, Lab } from "@/lib/content/schema";
import { drillOutcome, drillResult, drillStars } from "./drill";
import { labProgram, labStars, parseScore, SCORE_MARK, visibleOutput } from "./lab";
import { EMPTY_STARS, parseStars, recordStars, starTotal } from "./stars";

const drill: Pick<Drill, "causes" | "fixes" | "result"> = {
  causes: [
    { id: "right", text: "Right", correct: true, why: "" },
    { id: "wrong", text: "Wrong", correct: false, why: "" },
  ],
  fixes: [
    { id: "a", text: "A", needed: true, harmful: false, effect: "" },
    { id: "b", text: "B", needed: true, harmful: false, effect: "" },
    { id: "noop", text: "No-op", needed: false, harmful: false, effect: "" },
    { id: "bad", text: "Bad", needed: false, harmful: true, effect: "" },
  ],
  result: { metric: "Correct", before: "50", fixed: "95", partial: "70", worse: "50, costly" },
};

describe("drills (EX-2)", () => {
  it("says what the fixes did", () => {
    expect(drillOutcome(drill, ["a", "b"])).toBe("fixed");
    expect(drillOutcome(drill, ["a", "b", "noop"])).toBe("fixed");
    expect(drillOutcome(drill, ["a"])).toBe("partial");
    expect(drillOutcome(drill, ["noop"])).toBe("unchanged");
    expect(drillOutcome(drill, ["a", "b", "bad"])).toBe("worse");
    expect(drillResult(drill, ["noop"])).toBe("50");
    expect(drillResult(drill, ["a"])).toBe("70");
  });

  it("gives the third star only for the right cause, the exact fixes and no hint", () => {
    expect(drillStars(drill, { cause: "right", fixes: ["a", "b"], hints: 0 })).toBe(3);
    expect(drillStars(drill, { cause: "right", fixes: ["a", "b"], hints: 1 })).toBe(2);
    expect(drillStars(drill, { cause: "right", fixes: ["a", "b", "noop"], hints: 0 })).toBe(2);
    expect(drillStars(drill, { cause: "wrong", fixes: ["a", "b"], hints: 0 })).toBe(1);
    expect(drillStars(drill, { cause: "right", fixes: ["a"], hints: 0 })).toBe(1);
    expect(drillStars(drill, { cause: null, fixes: ["bad"], hints: 0 })).toBe(0);
  });
});

const lab: Pick<Lab, "setup" | "metric"> = {
  setup: "DATA = [1, 2]",
  metric: { name: "Score", expression: "score()", higher_is_better: true, baseline: 0.4, targets: [0.6, 0.8, 0.95] },
};

describe("labs (EX-3)", () => {
  it("runs the setup, the learner's code, then prints the metric with a marker", () => {
    const p = labProgram(lab, "def score():\n    return 0.7");
    expect(p.indexOf("DATA = [1, 2]")).toBeLessThan(p.indexOf("def score"));
    expect(p.trim().endsWith(`print("${SCORE_MARK}", float(score()))`)).toBe(true);
  });

  it("reads the score back and hides the marker from the learner", () => {
    const out = `dev 0.9\n${SCORE_MARK} 0.83\n`;
    expect(parseScore(out)).toBe(0.83);
    expect(parseScore(`${SCORE_MARK} 0.1\n${SCORE_MARK} 0.83`)).toBe(0.83);
    expect(parseScore("Traceback ...")).toBeNull();
    expect(visibleOutput(out)).toBe("dev 0.9\n");
  });

  it("counts the targets reached, in either direction", () => {
    expect([null, 0.5, 0.6, 0.85, 0.99].map((s) => labStars(lab, s))).toEqual([0, 0, 1, 2, 3]);
    const lower = { metric: { ...lab.metric, higher_is_better: false, baseline: 900, targets: [500, 300, 200] as [number, number, number] } };
    expect([950, 400, 250, 150].map((s) => labStars(lower, s))).toEqual([0, 1, 2, 3]);
  });
});

describe("stars on the device (EX-4)", () => {
  it("keeps the best result and totals a track", () => {
    let s = recordStars(EMPTY_STARS, "drill", "d1", 2);
    s = recordStars(s, "drill", "d1", 1);
    s = recordStars(s, "lab", "l1", 3);
    expect(s.best).toEqual({ "drill:d1": 2, "lab:l1": 3 });
    expect(starTotal(s, [{ kind: "drill", id: "d1" }, { kind: "lab", id: "l1" }, { kind: "lab", id: "l2" }])).toEqual({ won: 5, of: 9 });
  });

  it("reads back what it wrote and drops anything malformed", () => {
    const s = recordStars(EMPTY_STARS, "lab", "l1", 3);
    expect(parseStars(JSON.stringify(s))).toEqual(s);
    expect(parseStars(JSON.stringify({ version: 1, best: { "lab:l1": 7, "quiz:x": 1, "drill:ok": 2 } }))).toEqual({ version: 1, best: { "drill:ok": 2 } });
    expect(parseStars("{")).toEqual(EMPTY_STARS);
  });
});
