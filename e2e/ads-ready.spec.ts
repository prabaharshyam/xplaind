// ADS-1, ADS-4, ADS-5: what someone meets after tapping an ad.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const JOBS = ["application-support", "developer", "infrastructure", "other-jobs", "student", "testing"];

test("each job page shows the answer, one button and a learner's line on the first phone screen", async ({ page }) => {
  for (const job of JOBS) {
    await page.goto(`/switch/${job}`);
    const go = page.getByRole("link", { name: "See my free roadmap" });
    await expect(go).toBeInViewport({ ratio: 1 });
    await expect(go).toHaveAttribute("href", /^\/roadmap\//);
    await expect(page.locator("main figure blockquote").first()).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  }
});

test("the button follows down the page on a phone and steps aside at the end", async ({ page }) => {
  await page.goto("/switch/testing");
  const bar = page.locator("[data-job-bar]");
  await expect(bar).toHaveCount(0);
  await page.locator("#month-h").scrollIntoViewIfNeeded();
  await expect(bar.getByRole("link", { name: "See my roadmap" })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze()).violations).toEqual([]);
  await page.locator("#next-h").scrollIntoViewIfNeeded();
  await expect(bar).toHaveCount(0);
  // The full answer, which search engines are given, is on the page too.
  await expect(page.locator("main details").first()).toContainText("Testing AI is one of the fastest-growing needs");
});

test("an ad click skips the loading screen", async ({ page }) => {
  await page.goto("/switch/testing?utm_source=instagram&fbclid=x", { waitUntil: "commit" });
  await expect(page.locator("#xp-splash")).toHaveAttribute("data-state", "idle", { timeout: 1_000 });
});

test("with no ad ids there is no choice to make and no ad tag", async ({ page }) => {
  const calls: string[] = [];
  page.on("request", (r) => /facebook|googletagmanager|doubleclick/.test(r.url()) && calls.push(r.url()));
  await page.goto("/privacy");
  await expect(page.getByText("We use no advertising or tracking cookies.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Ad choices" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Ad tracking choice" })).toHaveCount(0);
  expect(calls).toEqual([]);
});
