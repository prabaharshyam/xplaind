import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { unfold } from "./lesson-fold";

// FG-1: animated lesson figures play by themselves once on screen, can be paused and stepped, stay still under
// reduced motion, and pass WCAG 2.1 AA at 360 px.
const figure = (page: import("@playwright/test").Page) => page.locator("figure[aria-label^='Animated figure']").first();
const stepOf = async (page: import("@playwright/test").Page) => Number((await figure(page).locator("p[aria-live]").innerText()).match(/^(\d+)\//)?.[1]);

test("a lesson figure plays by itself, pauses and steps (FG-1)", async ({ page }) => {
  await page.goto("/stop/neural-networks");
  const fig = figure(page);
  await unfold(fig); // MF-1: the figure's part may be folded on a phone
  await fig.scrollIntoViewIfNeeded();
  await expect.poll(() => stepOf(page), { timeout: 15_000 }).toBeGreaterThan(1);

  await fig.getByRole("button", { name: "Pause" }).click();
  const paused = await stepOf(page);
  await page.waitForTimeout(4500);
  expect(await stepOf(page)).toBe(paused);

  await fig.getByRole("button", { name: "Step 1" }).click();
  expect(await stepOf(page)).toBe(1);
  await expect(fig.getByRole("button", { name: "Previous step" })).toBeDisabled();
  await fig.getByRole("button", { name: "Next step" }).click();
  expect(await stepOf(page)).toBe(2);

  // The text alternative lists every step.
  await fig.getByText("Read the steps").click();
  await expect(fig.locator("details li")).toHaveCount(6);
});

test("under reduced motion a figure shows its last step and does not move (FG-1)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/stop/embeddings");
  const fig = figure(page);
  await unfold(fig); // MF-1: the figure's part may be folded on a phone
  await fig.scrollIntoViewIfNeeded();
  await expect(fig.locator("p[aria-live]")).toContainText("5/5");
  await page.waitForTimeout(4000);
  await expect(fig.locator("p[aria-live]")).toContainText("5/5");
  await expect(fig.getByRole("button", { name: "Play again" })).toBeVisible();
});

test("a lesson figure has no WCAG 2.1 AA problems at 360 px (FG-1)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/stop/agent-loop");
  await unfold(figure(page)); // MF-1
  await figure(page).scrollIntoViewIfNeeded();
  const r = await new AxeBuilder({ page }).include("figure[aria-label^='Animated figure']").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
});

test("a translated lesson shows the English figure until it is translated (FG-1)", async ({ page }) => {
  await page.goto("/stop/transformers-explained/ta");
  await unfold(figure(page)); // MF-1
  await expect(figure(page)).toBeVisible();
});
