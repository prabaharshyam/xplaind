import { describe, expect, it } from "vitest";
import { CheckinInput, ShipInput, toProof } from "./proof";

const writeup = "Support agents answer the same refund questions every day. I built a small assistant over our 20 policy pages and tested it on 20 real questions.";
const numbers = [
  { label: "Correct on 20 test questions", value: "17 of 20" },
  { label: "Cost per answer", value: "$0.003" },
];

describe("Proof Sprint inputs (SP-4, SP-5)", () => {
  it("needs a link, a real write-up and 2 or 3 numbers", () => {
    expect(ShipInput.safeParse({ demoUrl: "https://demo.example.com", writeup, numbers }).success).toBe(true);
    expect(ShipInput.safeParse({ demoUrl: "", repoUrl: "", writeup, numbers }).success).toBe(false);
    expect(ShipInput.safeParse({ repoUrl: "http://github.com/a/b", writeup, numbers }).success).toBe(false);
    expect(ShipInput.safeParse({ repoUrl: "javascript:alert(1)", writeup, numbers }).success).toBe(false);
    expect(ShipInput.safeParse({ repoUrl: "https://github.com/a/b", writeup: "Too short", numbers }).success).toBe(false);
    expect(ShipInput.safeParse({ repoUrl: "https://github.com/a/b", writeup, numbers: numbers.slice(0, 1) }).success).toBe(false);
  });

  it("keeps a check-in to one short line", () => {
    expect(CheckinInput.safeParse({ week: 2, shipped: "Built the test set" }).success).toBe(true);
    expect(CheckinInput.safeParse({ week: 5, shipped: "Built it" }).success).toBe(false);
    expect(CheckinInput.safeParse({ week: 1, shipped: "x".repeat(281) }).success).toBe(false);
  });
});

describe("the public proof (SP-7)", () => {
  const entry = { proof_id: "abc123def456", project_id: "rag-app-with-test-set", sprint_start: "2027-01-04", shipped_at: "2027-02-03T10:00:00Z", demo_url: "https://demo.example.com", repo_url: null, writeup, numbers, public: true };

  it("shows a shipped, public entry", () => {
    expect(toProof(entry)).toMatchObject({ id: "abc123def456", shippedOn: "2027-02-03", numbers });
  });

  it("shows nothing that is private, unshipped or malformed", () => {
    expect(toProof({ ...entry, public: false })).toBeNull();
    expect(toProof({ ...entry, shipped_at: null })).toBeNull();
    expect(toProof({ ...entry, numbers: [{ label: "x" }] })).toBeNull();
    expect(toProof({ ...entry, demo_url: null })).toBeNull();
    expect(toProof(null)).toBeNull();
  });
});
