import { describe, expect, it } from "vitest";
import { arcSlots, interviewArc, pickForSetup, type Pickable } from "./setup";

const q = (id: string, level: string, kind: string, paths = ["genai-engineer"], topic = id.split("-")[0]): Pickable => ({
  id,
  question: `Question ${id}?`,
  short_answer: "",
  level,
  topic,
  paths,
  rubric: [],
  answer_seconds: 60,
  stop: { id: "s", title: "S" },
  kind,
});

const bank: Pickable[] = [
  q("a-1", "B1", "concept"),
  q("b-1", "B2", "scenario"),
  q("c-1", "I2", "concept"),
  q("d-1", "P1", "scenario"),
  q("e-1", "P2", "concept"),
  q("f-1", "P3", "use-case"),
  q("g-1", "P2", "concept", ["ml-engineer"]),
];

describe("picking questions for the setup (VI-11)", () => {
  it("keeps to the role, the experience level and the kind of questions when there are enough", () => {
    const got = pickForSetup(bank, { pathId: "genai-engineer", experience: "senior", style: "scenarios", count: 2, seed: 1 });
    expect(got.map((x) => x.id).sort()).toEqual(["d-1", "f-1"]);
  });

  it("widens to any kind, then nearby levels, then any level, so a narrow choice still gives a full interview", () => {
    const got = pickForSetup(bank, { pathId: "genai-engineer", experience: "senior", style: "scenarios", count: 6, seed: 1 });
    expect(got).toHaveLength(6);
    expect(new Set(got.map((x) => x.id)).size).toBe(6);
    // The exact matches come first.
    expect(got.slice(0, 2).map((x) => x.id).sort()).toEqual(["d-1", "f-1"]);
    expect(got.some((x) => x.id === "g-1")).toBe(false); // never another role's question
  });

  it("gives freshers beginner questions first", () => {
    const got = pickForSetup(bank, { pathId: null, experience: "fresher", style: "mixed", count: 2, seed: 3 });
    expect(got.map((x) => x.level).sort()).toEqual(["B1", "B2"]);
  });

  it("leaves out questions already chosen", () => {
    const got = pickForSetup(bank, { pathId: null, experience: null, style: "mixed", count: 10, seed: 3, exclude: ["a-1"] });
    expect(got.map((x) => x.id)).not.toContain("a-1");
    expect(got).toHaveLength(6);
  });

  it("is the same for the same seed", () => {
    const opts = { pathId: null, experience: "mid" as const, style: "mixed" as const, count: 3, seed: 42 };
    expect(pickForSetup(bank, opts)).toEqual(pickForSetup(bank, opts));
  });
});

describe("interview rounds (VI-29)", () => {
  const roundBank: Pickable[] = [
    q("hr-1", "B2", "real-life", ["genai-engineer"], "behavioral"),
    q("hr-2", "I1", "real-life", ["genai-engineer"], "behavioral"),
    q("sd-1", "I2", "scenario", ["ml-engineer"], "system-design"),
    q("sd-2", "P1", "scenario", ["ml-engineer"], "system-design"),
    q("rag-1", "I1", "concept"),
  ];
  it("an HR round asks only behavioural questions", () => {
    const got = pickForSetup(roundBank, { pathId: "genai-engineer", experience: null, style: "mixed", count: 2, seed: 1, round: "behavioural" });
    expect(got.map((x) => x.topic)).toEqual(["behavioral", "behavioral"]);
  });
  it("a system design round falls back to any role when the role has too few", () => {
    const got = pickForSetup(roundBank, { pathId: "genai-engineer", experience: null, style: "mixed", count: 2, seed: 1, round: "system-design" });
    expect(got.map((x) => x.topic)).toEqual(["system-design", "system-design"]);
  });
  it("the technical round keeps the usual mix", () => {
    const got = pickForSetup(roundBank, { pathId: "genai-engineer", experience: null, style: "mixed", count: 3, seed: 1 });
    expect(got).toHaveLength(3);
  });
});

describe("questions asked before come last (VI-34)", () => {
  it("draws fresh questions first, then the oldest asked ones, before questions far from the level", () => {
    const seen = { "d-1": 200, "f-1": 100 };
    const got = pickForSetup(bank, { pathId: "genai-engineer", experience: "senior", style: "scenarios", count: 6, seed: 1, seen });
    const ids = got.map((x) => x.id);
    // c-1 and e-1 are fresh and near the level; f-1 (asked longest ago) before d-1; a-1 and b-1 are far below the level.
    expect(ids.slice(0, 2).sort()).toEqual(["c-1", "e-1"]);
    expect(ids.slice(2, 4)).toEqual(["f-1", "d-1"]);
    expect(ids.slice(4).sort()).toEqual(["a-1", "b-1"]);
  });

  it("still fills the interview when every question was asked before", () => {
    const seen = Object.fromEntries(bank.map((x, i) => [x.id, i + 1]));
    expect(pickForSetup(bank, { pathId: "genai-engineer", experience: null, style: "mixed", count: 6, seed: 1, seen })).toHaveLength(6);
  });
});

describe("the shape of a real interview (VI-35)", () => {
  const drawn: Pickable[] = [
    q("s-1", "I2", "scenario"),
    q("u-1", "I2", "use-case"),
    q("c-1", "I2", "concept"),
    q("r-1", "I2", "real-life"),
    q("u-2", "I2", "use-case"),
    q("s-2", "I2", "scenario"),
  ];
  const opts = { experience: "junior" as const, style: "mixed" as const };

  it("warms up on the candidate's own work, checks an idea, then moves to applied problems and a scenario", () => {
    expect(interviewArc(drawn, 5, opts).map((x) => x.kind)).toEqual(["real-life", "concept", "use-case", "scenario", "use-case"]);
    expect(interviewArc(drawn, 3, opts).map((x) => x.kind)).toEqual(["concept", "use-case", "scenario"]);
  });

  it("gives seniors judgement instead of definitions", () => {
    expect(arcSlots(5, "senior")).not.toContain("concept");
    expect(interviewArc(drawn, 3, { ...opts, experience: "senior" }).map((x) => x.kind)).toEqual(["use-case", "scenario", "real-life"]);
  });

  it("fills a slot with the next drawn question when no question of its kind was drawn", () => {
    const noStories = drawn.filter((x) => x.kind !== "real-life");
    const got = interviewArc(noStories, 5, opts);
    expect(got).toHaveLength(5);
    expect(new Set(got.map((x) => x.id)).size).toBe(5);
  });

  it("keeps the draw as it is for the other styles and rounds", () => {
    expect(interviewArc(drawn, 3, { ...opts, style: "scenarios" })).toEqual(drawn.slice(0, 3));
    expect(interviewArc(drawn, 3, { ...opts, round: "behavioural" })).toEqual(drawn.slice(0, 3));
  });
});
