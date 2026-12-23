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

test("on a phone the stage numbers run a relay down the spine", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto(PAGE);
  await expect(page.locator("[data-branch]").first()).toBeAttached();
  const line = Math.round(760 * 0.55);
  // Scrolls the page until number `n`'s own place is `past` px above the line, then reads where two numbers are.
  const at = (n: number, past: number) =>
    page.evaluate(async ([n, past, line]) => {
      const stages = [...document.querySelectorAll<HTMLElement>("[id^=section-][aria-labelledby]")];
      const home = (i: number) => stages[i].getBoundingClientRect().top + 28; // a number's centre in its own place
      window.scrollBy({ top: home(n) - line + past, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const mid = (i: number) => {
        const b = stages[i].querySelector("[data-runner]")!.getBoundingClientRect();
        return b.top + b.height / 2;
      };
      return { first: mid(0) - line, second: mid(1) - line, secondHome: home(1) - line };
    }, [n, past, line]);
  // Before the ring, number 1 waits in its place; after it, number 1 is on the line.
  expect((await at(0, -30)).first).toBeCloseTo(30, 0);
  expect(Math.abs((await at(0, 200)).first)).toBeLessThan(2);
  // At number 2: number 1 has stopped just above it, and number 2 takes over.
  const handover = await at(1, 0);
  expect(handover.first).toBeCloseTo(-36, 0);
  const after = await at(1, 150);
  expect(Math.abs(after.second)).toBeLessThan(2);
  expect(after.first).toBeCloseTo(-186, 0);
});
