// VID-3: our explainer videos are for watching, not downloading.
import { expect, test } from "@playwright/test";

test("the lesson's player offers no download", async ({ page }) => {
  await page.goto("/stop/prompting-without-jargon");
  await page.getByRole("button", { name: /^Play the video/ }).click();
  const video = page.locator("video");
  await expect(video).toHaveAttribute("controlslist", "nodownload");
  await expect(video.getByRole("link")).toHaveCount(0);
  expect(await video.evaluate((v) => v.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true })))).toBe(false);
});

test("the terms say so", async ({ page }) => {
  await page.goto("/terms");
  await expect(page.getByText(/do not download, record or re-upload them/)).toBeVisible();
});
