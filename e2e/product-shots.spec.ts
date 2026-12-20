import { expect, test } from "@playwright/test";

// AQ-2: real product screenshots on the home page, and the labelled sample report they show.

const REPORT_ALT = /A sample interview report: score 72 out of 100/;

test("the hero has no picture; Zarina's band shows the real report from 768 px, not on a phone (AQ-2, HD-5)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("[data-hero] img")).toHaveCount(0);
  const band = page.locator("#interview");
  await band.scrollIntoViewIfNeeded();
  await expect(band.locator("img:visible").and(page.getByAltText(REPORT_ALT))).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(band.locator("img:visible")).toHaveCount(0);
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
