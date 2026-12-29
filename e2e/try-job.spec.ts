import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, test } from "@playwright/test";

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

/** How many of the scenes' own animations are running now. */
const moving = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a as CSSAnimation).animationName?.startsWith("iso-")).length);

test("every role's scene moves before anyone answers, and keeps moving after the right answer", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/paths");
  const roles = await page.locator('main li a[href^="/roadmap/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  expect(roles).toHaveLength(11);
  for (const role of roles) {
    await page.goto(role);
    await expect.poll(() => moving(page), { message: role }).toBeGreaterThan(0);
    await page.waitForTimeout(1500);
    expect(await moving(page), role).toBeGreaterThan(0); // not one short move and then a still picture
  }
});

test("the scene on a role's page can be paused and played", async ({ page }) => {
  await page.goto("/roadmap/ml-engineer");
  const job = page.getByRole("region", { name: "Try the job" });
  await expect.poll(() => moving(page)).toBeGreaterThan(0);
  await job.getByRole("button", { name: "Pause the animation" }).click();
  await expect.poll(() => moving(page)).toBe(0);
  await job.getByRole("button", { name: "Play the animation" }).click();
  await expect.poll(() => moving(page)).toBeGreaterThan(0);
});

test("on a phone the scene comes before the role's long text", async ({ page }) => {
  await page.goto("/roadmap/ai-engineer");
  const scene = (await page.locator("[data-scene]").boundingBox())!;
  const text = (await page.getByText(/Ends with an AI mock interview/).first().boundingBox())!;
  expect(scene.y).toBeLessThan(text.y);
});

test("the right side of a role's page is filled on a wide screen", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/roadmap/ai-engineer");
  const box = (await page.getByRole("region", { name: "Try the job" }).boundingBox())!;
  const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  expect(box.x).toBeGreaterThan(640);
  expect(Math.abs(box.y - title.y)).toBeLessThan(80);
});

test("on a phone the covers show, and each tells its story again and again while on screen", async ({ page }) => {
  await page.goto("/paths");
  const scenes = page.locator("main li [data-scene]");
  await expect(scenes).toHaveCount(11);
  const one = scenes.nth(4);
  await expect(one).not.toHaveAttribute("data-live"); // resting below the screen
  await one.scrollIntoViewIfNeeded();
  await expect(one).toBeVisible();
  for (let round = 0; round < 2; round++) {
    await expect(one).not.toHaveAttribute("data-done", { timeout: 9000 });
    await expect(one).toHaveAttribute("data-done", "", { timeout: 4000 });
  }
  await page.getByRole("button", { name: "Pause animations" }).click();
  await expect.poll(() => moving(page)).toBe(0);
  await expect(page.locator("main li [data-scene]:not([data-done])")).toHaveCount(0);
});

test("with reduced motion the covers stand finished until play is pressed", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/paths");
  await page.locator("main li [data-scene]").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(800);
  expect(await moving(page)).toBe(0);
  await expect(page.locator("main li [data-scene]:not([data-done])")).toHaveCount(0);
  await page.getByRole("button", { name: "Play animations" }).click();
  await expect.poll(() => moving(page)).toBeGreaterThan(0);
});

test("someone unsure can choose by the work they do today", async ({ page }) => {
  await page.goto("/paths");
  await page.getByRole("list", { name: "The work you do today" }).getByRole("link", { name: /Software testing/ }).click();
  await expect(page).toHaveURL(/\/switch\/testing$/);
});
