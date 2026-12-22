import { describe, expect, it } from "vitest";
import { getGuidedPaper, getMission, getMissions } from "@/lib/content";
import { MAX_WRITEUP } from "@/lib/ai/practice-review";
import { ASK_PICKS, bestStars, buildPlan, DEFENCE_LINES, defaultChoices, defenceText, MAX_DEFENCE_LINE, missionStars, simulate, type Choices } from "./builder";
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

describe("the architecture cases (SA-2, SA-3)", () => {
  const cases = getMissions().filter((m) => m.case);
  /** Every design of a case that wins three stars. */
  const winners = (id: string): Choices[] => {
    const m = getMission(id)!;
    const all = m.slots.reduce<Choices[]>((list, s) => list.flatMap((c) => s.options.map((o) => ({ ...c, [s.id]: o.id }))), [{}]);
    return all.filter((c) => missionStars(m, simulate(m, c)) === 3);
  };

  it("has the three cases, and leaves the first mission as it was", () => {
    expect(cases.map((m) => m.id).sort()).toEqual(["bank-customer-support", "hospital-documents", "retail-refunds"]);
    expect(getMission("card-support-assistant")!.case).toBeUndefined();
  });

  it("lets a learner find every question that matters, and gives the twist one right change", () => {
    for (const m of cases) {
      expect(m.case!.questions.filter((q) => q.changes_design), m.id).toHaveLength(ASK_PICKS);
      expect(m.case!.twist.options.filter((o) => o.right), m.id).toHaveLength(1);
    }
  });

  it("never gives three stars to an unsafe design", () => {
    const must: Record<string, Choices> = {
      "bank-customer-support": { scope: "read-account", identity: "app-login", handover: "on-risk-or-doubt" },
      "hospital-documents": { person: "risky-fields", record: "draft-first" },
      "retail-refunds": { authority: "split-by-risk", limits: "code-limits", message: "message-to-form", payment: "pay-once" },
    };
    for (const [id, needed] of Object.entries(must)) {
      const won = winners(id);
      expect(won.length, id).toBeGreaterThan(0);
      for (const c of won) expect(c, id).toMatchObject(needed);
    }
    for (const c of winners("hospital-documents")) expect(c.place).not.toBe("public-service");
  });

  it("fits a full defence into one AI review, and into the downloaded design", () => {
    const full = Object.fromEntries(DEFENCE_LINES.map((l) => [l.id, "x".repeat(MAX_DEFENCE_LINE)]));
    expect(defenceText(full).length).toBeLessThanOrEqual(MAX_WRITEUP);
    expect(defenceText({ what: " " })).toBe("");
    const m = getMission("retail-refunds")!;
    const c = winners(m.id)[0];
    const plan = buildPlan(m, c, simulate(m, c), { why: "Nine in ten are small." });
    expect(plan).toContain("Why this design? Nine in ten are small.");
    expect(plan).toContain("Cost per 1,000 refunds");
    expect(plan).toContain("Log what every stage received");
    expect(buildPlan(m, c, simulate(m, c))).not.toContain("## Why this design");
  });
});
