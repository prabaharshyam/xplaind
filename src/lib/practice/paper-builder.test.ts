import { describe, expect, it } from "vitest";
import { getGuidedPaper, getMission } from "@/lib/content";
import { bestStars, buildPlan, defaultChoices, missionStars, simulate } from "./builder";
import { coveredPoints, paperQuestions, paperStars } from "./paper";

describe("guided papers (EX-7)", () => {
  const paper = getGuidedPaper("reciprocal-rank-fusion")!;
  const total = paperQuestions(paper).length;
  const strong =
    "RRF scores each document by adding 1/(k + rank) from every list, so it uses ranks only and needs no score calibration. k = 60 was fixed in a pilot and is not critical. On TREC it beat Condorcet and the best single system, but CombMNZ edged it on LETOR and the gains are a few percent.";

  it("finds the key points an explanation covers", () => {
    expect(coveredPoints(paper.explain.points, strong)).toHaveLength(paper.explain.points.length);
    expect(coveredPoints(paper.explain.points, "It merges search results.")).toEqual([]);
  });

  it("gives a star for two thirds of the questions, one for all, one for a good explanation", () => {
    expect(paperStars(paper, total, strong)).toBe(3);
    expect(paperStars(paper, total, "It merges lists.")).toBe(2);
    expect(paperStars(paper, Math.ceil((total * 2) / 3), "It merges lists.")).toBe(1);
    expect(paperStars(paper, 0, strong)).toBe(1);
  });
});

describe("the system builder (EX-8)", () => {
  const m = getMission("card-support-assistant")!;
  const winning = { documents: "clean-docs", chunking: "by-heading", retrieval: "hybrid", filter: "in-force", rerank: "cross-encoder", model: "mid-model", guard: "cite-check", cache: "no-cache" };

  it("starts unsolved, and the expert design wins three stars", () => {
    expect(missionStars(m, simulate(m, defaultChoices(m)))).toBe(0);
    const r = simulate(m, winning);
    expect(r).toMatchObject({ quality: 90, latency_ms: 1715, cost: 2.17, warnings: [] });
    expect(missionStars(m, r)).toBe(3);
    expect(bestStars(m)).toBe(3);
  });

  it("drops the quality of a block that lacks what it needs, and says why", () => {
    const r = simulate(m, { ...winning, documents: "raw-pdfs" });
    expect(r.warnings).toHaveLength(2);
    expect(r.warnings[0]).toMatch(/needs Cleaned, with metadata/);
    expect(r.quality).toBe(90 - 6 - 9 - 8);
  });

  it("never wins with the largest model: it breaks the cost limit", () => {
    const r = simulate(m, { ...winning, model: "large-model" });
    expect(r.cost).toBeGreaterThan(m.limits.cost);
    expect(missionStars(m, r)).toBe(0);
  });

  it("writes a build plan that says the numbers are simulated", () => {
    const plan = buildPlan(m, winning, simulate(m, winning));
    expect(plan).toMatch(/^# Build a card-support assistant/);
    expect(plan).toMatch(/not measurements/);
    expect(plan).toContain("| Retrieval | Hybrid with rank fusion |");
    expect(plan).toContain("| 90% |");
  });
});
