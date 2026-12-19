import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { XPLORABLES } from "../src/lib/xplorables/catalog";
import { unfold } from "./lesson-fold";

test.use({ viewport: { width: 360, height: 800 } });
const overflow = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test("the Xplorables hub lists every lab, and each lab page loads, fits a phone and passes the accessibility scan (XP-1)", async ({ page }) => {
  test.setTimeout(XPLORABLES.length * 8_000 + 20_000);
  await page.goto("/xplorables");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const x of XPLORABLES) await expect(page.getByRole("link", { name: new RegExp(x.title) })).toBeVisible();
  expect(await overflow(page)).toBe(false);
  for (const x of XPLORABLES) {
    await page.goto(`/xplorables/${x.id}`);
    await expect(page.getByRole("heading", { level: 1, name: x.title }), x.id).toBeVisible();
    await expect(page.getByRole("heading", { name: "What to notice" }), x.id).toBeVisible();
    await expect(page.locator("main input, main button").first(), x.id).toBeVisible();
    expect(await overflow(page), x.id).toBe(false);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations, x.id).toEqual([]);
  }
});

test("a lesson links to its Xplorables, and a lab responds to its controls (XP-1)", async ({ page }) => {
  await page.goto("/stop/how-models-pick-words");
  await unfold(page.locator('section[aria-labelledby="xplore-h"]')); // MF-1: the extras fold on phones
  const card = page.getByRole("region", { name: "Play with the idea" });
  await card.getByRole("link", { name: /temperature/i }).click();
  await expect(page).toHaveURL(/\/xplorables\/temperature$/);
  await page.getByRole("button", { name: "Draw 10 next words" }).click();
  await expect(page.getByText("Ten draws")).toBeVisible();
});
