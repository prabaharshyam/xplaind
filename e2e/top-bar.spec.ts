import { expect, test } from "@playwright/test";

// AQ-3 (2026-12-19, owner): three entries in the top bar, Roadmaps, Interview and Pricing, and no focus timer.
test("the laptop top bar shows Roadmaps, Interview and Pricing, and no focus timer (AQ-3)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/pricing");
  const nav = page.locator(".site-header nav.site-desktop-nav");
  await expect(nav.locator("summary")).toHaveText([/Roadmaps/, /Interview/]);
  await expect(nav.getByRole("link", { name: "Pricing", exact: true })).toBeVisible();
  for (const gone of ["Learn", "Career", "AI Studio"]) await expect(nav.locator("summary", { hasText: gone })).toHaveCount(0);
  await expect(page.locator(".site-header").getByRole("button", { name: /^Focus timer/ })).toHaveCount(0);
  await expect(page.locator(".site-header").getByRole("button", { name: "Search" })).toBeVisible();

  // The arrow keys move through an open menu, and Escape closes it and returns focus to its trigger.
  const trigger = nav.locator("summary", { hasText: "Interview" });
  await trigger.click();
  await page.keyboard.press("ArrowDown");
  await expect(nav.getByRole("link", { name: "Mock interview with Zarina" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(nav.getByRole("link", { name: "Resume review" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});

test("on a 360 px phone the top bar holds the logo, Sign up and the menu, with no overflow (AQ-3)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const header = page.locator(".site-header");
  await expect(header.getByRole("link", { name: "Xplaind home" })).toBeVisible();
  await expect(header.locator("details.site-menu > summary")).toBeVisible();
  // With accounts on, Sign up sits in the bar too; this suite builds with accounts off, where it stays in the menu.
  for (const cta of await header.locator(".site-cta").filter({ visible: true }).all()) await expect(cta).toHaveText(/Sign up/);
  const bar = header.locator(".xp-glass").first();
  expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});
