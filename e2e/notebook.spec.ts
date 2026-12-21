import { expect, test } from "@playwright/test";

// HD-7 (owner, 2026-12-21: "implement this design for the entire app, end to end"): the engineer's notebook beyond the
// home page. A page banner is grid paper with the sculpture as a captioned figure (wide screens only), and the footer's
// columns are numbered like the home page's sections.
test("a page banner is a notebook page with a captioned figure on wide screens (HD-7)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/library");
  const banner = page.locator("header.page-hero");
  await expect(banner).toHaveClass(/nb-grid/);
  await expect(banner.getByText("fig. 1", { exact: false })).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: "Videos, glossary, papers and lessons" })).toBeVisible();
});

test("on a phone the banner has no figure, so the content starts on the first screen (HD-7, UX-10)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/library");
  await expect(page.locator("header.page-hero").getByText("fig. 1", { exact: false })).toBeHidden();
});

test("the footer's columns are numbered notes (HD-7)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/about");
  const footer = page.getByRole("navigation", { name: "Footer" });
  const learn = footer.getByRole("heading", { name: "Learn", exact: true }).first();
  await expect(learn).toBeVisible();
  await expect(learn).toContainText("01");
  await expect(footer.getByRole("heading", { name: "Company", exact: true }).first()).toContainText("04");
});
