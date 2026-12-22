import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { unfold } from "./lesson-fold";

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const wcag = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

test("the glossary lists terms A to Z and links each to its lessons", async ({ page }) => {
  await page.goto("/glossary");
  await expect(page.getByRole("heading", { level: 1, name: "AI glossary" })).toBeVisible();
  const embedding = page.locator("#embedding");
  await expect(embedding.locator("dt")).toContainText("Embedding");
  await expect(embedding.getByRole("link", { name: "Embeddings", exact: true })).toHaveAttribute("href", "/stop/embeddings");
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("an explainer lesson shows its sections, key terms and the course after the text", async ({ page }) => {
  await page.goto("/stop/embeddings");
  const main = page.getByRole("main");
  await unfold(main.locator('section[aria-labelledby="terms-heading"]')); // MF-1: the extras fold on phones
  for (const h of ["What it is", "How it works", "A worked example", "Common mistakes", "Practice", "Key terms"]) {
    await expect(main.getByRole("heading", { level: 2, name: h })).toBeVisible();
  }
  await main.locator("summary", { hasText: "Cosine similarity" }).click(); // key terms open in place
  await expect(main.getByRole("link", { name: "More in the glossary" }).first()).toHaveAttribute("href", "/glossary#cosine-similarity");
  await expect(main.getByRole("heading", { level: 2, name: "Go deeper: the best course" })).toBeVisible();
  // the video lessons sit in the Watch & learn panel, not repeated after the text
  await unfold(main.locator("#learn-top")); // MF-1: the videos fold into one row on phones
  await expect(main.locator("#learn-top")).toBeVisible();
  await expect(main.locator("#courses").getByText("Video lesson")).toHaveCount(0);
  // and courses and articles sit after the text, not in the panel
  await expect(main.locator("#learn-top").getByText(/^(Course|Article)$/)).toHaveCount(0);
  expect(await overflow(page)).toBe(false); // the code sample scrolls inside its box
  expect((await wcag(page)).violations).toEqual([]);
});

test("the glossary search narrows the terms as you type (SE-10)", async ({ page }) => {
  await page.goto("/glossary");
  const box = page.getByRole("searchbox", { name: "Search the glossary" });
  await box.fill("embedding");
  await expect(page.getByText(/\d+ terms? match/)).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Letters" })).toBeHidden();
  await expect(page.locator("[data-glossary-term]:visible").first()).toContainText(/embedding/i);
  await box.fill("zzzz-not-a-term");
  await expect(page.getByText(/No term matches/)).toBeVisible();
  await box.fill("");
  await expect(page.getByRole("navigation", { name: "Letters" })).toBeVisible();
});
