import { expect, type Locator, type Page } from "@playwright/test";

/**
 * AQ-5: a direct visit to a lesson paints its placeholder (loading.tsx) first and swaps the lesson in a moment later,
 * so wait for the swap before asking whether something on the lesson is visible.
 */
export async function lessonReady(page: Page) {
  await expect(page.locator('[role="status"]', { hasText: "Loading the lesson" })).toHaveCount(0, { timeout: 15_000 });
}

/**
 * MF-1: on a phone a lesson shows one part at a time and folds its videos and extras. A test that checks something
 * inside a folded part or row opens that fold first. On wide screens nothing is folded and this does nothing.
 * Pass a CSS locator: role locators skip hidden elements, so they find nothing inside a fold.
 */
export async function unfold(target: Locator) {
  await lessonReady(target.page());
  if ((await target.count()) === 0) return;
  const bodyId = await target.first().evaluate((el) => el.closest('[id$="-body"]')?.id ?? null);
  if (!bodyId) return;
  const toggle = target.page().locator(`button[aria-controls="${bodyId}"]`);
  if (!(await toggle.isVisible())) return;
  // A tap before the page's scripts load is lost; retry until the fold opens, without closing it again.
  await expect(async () => {
    if ((await toggle.getAttribute("aria-expanded")) !== "true") await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
  }).toPass();
}
