import { describe, expect, it } from "vitest";
import { currentPathId, lessonCountLabel, liveStages, liveTopicCount, startFor, testHref } from "./paths";

const known = ["genai-engineer", "forward-deployed-engineer", "ai-for-beginners"];

describe("currentPathId", () => {
  it("prefers the chosen path, then the tested one, then the default", () => {
    expect(currentPathId(known, "ai-for-beginners", "forward-deployed-engineer")).toBe("ai-for-beginners");
    expect(currentPathId(known, null, "forward-deployed-engineer")).toBe("forward-deployed-engineer");
    expect(currentPathId(known)).toBe("genai-engineer");
  });

  it("ignores a path that no longer exists", () => {
    expect(currentPathId(known, "retired-path", "also-gone")).toBe("genai-engineer");
  });
});

describe("startFor", () => {
  it("uses the tested level only on a path with the level test", () => {
    expect(startFor({ placement: "ladder" }, "I2")).toBe("I2");
    expect(startFor({ placement: "none" }, "I2")).toBe("B1");
    expect(startFor({ placement: "ladder" }, null)).toBe("B1");
  });
});

describe("testHref", () => {
  it("is the role's own page, for every role (PL-9)", () => {
    expect(testHref("genai-engineer")).toBe("/start/genai-engineer");
    expect(testHref("forward-deployed-engineer")).toBe("/start/forward-deployed-engineer");
  });
});

describe("liveTopicCount and liveStages (AQ-7)", () => {
  const lesson = (id: string) => ({ id });
  const path = {
    stages: [
      { lessons: [lesson("a"), lesson("b")], planned: [{ title: "Coming later", summary: "" }] },
      { lessons: [], planned: [{ title: "Only planned", summary: "" }] },
      { lessons: [lesson("b"), lesson("c")], planned: [] },
    ],
  };

  it("counts written lessons once and ignores coming-soon topics", () => {
    expect(liveTopicCount(path)).toBe(3);
  });

  it("hides a stage with no written lesson", () => {
    expect(liveStages(path.stages).map((s) => s.lessons.length)).toEqual([2, 2]);
  });
});

describe("lessonCountLabel (CQ-10)", () => {
  it("names the expert share, and leaves it out when there is none", () => {
    expect(lessonCountLabel({ all: 112, expert: 32 })).toBe("112 lessons, 32 expert");
    expect(lessonCountLabel({ all: 40, expert: 0 })).toBe("40 lessons");
  });
});
