import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// HD-14: one decision from the job on every role's page. HD-13: the drawing beside it is finished by the right call.
test("a wrong call gets a reason, the right one finishes the drawing and points to the lesson", async ({ page }) => {
  await page.goto("/roadmap/forward-deployed-engineer");
  const job = page.getByRole("region", { name: "Try the job" });
  const drawing = job.locator("[data-scene]");
  await expect(drawing).not.toHaveAttribute("data-done");

  await job.getByRole("button", { name: "Which model would you like?" }).click();
  await expect(job.getByText(/That is your call, not theirs/)).toBeVisible();
  await expect(drawing).not.toHaveAttribute("data-done");
  await expect(job.getByRole("link")).toHaveCount(0);

  await job.getByRole("button", { name: /Who will use it on Monday/ }).click();
  await expect(drawing).toHaveAttribute("data-done", "");
  await expect(job.getByRole("link", { name: "Learn it: Discovery" })).toHaveAttribute("href", "/stop/client-discovery");
  const { violations } = await new AxeBuilder({ page }).include("[aria-labelledby=try-job-h]").withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => v.id)).toEqual([]);
});

test("the moving packets on a role's page can be paused", async ({ page }) => {
  await page.goto("/roadmap/ai-engineer");
  const job = page.getByRole("region", { name: "Try the job" });
  const running = () => job.locator(".iso-run").first().evaluate((el) => getComputedStyle(el).animationPlayState);
  expect(await running()).toBe("running");
  await job.getByRole("button", { name: "Pause the animation" }).click();
  expect(await running()).toBe("paused");
  await expect(job.getByRole("button", { name: "Play the animation" })).toBeVisible();
  // A scene with nothing running has nothing to pause.
  await page.goto("/roadmap/ml-engineer");
  await expect(page.getByRole("heading", { name: "Try the job" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Pause the animation" })).toBeHidden();
});

test("the right side of a role's page is filled on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/roadmap/ai-engineer");
  const box = (await page.getByRole("region", { name: "Try the job" }).boundingBox())!;
  const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  expect(box.x).toBeGreaterThan(640);
  expect(Math.abs(box.y - title.y)).toBeLessThan(80);
});

test("the role drawings finish themselves as they scroll in, and stand finished with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/paths");
  const last = page.locator("main li [data-scene]").last();
  await expect(last).not.toHaveAttribute("data-done"); // waiting below the screen
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveAttribute("data-done", "");

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("main li [data-scene]:not([data-done])")).toHaveCount(0);
});

test("someone unsure can choose by the work they do today", async ({ page }) => {
  await page.goto("/paths");
  await page.getByRole("list", { name: "The work you do today" }).getByRole("link", { name: /Software testing/ }).click();
  await expect(page).toHaveURL(/\/switch\/testing$/);
});
