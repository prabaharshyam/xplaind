import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// AQ-10: the lesson page at desktop widths reads like a reading app: a right rail that is never empty, side columns
// without scrollbars of their own, and a branded start screen on the explainer video.
test.describe("lesson page polish (AQ-10)", () => {
  test.use({ hasTouch: false, isMobile: false, viewport: { width: 1440, height: 900 } });

  test("the right rail shows key terms with links, and no side column scrolls on its own", async ({ page }) => {
    await page.goto("/stop/what-is-ai");
    const rail = page.getByRole("complementary", { name: "About this lesson" });
    await expect(rail).toBeVisible();
    const terms = rail.getByRole("region", { name: "Key terms" });
    await expect(terms).toBeVisible();
    expect(await terms.getByRole("link").count()).toBeGreaterThan(0);
    await expect(terms.getByRole("link").first()).toHaveAttribute("href", /^\/glossary#/);
    await expect(rail.getByRole("region", { name: "Ask about this lesson" })).toBeVisible();

    const scrollers = await page.evaluate(() => {
      const sides = [document.querySelector("aside[aria-label='About this lesson']"), document.querySelector("nav[aria-label='On this page']")?.parentElement];
      return sides
        .flatMap((side) => (side ? [side, ...side.querySelectorAll("*")] : []))
        .filter((el) => ["auto", "scroll"].includes(getComputedStyle(el).overflowY))
        .map((el) => el.outerHTML.slice(0, 120));
    });
    expect(scrollers).toEqual([]);
  });

  test("the outline opens this lesson's stage and folds the others", async ({ page }) => {
    await page.goto("/stop/what-is-ai");
    const outline = page.locator("details").filter({ hasText: /^Lessons on / }).filter({ visible: true }).first();
    // HD-8 (owner, 2026-12-21): the outline starts closed; the learner opens it.
    await expect(outline).not.toHaveAttribute("open", /.*/);
    await outline.locator("summary").click();
    await expect(outline.getByRole("link", { name: "What AI, machine learning and a language model are" })).toHaveAttribute("aria-current", "page");
    const stages = outline.locator("button[aria-expanded]");
    expect(await stages.count()).toBeGreaterThan(1);
    const open = outline.locator("button[aria-expanded='true']");
    await expect(open).toHaveCount(1);
    const was = (await open.textContent()) ?? "";
    await outline.locator("button[aria-expanded='false']").first().click();
    await expect(open).toHaveCount(1);
    await expect(open).not.toHaveText(was);
  });

  test("the video's start screen turns into the player on the first tap", async ({ page }) => {
    await page.goto("/stop/what-is-ai");
    const start = page.getByRole("button", { name: /^Play the video: .+,\s?\d+ min$/ });
    await expect(start).toBeVisible();
    await expect(page.locator("main video")).toHaveCount(0);
    await start.click();
    await expect(page.locator("main video")).toHaveAttribute("controls", "");
    await expect(start).toHaveCount(0);
  });

  test("the lesson page passes an accessibility check at desktop width", async ({ page }) => {
    await page.goto("/stop/what-is-ai");
    await expect(page.getByRole("complementary", { name: "About this lesson" })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations).toEqual([]);
  });
});
