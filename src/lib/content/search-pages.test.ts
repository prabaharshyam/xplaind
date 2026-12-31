// SE-22: one page per search, each with an answer worth quoting, and nothing said about pay without its check date.
import { describe, expect, it } from "vitest";
import { GET, isMainPage } from "@/app/sitemap-main.xml/route";
import sitemap from "@/app/sitemap";
import { getBlogPost, getPaths, getSearchAnswer, getSwitches } from "./index";
import { payAnswer } from "./jobs";
import { faqPage } from "./structured";

const LISTED = new Set(sitemap().map((e) => new URL(e.url).pathname));

describe("pages for the searches we want to rank for (SE-22)", () => {
  it("the most searched roadmaps answer people's questions", () => {
    for (const id of ["ai-engineer", "genai-engineer", "forward-deployed-engineer", "agentic-ai-expert"]) {
      const p = getPaths().find((x) => x.id === id)!;
      expect(p.answers?.short, id).toBeTruthy();
      expect(p.answers!.faq.length, id).toBeGreaterThanOrEqual(3);
    }
  });

  it("says what a role pays only with the day it was checked (RM-6)", () => {
    for (const p of getPaths()) {
      const pay = payAnswer(p.id);
      if (pay) for (const s of pay.split(/(?<=\.) /).filter((x) => /[₹$£]/.test(x))) expect(s, p.id).toMatch(/\(checked \d{1,2} \w+ 20\d\d\)/);
    }
    expect(payAnswer("ai-engineer")).toContain("₹6 to ₹12 lakh a year with 0–2 years of experience");
    expect(payAnswer("no-such-role")).toBeNull();
  });

  it("AI basics and the career change page link only to pages in the sitemap", () => {
    for (const page of ["ai-basics", "switch"] as const) {
      const a = getSearchAnswer(page)!;
      for (const l of a.links) expect(LISTED.has(l.href), `${page}: ${l.href}`).toBe(true);
      expect(JSON.stringify(faqPage(a.faq))).toContain(a.faq[0].q);
    }
  });

  it("the top roles guide names every role on the site", () => {
    const body = getBlogPost("top-ai-roles")!.body;
    for (const p of getPaths()) expect(body, p.id).toContain(`(/roadmap/${p.id})`);
  });

  it("the main sitemap holds every roadmap, field and guide, and stays short", async () => {
    const xml = await GET().text();
    for (const p of [...getPaths().map((x) => `/roadmap/${x.id}`), ...getSwitches().map((w) => `/switch/${w.id}`), "/topics/ai-basics", "/blog/top-ai-roles", "/paths"]) expect(xml, p).toContain(`${p}</loc>`);
    expect(xml).not.toContain("/stop/");
    const n = [...LISTED].filter(isMainPage).length;
    expect(xml.match(/<url>/g)).toHaveLength(n);
    expect(n).toBeLessThan(100);
  });
});
