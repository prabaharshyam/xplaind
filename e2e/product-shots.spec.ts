import { expect, test } from "@playwright/test";

// AQ-2: real product screenshots on the home page, and the labelled sample report they show.

const REPORT_ALT = /A sample interview report: score 72 out of 100/;

test("the hero shows the real report picture from 1280 px, and no picture on a phone (AQ-2)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const hero = page.locator("[data-hero]");
  await expect(hero.locator("img:visible").and(page.getByAltText(REPORT_ALT))).toHaveCount(1);
  await expect(hero.locator("img:visible").and(page.getByAltText(REPORT_ALT))).toBeInViewport();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(hero.locator("img:visible")).toHaveCount(0);
});

test("the home story never shows two screens at once while it changes (AQ-2)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const story = page.locator(".story-screen").first();
  await story.scrollIntoViewIfNeeded();
  // Count the screens that can be seen (not hidden and not fully faded) every 100 ms while the page scrolls through the story.
  const counts = await page.evaluate(async () => {
    const seen = () =>
      [...document.querySelectorAll(".story-screen")].filter((el) => {
        const s = getComputedStyle(el);
        return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.01;
      }).length;
    const list = document.querySelector("[data-story]")!;
    const top = list.getBoundingClientRect().top + window.scrollY - 200;
    const bottom = top + list.getBoundingClientRect().height;
    const out: number[] = [];
    for (let y = top; y < bottom; y += 120) {
      window.scrollTo(0, y);
      for (let i = 0; i < 3; i++) {
        await new Promise((r) => setTimeout(r, 100));
        out.push(seen());
      }
    }
    return out;
  });
  expect(Math.max(...counts)).toBeLessThanOrEqual(1);
  expect(counts).toContain(1);
});

test("the sample report is labelled as a sample (AQ-2)", async ({ page }) => {
  await page.goto("/interview/sample-report");
  await expect(page.getByText("Sample report. This is what you get after a practice interview.")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Generative AI & LLM Engineer");
  await expect(page.getByText("72", { exact: true }).first()).toBeVisible();
});

test("the simulator's sample report link opens the sample page (AQ-2)", async ({ page }) => {
  await page.goto("/interview/simulator");
  await expect(page.getByRole("link", { name: "See a sample report" }).first()).toHaveAttribute("href", "/interview/sample-report");
});
