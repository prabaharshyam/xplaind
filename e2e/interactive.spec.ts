import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { loadContent } from "../src/lib/content/load";
import { unfold } from "./lesson-fold";

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.use({ viewport: { width: 360, height: 740 } });

test("a roadmap topic opens its lesson straight away, and the way back lands where the learner left (RM-16)", async ({ page }) => {
  await page.goto("/roadmap/forward-deployed-engineer");
  const topic = page.getByRole("link", { name: /^Build a RAG app/ }).first();
  await topic.scrollIntoViewIfNeeded();
  const y = await page.evaluate(() => window.scrollY);
  expect(y).toBeGreaterThan(200);
  await topic.click();
  await expect(page).toHaveURL(/\/stop\/rag-app$/);
  // No side panel, and only the thin top bar: the full loading screen never shows on a page change (AQ-5).
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  await expect(page.locator("#xp-splash")).toHaveAttribute("data-state", "idle");
  // The lesson follows the roadmap it was opened from.
  const crumb = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: /^← Forward Deployed Engineer.* roadmap$/ });
  await expect(crumb).toBeVisible();
  await expect(page.getByRole("navigation", { name: /^Lessons on the Forward Deployed Engineer/ }).getByText("Next topic on this roadmap →")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  await crumb.click();
  await expect(page).toHaveURL(/\/roadmap\/forward-deployed-engineer$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(y - 150);
  // Marking a topic stays one tap away on the map itself.
  await page.getByRole("button", { name: "Mark Build a RAG app" }).first().click();
  await page.getByRole("group", { name: "Your status for Build a RAG app" }).getByRole("button", { name: "Done", exact: true }).click();
  await expect(page.getByRole("link", { name: /^Build a RAG app, Done/ }).first()).toBeVisible();
  await expect(page).toHaveURL(/\/roadmap\/forward-deployed-engineer$/);
  // XP was removed (2026-11-06). ST-1: a visitor sees the day streak only from their second day, so not yet here.
  await expect(page.getByRole("banner").getByRole("link", { name: /-day streak/ })).toHaveCount(0);
  await expect(page.getByRole("banner").getByText(/\d+ XP/)).toHaveCount(0);
});

test("the GenAI roadmap's topics open their lessons too", async ({ page }) => {
  await page.goto("/roadmap/genai-engineer");
  await page.getByRole("tabpanel").getByRole("link", { name: /^What AI, machine learning and a language model are/ }).click();
  await expect(page).toHaveURL(/\/stop\/what-is-ai$/);
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Roadmap" })).toBeVisible();
});

test("topic pages list lessons as cards", async ({ page }) => {
  await page.goto("/library/topics");
  await page.getByRole("link", { name: /^Agents/ }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Agents" })).toBeVisible();
  await expect(page.getByRole("link", { name: /The agent loop/ })).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("a lesson shows its parts and a reading guide, and no XP", async ({ page }) => {
  await page.goto("/stop/what-is-ai");
  await expect(page.getByRole("heading", { name: /Part 1 of 5/ })).toBeVisible();
  // BC-1: every lesson has the bridge card: understand it (in five languages), say it in English, the follow-up trap.
  const bridge = page.getByRole("region", { name: "From understanding it to saying it" });
  await expect(bridge.getByRole("heading", { level: 3 })).toHaveText(["1. Understand it", "2. Say it in an interview", "3. The follow-up trap"]);
  const english = await bridge.locator("li p").first().innerText();
  await bridge.getByRole("button", { name: "हिन्दी" }).click();
  await expect(bridge.locator("li p").first()).not.toHaveText(english);
  await expect(page.getByText(/\bXP\b/)).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: /Lessons on the/ }).getByText("Next topic on this roadmap →")).toBeVisible();
  expect(await overflow(page)).toBe(false);
});

test("the progress page shows the streak and counts without an account, and no XP or badges", async ({ page }) => {
  await page.addInitScript(() => {
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
    localStorage.setItem(
      "xplaind.progress.v1",
      JSON.stringify({ version: 1, freeOnly: false, stops: { "what-is-ai": { status: "done", how: "check", score: 100, updatedOn: today } } }),
    );
  });
  await page.goto("/dashboard");
  await expect(page.getByRole("region", { name: "Your numbers" }).getByText("1 day", { exact: true })).toBeVisible();
  await expect(page.getByText(/\bXP\b/)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Badges" })).toHaveCount(0);
  expect((await wcag(page)).violations).toEqual([]);
});

test("topics can be marked Learning, Done or Skip on the map, and the counts, filters and projects follow", async ({ page }) => {
  await page.goto("/roadmap/forward-deployed-engineer");
  const mark = async (n: number, label: "Learning" | "Done" | "Skip") => {
    await page.getByRole("button", { name: /^Mark / }).nth(n).click();
    await page.getByRole("group", { name: /^Your status for/ }).getByRole("button", { name: label, exact: true }).click();
    await page.getByRole("button", { name: /^Close / }).click();
  };
  await mark(0, "Done");
  await mark(1, "Learning");
  await mark(2, "Skip");
  const show = page.getByRole("group", { name: "Show topics" });
  await expect(show.getByRole("button", { name: "Done 1" })).toBeVisible();
  await expect(show.getByRole("button", { name: "Learning 1" })).toBeVisible();
  await expect(show.getByRole("button", { name: "Skipped 1" })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Roadmap finished" })).not.toHaveAttribute("aria-valuenow", "0");

  // filter to the topic being learnt
  await show.getByRole("button", { name: "Learning 1" }).click();
  await expect(page.getByRole("button", { name: /^Mark / })).toHaveCount(1);
  await show.getByRole("button", { name: /^All / }).click();

  // hide finished topics, remembered after a reload
  const before = await page.getByRole("button", { name: /^Mark / }).count();
  await page.getByLabel("Hide done and skipped").check();
  await expect(page.getByRole("button", { name: /^Mark / })).toHaveCount(before - 2);
  await page.reload();
  await expect(page.getByLabel("Hide done and skipped")).toBeChecked();
  await expect(page.getByRole("button", { name: /^Mark / })).toHaveCount(before - 2);
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);

  // projects tab: submit a stage project
  await page.getByRole("tab", { name: /Projects/ }).click();
  await expect(page).toHaveURL(/#projects$/);
  const first = page.getByRole("listitem").filter({ has: page.getByRole("heading", { level: 3 }) }).first();
  await first.getByLabel("Link to your project").fill("not a link");
  await first.getByRole("button", { name: "Mark project done" }).click();
  await expect(first.getByRole("alert")).toContainText("Paste a full web link");
  await first.getByLabel("Link to your project").fill("https://github.com/learner/doc-qa");
  await first.getByRole("button", { name: "Mark project done" }).click();
  await expect(page.getByText("1 of 6 done.")).toBeVisible();
  await expect(first.getByRole("link", { name: "https://github.com/learner/doc-qa" })).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
});

test("on every roadmap, a lesson opened from the map responds to clicks and follows that roadmap (RM-16)", async ({ page }) => {
  test.setTimeout(180_000);
  const { bundle } = loadContent(path.resolve(__dirname, "../content"));
  for (const { data: p } of bundle.goals) {
    await page.goto(`/roadmap/${p.id}`);
    await page.getByRole("tabpanel").getByRole("link", { name: /, (To do|Learning|Done|Skipped)$/ }).nth(1).click();
    await expect(page, p.id).toHaveURL(/\/stop\//);
    await expect(page.getByRole("navigation", { name: `Lessons on the ${p.name} roadmap` }), p.id).toBeVisible();
    // a plain HTML control and a React button on the lesson both respond
    await unfold(page.locator("#more-body")); // MF-1: key terms and flashcards fold on phones
    const terms = page.locator('section[aria-labelledby="terms-heading"] details').first();
    if (await terms.count()) {
      await terms.locator("summary").click();
      await expect(terms, p.id).toHaveAttribute("open", "");
    }
    const check = page.locator("#try-it").getByRole("button", { name: "Check your answers" });
    if (await check.count()) {
      await check.click();
      await expect(page.locator("#try-it").getByRole("region", { name: "Answers" }), p.id).toBeVisible();
    }
    const reveal = page.locator("#flashcards").getByRole("button", { name: "Reveal the answer" });
    if (await reveal.count()) {
      await reveal.click();
      await expect(reveal, p.id).toHaveCount(0);
    }
  }
});

test("the top bar is the same light glass on the home page and after leaving it (MO-5, GL-1)", async ({ page }) => {
  await page.goto("/");
  // GL-1: the bar is a floating capsule; its glass is drawn on the capsule's ::before layer.
  const bar = page.locator(".site-header .xp-glass").first();
  const tone = () => bar.evaluate((h) => getComputedStyle(h, "::before").backgroundColor);
  const onHome = await tone();
  expect(onHome).toMatch(/255, 255, 255|oklab\(0\.99/); // translucent white, however the browser writes it
  await page.locator('main a[href="/paths"]:visible').first().click();
  await expect(page).toHaveURL(/\/paths$/);
  await expect.poll(tone).toBe(onHome);
});

test("the phone menu closes after a page is chosen", async ({ page }) => {
  await page.goto("/");
  const menu = page.locator(".site-header details.site-menu");
  await menu.locator(":scope > summary").click();
  await expect(menu).toHaveAttribute("open", "");
  await menu.getByRole("button", { name: /^Roadmaps/ }).click();
  await menu.getByRole("link", { name: "Library", exact: true }).click();
  await expect(page).toHaveURL(/\/library$/);
  await expect(menu).not.toHaveAttribute("open");
  // Escape closes it too
  await menu.locator(":scope > summary").click();
  await expect(menu).toHaveAttribute("open", "");
  await page.keyboard.press("Escape");
  await expect(menu).not.toHaveAttribute("open");
});

test("a lesson on several roadmaps follows the one it was opened from, not just its first (RM-16)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark", reducedMotion: "reduce" });
  const page = await ctx.newPage();
  // Opened directly, Docker sits on its first roadmap.
  await page.goto("/stop/docker-basics");
  const crumbs = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(crumbs.getByRole("link", { name: /^← Forward Deployed Engineer.* roadmap$/ })).toHaveCount(0);
  // Opened from the FDE roadmap, it follows that roadmap.
  await page.goto("/roadmap/forward-deployed-engineer");
  await page.locator("main a[href='/stop/docker-basics']").last().click();
  await expect(page).toHaveURL(/\/stop\/docker-basics$/);
  await expect(crumbs.getByRole("link", { name: /^← Forward Deployed Engineer.* roadmap$/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: /^Lessons on the Forward Deployed Engineer/ })).toBeVisible();
  expect(await page.evaluate(() => document.querySelectorAll("dialog[open]").length)).toBe(0);
  await ctx.close();
});
