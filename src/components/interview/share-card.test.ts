import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ShareCard } from "./share-card";

// AQ-1: the public score card shows the verdict card and skill scores, with the plain caption, and never the answers.
describe("ShareCard", () => {
  const html = renderToStaticMarkup(
    createElement(ShareCard, { role: "GenAI Engineer", on: "18 December 2026", card: { score: 82, verdict: "Hire", answered: 5, skills: [{ name: "RAG design", score: 4 }] } }),
  );

  it("shows the role, the score ring and the verdict", () => {
    expect(html).toContain("GenAI Engineer");
    expect(html).toMatch(/role="meter"[^>]*aria-label="Interview score"[^>]*aria-valuenow="82"/);
    expect(html).toContain("Verdict: </span>Hire");
    expect(html).toMatch(/aria-label="RAG design score"/);
  });

  it("uses the sentence-case caption, not the old mono label", () => {
    expect(html).toContain("AI mock interview on Xplaind");
    expect(html).not.toContain("AI mock interview · Xplaind");
  });

  it("draws Zarina as an orb, not a letter", () => {
    expect(html).toContain("data-zarina-state");
    expect(html).not.toMatch(/>Z</);
  });
});
