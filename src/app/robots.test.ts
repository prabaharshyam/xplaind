import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "./robots";

describe("robots.txt (CO-4, CO-7)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("shuts out GoogleOther and SEO tool crawlers, and keeps search and AI answer crawlers in", () => {
    vi.stubEnv("ALLOW_INDEXING", "1");
    const rules = [robots().rules].flat();
    const agents = (r: (typeof rules)[number]) => [r.userAgent].flat();
    const blocked = rules.find((r) => agents(r).includes("GoogleOther"))!;
    expect(agents(blocked)).toEqual(["GoogleOther", "AhrefsBot", "MJ12bot", "SemrushBot", "SERankingBacklinksBot"]);
    expect(blocked.disallow).toBe("/");
    expect(blocked.allow).toBeUndefined();
    // Googlebot falls under "*", which stays open; the AI answer crawlers keep their own open rule.
    expect(rules.find((r) => agents(r).includes("*"))?.allow).toBe("/");
    for (const bot of ["Bingbot", "OAI-SearchBot", "PerplexityBot", "Claude-SearchBot", "Google-Extended"]) {
      expect(rules.find((r) => agents(r).includes(bot))?.allow, bot).toBe("/");
    }
  });

  it("keeps Next.js page data out of the crawl, and lists the short sitemap first (SE-22)", () => {
    vi.stubEnv("ALLOW_INDEXING", "1");
    const { rules, sitemap } = robots();
    for (const r of [rules].flat().filter((r) => r.allow === "/")) expect(r.disallow).toEqual(expect.arrayContaining(["/*?_rsc=", "/*&_rsc="]));
    expect([sitemap].flat().map((s) => new URL(s!).pathname)).toEqual(["/sitemap-main.xml", "/sitemap.xml"]);
  });
});
