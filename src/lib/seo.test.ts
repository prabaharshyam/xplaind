import { describe, expect, it } from "vitest";
import { clip, clipSentences, fitTitle, inSentence, pageMeta, roadmapTitles, titleCase, translatedTitles } from "./seo";
import { breadcrumbGraph } from "./breadcrumbs";
import { getSwitches } from "./content";

describe("search titles (SE-3, SE-8)", () => {
  it("keeps the most descriptive variant that fits, and the brand only when it still fits", () => {
    expect(fitTitle(["AI Engineer Salary in India 2026 & AI Jobs for Freshers", "AI Jobs"])).toEqual({
      text: "AI Engineer Salary in India 2026 & AI Jobs for Freshers",
      brand: false,
    });
    expect(fitTitle(["Free AI Tutor for Learning AI"])).toEqual({ text: "Free AI Tutor for Learning AI", brand: true });
  });

  it("clips the last variant when none fits", () => {
    const long = "x ".repeat(50).trim();
    const { text, brand } = fitTitle([long]);
    expect(text.length).toBeLessThanOrEqual(60);
    expect(brand).toBe(false);
  });

  it("never gives a title over 60 characters for any role roadmap", () => {
    for (const name of ["AI Engineer", "AI Governance & Compliance Specialist", "Forward Deployed Engineer (FDE)"]) {
      const { text, brand } = fitTitle(roadmapTitles(name, "2026"));
      expect(text.length + (brand ? " | Xplaind".length : 0)).toBeLessThanOrEqual(60);
      expect(text).toContain(name);
    }
  });

  it("title-cases topic names but leaves small words and acronyms", () => {
    expect(titleCase("Data structures and algorithms")).toBe("Data Structures and Algorithms");
    expect(titleCase("Retrieval and RAG")).toBe("Retrieval and RAG");
    expect(titleCase("AI basics")).toBe("AI Basics");
    expect(inSentence("Data structures and algorithms")).toBe("data structures and algorithms");
    expect(inSentence("AI basics")).toBe("AI basics");
  });

  it("pageMeta clips the description and shares the fullest title", () => {
    const m = pageMeta({ title: ["A very descriptive page title that is long", "Short"], description: "word ".repeat(60), path: "/x" });
    expect(String(m.description).length).toBeLessThanOrEqual(155);
    expect(m.openGraph?.title).toBe("A very descriptive page title that is long");
    expect(m.alternates?.canonical).toBe("/x");
    expect(clip("short")).toBe("short");
  });
});

describe("search descriptions and titles that read as finished (CR-2)", () => {
  const long = "RAG gives a model your own documents to read before it answers, so it can use facts it was never trained on. It works in two steps: find the right passages, then write the answer from them, with sources.";

  it("ends a long description on a whole sentence, and falls back to a word when the sentence is too short or too long", () => {
    expect(clipSentences(long)).toBe("RAG gives a model your own documents to read before it answers, so it can use facts it was never trained on.");
    expect(clipSentences(`Yes. ${"word ".repeat(60)}`)).toMatch(/…$/);
    expect(clipSentences("word ".repeat(60)).length).toBeLessThanOrEqual(155);
    expect(clipSentences("Short one.")).toBe("Short one.");
    expect(clipSentences(`${"word ".repeat(18)}tools, e.g. Python and ${"more ".repeat(30)}`)).not.toMatch(/e\.g\.$/);
  });

  it("gives each translation of a lesson its own title that fits", () => {
    const pick = (t: string, l: string) => fitTitle(translatedTitles(t, l)).text;
    expect(pick("Agent loop", "Tamil")).toBe("Agent loop: explained in Tamil");
    const langs = ["Tamil", "Hindi", "Tanglish", "Hinglish"].map((l) => pick("Same feature, two systems: keeping training and serving consistent", l));
    expect(new Set(langs).size).toBe(4);
    for (const t of langs) expect(t.length).toBeLessThanOrEqual(60);
  });

  it("shows every Switch to AI title in full, and no two alike", () => {
    const titles = getSwitches().map((w) => fitTitle([w.seo_title]).text);
    for (const t of titles) expect(t).not.toContain("…");
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("writes the crumbs a page shows as a breadcrumb list, the page itself last", () => {
    const g = breadcrumbGraph([{ href: "/practice", label: "Practice" }], "Turn your notes into tests") as { itemListElement: { position: number; name: string; item?: string }[] };
    expect(g.itemListElement.map((i) => [i.position, i.name, i.item?.replace(/^https?:\/\/[^/]+/, "")])).toEqual([[1, "Practice", "/practice"], [2, "Turn your notes into tests", undefined]]);
  });
});
