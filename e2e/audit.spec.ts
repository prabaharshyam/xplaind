// The 28 Dec 2026 site audit: every key page answers with real text, one canonical address and a share picture, before any
// script runs, and says nothing the audit found: a countdown, a used-up AI allowance or a count of zero.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

const wcag = (page: Page) => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

const PAGES = ["/", "/pricing", "/paths", "/roadmap/ai-engineer", "/roadmap/genai-engineer", "/interview", "/interview/for/ai-engineer", "/projects", "/projects/rag-app-with-test-set", "/how-we-rank", "/about", "/stories", "/samples", "/compare", "/compare/xplaind-vs-roadmap-sh", "/compare/xplaind-vs-deeplearning-ai", "/compare/xplaind-vs-bootcamps", "/changelog", "/switch", "/switch/testing"];

for (const path of PAGES)
  test(`${path} is complete in its HTML`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    const html = await res.text();
    expect(html).toMatch(/<h1[^>]*>/);
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
    expect(new URL(canonical!).pathname).toBe(path);
    expect(html).toContain('property="og:image"');
    expect(html).not.toMatch(/turns are used|You have used today|30:00|xplaind\.in\//i);
    expect(html).not.toMatch(/>0<\/(span|dd|b)>\s*<[^>]+>\s*(lessons|questions|courses|guided projects)/i);
  });

test("the job and role addresses people guess land on the right page", async ({ request }) => {
  for (const [from, to] of [
    ["/roadmaps", "/paths"],
    ["/roadmaps/ai-engineer", "/roadmap/ai-engineer"],
    ["/switch-to-ai/production-support", "/switch/application-support"],
    ["/switch-to-ai/software-testing", "/switch/testing"],
    ["/switch-to-ai/cloud-operations", "/switch/infrastructure"],
    ["/switch-to-ai/non-it", "/switch/other-jobs"],
    ["/interview-questions/ml-engineer", "/interview/for/ml-engineer"],
  ]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(new URL(res.headers().location, "http://x").pathname, from).toBe(to);
    expect((await request.get(from)).status(), from).toBe(200);
  }
});

test("llms.txt states the prices, what is free and the languages", async ({ request }) => {
  const txt = await (await request.get("/llms.txt")).text();
  for (const s of ["## Facts", "₹1,197", "7 January 2027", "Tamil, Hindi, Tanglish, Hinglish", "11 AI role roadmaps", "/compare/xplaind-vs-roadmap-sh", "/changelog"]) expect(txt).toContain(s);
});

test("a starter kit downloads as a zip, and only for a capstone", async ({ request }) => {
  const res = await request.get("/projects/rag-app-with-test-set/starter");
  expect(res.headers()["content-type"]).toBe("application/zip");
  expect((await res.body()).subarray(0, 2).toString()).toBe("PK");
  expect((await request.get("/projects/csv-cleaning-script/starter")).status()).toBe(404);
});

for (const path of ["/samples", "/compare", "/compare/xplaind-vs-roadmap-sh", "/changelog", "/projects/rag-app-with-test-set", "/roadmap/ai-engineer", "/interview/for/ai-engineer", "/about", "/stories", "/"])
  test(`${path} fits the screen and passes the accessibility scan`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
  });
