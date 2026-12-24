import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator } from "@playwright/test";

// A click before the page's scripts load is lost; retry until the switch answers, without toggling it twice.
const turnOn = (toggle: Locator) =>
  expect(async () => {
    if ((await toggle.getAttribute("aria-checked")) !== "true") await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", "true", { timeout: 1000 });
  }).toPass();

// FM-1: focus mode on lesson pages hides everything but the lesson, is remembered on this device, and stays on lessons.
test("focus mode leaves only the lesson, survives a reload, ends with Esc and never follows the learner off lessons (FM-1)", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/stop/rag-app");
  const toggle = page.getByRole("switch", { name: "Focus mode" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeVisible();

  await page.evaluate(() => window.scrollTo(0, 300)); // VC-2: the bar comes with the first scroll
  // The switch sits in the lesson bar, which stays put, so it does not move when it is turned on (owner).
  const before = await toggle.boundingBox();
  await turnOn(toggle);
  const after = await toggle.boundingBox();
  expect([Math.round(after!.x), Math.round(after!.y)]).toEqual([Math.round(before!.x), Math.round(before!.y)]);
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.getByRole("navigation", { name: "On this page" })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Breadcrumb" })).toBeHidden();
  await expect(page.getByRole("heading", { level: 1, name: "Build a RAG app" })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Done/ }).first()).toBeVisible(); // the lesson bar stays
  await expect(toggle).toBeInViewport();
  await expect(page.locator("html")).not.toHaveAttribute("data-focus-fade"); // FM-2: the fade back has finished
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);

  await page.reload();
  await expect(page.getByRole("switch", { name: "Focus mode" })).toHaveAttribute("aria-checked", "true");
  await expect(page.locator(".site-header")).toBeHidden();

  // Other pages keep their menu.
  await page.goto("/library");
  await expect(page.locator(".site-header")).toBeVisible();

  await page.goto("/stop/rag-app");
  await expect(page.getByRole("switch", { name: "Focus mode" })).toHaveAttribute("aria-checked", "true"); // hydrated
  await page.keyboard.press("Escape");
  await expect(page.getByRole("switch", { name: "Focus mode" })).toHaveAttribute("aria-checked", "false");
  await expect(page.locator(".site-header")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("switch", { name: "Focus mode" })).toHaveAttribute("aria-checked", "false");
});

// FM-3 (owner, 2026-12-18): phones get no switch, and a choice stored on a wide screen changes nothing there.
test("phones have no focus switch and keep their menu even with focus mode stored (FM-3)", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("xp-focus", "1"));
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/stop/rag-app");
    await expect(page.getByRole("button", { name: /^Done/ }).first()).toBeVisible();
    await expect(page.getByRole("switch", { name: "Focus mode" })).toBeHidden();
    // Focus mode removes the menu with display: none; on phones it must stay (it may still slide away while reading).
    await expect(page.locator(".site-header")).not.toHaveCSS("display", "none");
    // The bar fits: previous, Learning, Done, Skip and next.
    expect(await page.locator(".lx-trackbar > div").evaluate((row) => row.scrollWidth <= row.clientWidth), `${width} px`).toBe(true);
  }
});

test("focus mode still works for the page when the browser blocks storage (FM-1)", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get: () => {
        throw new DOMException("blocked", "SecurityError");
      },
    });
  });
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/stop/rag-app");
  const toggle = page.getByRole("switch", { name: "Focus mode" });
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await page.evaluate(() => window.scrollTo(0, 300)); // VC-2: the bar comes with the first scroll
  await turnOn(toggle);
  await expect(page.locator(".site-header")).toBeHidden();
});

// FM-2: switching fades rather than snaps, and the paragraph the reader is on stays where it was on screen.
test("switching focus mode fades and keeps the reader's place (FM-2)", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/stop/rag-app", { waitUntil: "networkidle" }); // measure after the page has settled
  const toggle = page.getByRole("switch", { name: "Focus mode" });
  const para = page.locator(".lesson-main p").nth(8);
  await para.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, -window.innerHeight / 4));
  await page.waitForTimeout(300);
  const before = (await para.boundingBox())!.y;
  await turnOn(toggle);
  await expect(page.locator("html")).not.toHaveAttribute("data-focus-fade");
  await expect(page.locator(".site-header")).toBeHidden();
  expect(Math.abs((await para.boundingBox())!.y - before)).toBeLessThan(80);
  await toggle.click();
  await expect(page.locator("html")).not.toHaveAttribute("data-focus-fade");
  await expect(page.locator(".site-header")).toBeVisible();
  expect(Math.abs((await para.boundingBox())!.y - before)).toBeLessThan(80);
});
