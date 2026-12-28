// LF-1: "How did this lesson feel?" at the end of a lesson, for a signed-in learner.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signIn } from "./signed-in";

test("one tap says how a lesson felt, it is kept, and a second tap takes it back", async ({ page }) => {
  await signIn(page);
  const sent: unknown[] = [];
  page.on("request", (r) => void (r.url().endsWith("/api/lesson-feedback") && sent.push(r.postDataJSON())));
  await page.goto("/stop/prompting-without-jargon");
  const box = page.getByRole("region", { name: "How did this lesson feel?" });
  const lost = box.getByRole("button", { name: "Lost me" });
  await lost.click();
  await expect(box.getByRole("status")).toContainText("Thank you");
  await expect(lost).toHaveAttribute("aria-pressed", "true");
  expect((await new AxeBuilder({ page }).include("section[aria-labelledby=feel-h]").analyze()).violations).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await page.reload();
  await expect(lost).toHaveAttribute("aria-pressed", "true");
  await lost.click();
  await expect(box.getByRole("status")).toHaveText("Taken back.");
  await expect(lost).toHaveAttribute("aria-pressed", "false");
  expect(sent).toEqual([
    { stopId: "prompting-without-jargon", lang: "en", feeling: "lost" },
    { stopId: "prompting-without-jargon", lang: "en", feeling: null },
  ]);
});

test("a failed save says so and keeps the earlier answer", async ({ page }) => {
  await signIn(page);
  await page.route("**/api/lesson-feedback", (r) => r.fulfill({ status: 500, json: { error: "down" } }));
  await page.goto("/stop/prompting-without-jargon");
  const box = page.getByRole("region", { name: "How did this lesson feel?" });
  await box.getByRole("button", { name: "Loved it" }).click();
  await expect(box.getByRole("status")).toContainText("could not save");
  await expect(box.getByRole("button", { name: "Loved it" })).toHaveAttribute("aria-pressed", "false");
});

test("a visitor without an account is not asked", async ({ page }) => {
  await page.goto("/stop/prompting-without-jargon");
  await expect(page.getByRole("heading", { name: "How did this lesson feel?" })).toHaveCount(0);
});
