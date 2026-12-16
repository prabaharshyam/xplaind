import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./signed-in";

test("the app Home: today's date and role, Continue, Today, and Ask anything into the tutor (APP-3, UX-28)", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { level: 1, name: /^(Today|\w+day \d{1,2} \w+)$/ })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: /^(Start here|Up next|Continue where you left off|Role complete)$/ })).toBeVisible();
  const today = page.getByRole("region", { name: "Today" }).getByRole("link");
  await expect(today.filter({ hasText: /drill/i })).toHaveAttribute("href", "/interview/drill");
  await expect(today.filter({ hasText: /This week's plan/ })).toHaveAttribute("href", "/plan");
  // UX-28: the four tools used most; the rest are in the rail.
  const tools = page.getByRole("region", { name: "Tools" }).getByRole("link");
  await expect(tools).toHaveCount(4);
  for (const [name, href] of [
    [/AI tutor/, "/ai/tutor"],
    [/Mock interview/, "/interview/simulator"],
    [/Flashcards/, "/practice"],
    [/Plan my week/, "/plan"],
  ] as const) {
    await expect(tools.filter({ hasText: name })).toHaveAttribute("href", href);
  }
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);

  // The question is typed into the tutor, not sent: the learner sends it.
  await page.getByRole("textbox", { name: "Ask anything about AI" }).fill("What is RAG?");
  await page.getByRole("button", { name: "Ask the AI tutor" }).click();
  await expect(page).toHaveURL(/\/ai\/tutor\?q=What\+is\+RAG%3F$/);
  // The test build has a dummy AI key (nothing is sent), so the chat is there, with the question typed in.
  await expect(page.getByRole("textbox", { name: /Ask your AI tutor|Your question|Message/ }).or(page.locator("textarea")).first()).toHaveValue("What is RAG?");
});
