import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// MF-1 (owner, 2026-12-18): on the sample lessons a phone shows one part at a time, and the videos and extras fold.
test("a phone reads a sample lesson one part at a time, with the videos and extras folded (MF-1)", async ({ page }) => {
  await page.goto("/stop/rag-app", { waitUntil: "networkidle" }); // taps before hydration are lost
  const part = (name: RegExp) => page.getByRole("button", { name });
  await expect(part(/What it is/)).toHaveAttribute("aria-expanded", "true");
  await expect(part(/How it works/)).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /Watch & learn/ })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("button", { name: /More for this lesson/ })).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("heading", { name: "Ask the AI tutor" })).toBeHidden();
  await expect(page.locator("#check")).toBeVisible(); // the quick check is never folded
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);

  // Marking a part done opens the next one.
  await page.getByRole("button", { name: "Mark this part done" }).first().click();
  await expect(part(/How it works/)).toHaveAttribute("aria-expanded", "true");
  await expect(part(/What it is/)).toHaveAttribute("aria-expanded", "false");

  // Any part opens on a tap; the extras open as one group.
  await part(/A worked example/).click();
  await expect(part(/A worked example/)).toHaveAttribute("aria-expanded", "true");
  await expect(part(/How it works/)).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("button", { name: /More for this lesson/ }).click();
  await expect(page.getByRole("heading", { name: /Ask the AI tutor/ })).toBeVisible();
});

test("wide screens see every sample lesson part open, with no fold buttons (MF-1)", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/stop/rag-app");
  await expect(page.getByRole("heading", { level: 2, name: /How it works/ })).toBeVisible();
  await expect(page.locator("#how-it-works-body")).toBeVisible();
  await expect(page.getByRole("button", { name: /More for this lesson/ })).toBeHidden();
  await expect(page.getByRole("heading", { name: /Ask the AI tutor/ })).toBeVisible();
});
