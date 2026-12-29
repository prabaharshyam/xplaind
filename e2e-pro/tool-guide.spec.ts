// CR-1: the guides under the notes tool and the mock interview, as on the live site: for visitors, not for signed-in learners.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { signIn } from "../e2e-app/signed-in";

const BASE = "http://localhost:3300";

test("a visitor sees what the tool does and what a free account may try; a signed-in learner sees only the tool", async ({ page }) => {
  await page.goto("/ai/book");
  await expect(page.getByText("Sign up, then open your first file")).toBeVisible();
  await expect(page.getByText(/A free account includes two sets made from your files/).first()).toBeVisible();
  const notes = page.getByRole("region", { name: "From file to first test in three steps" });
  await expect(notes).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.goto("/interview/simulator");
  const interview = page.getByRole("region", { name: "Knowing the answer is not the same as saying it" });
  await expect(interview).toBeVisible();
  await expect(page.getByText("Can I try it before I buy a pass?")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);

  await signIn(page, undefined, BASE);
  await page.goto("/ai/book");
  await expect(page.locator("html")).toHaveAttribute("data-frame", "app");
  await expect(page.getByRole("heading", { name: "Choose your notes or book" })).toBeVisible();
  await expect(notes).toBeHidden();
  await page.goto("/interview/simulator");
  await expect(page.locator("html")).toHaveAttribute("data-frame", "app");
  await expect(interview).toBeHidden();
});
