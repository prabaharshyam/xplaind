import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// RM-17: the living map, a sample on the AI Engineer roadmap: the live layout, with a branch to every lesson.
const PAGE = "/roadmap/ai-engineer";

test("every lesson has a branch from its stage, and the pointer picks one out", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PAGE);
  const stage = page.locator("[id^=section-][aria-labelledby]").first();
  await stage.scrollIntoViewIfNeeded();
  const tiles = stage.locator("[data-tile]");
  await expect(stage.locator("[data-branch]")).toHaveCount(await tiles.count());
  await tiles.nth(1).hover();
  await expect(stage.locator("[data-branch][data-on]")).toHaveAttribute("data-branch", (await tiles.nth(1).getAttribute("data-tile"))!);
});

test("a filter redraws the branches", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto(PAGE);
  await expect(page.locator("[data-branch]").first()).toBeAttached();
  await page.getByRole("group", { name: "Show topics" }).getByRole("button", { name: /^Done/ }).click();
  await expect(page.locator("[data-branch]")).toHaveCount(0);
});

test("on a phone nothing pushes the page sideways, and reduced motion holds still", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGE);
  await expect(page.locator("[data-branch]").first()).toBeAttached();
  await expect(page.locator(".rm-light")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test("the other roadmaps keep the design they had", async ({ page }) => {
  await page.goto("/roadmap/genai-engineer");
  await expect(page.locator("[id^=section-][aria-labelledby]").first()).toBeVisible();
  await expect(page.locator("[data-hub], [data-branch]")).toHaveCount(0);
});
