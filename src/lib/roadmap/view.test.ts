import { describe, expect, it } from "vitest";
import { type RoadmapSection, type RoadmapTopic, liveSections } from "./view";

const topic = (key: string, stopId: string | null): RoadmapTopic => ({
  key,
  title: key,
  summary: "",
  stopId,
  optional: false,
  level: null,
  hours: null,
  theme: null,
});
const section = (id: string, code: string, topics: RoadmapTopic[]): RoadmapSection => ({
  id,
  code,
  title: id,
  summary: "",
  href: null,
  topics,
  project: null,
});

describe("liveSections (AQ-7)", () => {
  it("leaves out coming-soon topics, hides a stage with none and renumbers the rest", () => {
    const out = liveSections([
      section("one", "1", [topic("a", "lesson-a"), topic("soon", null)]),
      section("two", "2", [topic("planned", null)]),
      section("three", "3", [topic("c", "lesson-c")]),
    ]);
    expect(out.map((s) => [s.id, s.code])).toEqual([
      ["one", "1"],
      ["three", "2"],
    ]);
    expect(out[0].topics.map((t) => t.key)).toEqual(["a"]);
  });

  it("keeps level codes as they are", () => {
    const out = liveSections([section("B1", "B1", [topic("x", null)]), section("B2", "B2", [topic("y", "lesson-y")])]);
    expect(out.map((s) => s.code)).toEqual(["B2"]);
  });
});
