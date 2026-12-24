import { expect, test } from "@playwright/test";

// VC-2: what a second first-time visit found (24 Dec 2026): promises the pages keep, on a phone.
test.use({ viewport: { width: 360, height: 740 } });
const overflow = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test("a coding roadmap that starts after Python says which free lessons come first, and what the role needs", async ({ page }) => {
  await page.goto("/roadmap/forward-deployed-engineer");
  await expect(page.getByText("Needs about a year of Python")).toBeVisible();
  const box = page.getByRole("region", { name: "New to Python? Start here" });
  await expect(box.getByRole("link")).toHaveCount(5);
  await expect(box.getByRole("link").first()).toHaveAttribute("href", "/stop/python-setup");
  expect(await overflow(page)).toBe(false);
  // This one teaches Python inside its own first stage.
  await page.goto("/roadmap/genai-engineer");
  await expect(page.getByRole("region", { name: "New to Python? Start here" })).toHaveCount(0);
  await page.goto("/paths");
  await expect(page.getByRole("link", { name: /AI System Architect/ })).toContainText("Best if you already build or run software");
});

test("the student page speaks to students, and the hours fit a small phone", async ({ page }) => {
  await page.goto("/switch/student");
  await expect(page.getByRole("heading", { name: "Questions students and freshers ask" })).toBeVisible();
  await expect(page.getByText(/work you do today/)).toHaveCount(0);
  await expect(page.getByRole("group", { name: "Hours a week I can give:" }).getByRole("radio")).toHaveCount(6);
  await page.setViewportSize({ width: 320, height: 700 });
  expect(await overflow(page)).toBe(false);
});

test("the first starter project is a three-hour one", async ({ page }) => {
  await page.goto("/projects");
  await expect(page.locator("main a[href^='/projects/']").first()).toContainText(/3 hours/);
});
