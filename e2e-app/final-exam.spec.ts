import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./signed-in";

// EX-1: the final exam page. The stand-in database has no finished lessons, so the exam starts locked; the running
// exam is shown by answering the page's own API call.
const a11y = async (page: import("@playwright/test").Page) =>
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);

test("the exam stays locked until every lesson is done (EX-1)", async ({ page }) => {
  await page.goto("/exam/ai-product-manager");
  await expect(page.getByRole("heading", { level: 1, name: "AI Product Manager final exam" })).toBeVisible();
  await expect(page.getByText(/multiple-choice questions from every stage/)).toBeVisible();
  await expect(page.getByText(/You have done 0 of \d+/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Start the exam" })).toHaveCount(0);
  await a11y(page);
});

test("a running exam shows the clock, counts answers and submits (EX-1)", async ({ page }) => {
  const endsAt = new Date(Date.now() + 59 * 60_000).toISOString();
  const questions = Array.from({ length: 3 }, (_, i) => ({ id: `q${i}`, stem: `Question ${i + 1}?`, options: ["a", "b", "c", "d"].map((id) => ({ id, text: `Option ${id}` })) }));
  await page.route("**/api/final-exam**", (route) =>
    route.request().method() === "PUT"
      ? route.fulfill({ json: { score: 2, total: 3, passMark: 3, passed: false, late: false, revisit: [{ id: "what-is-ai", title: "What is AI" }] } })
      : route.fulfill({ json: { lessonsDone: 19, lessonsTotal: 19, questions: 3, minutes: 60, passMark: 3, state: { status: "in_progress", endsAt }, best: null, attempt: { attemptId: "00000000-0000-4000-8000-000000000001", endsAt, questions } } }),
  );
  await page.goto("/exam/ai-product-manager");
  await expect(page.getByText("0 of 3 answered")).toBeVisible();
  await expect(page.getByLabel(/^Time left 5[89]:/)).toBeVisible();
  await page.getByRole("group", { name: "1. Question 1?" }).getByText("Option b").click();
  await expect(page.getByText("1 of 3 answered")).toBeVisible();
  await a11y(page);
  await page.screenshot({ path: "test-results/exam-running.png", fullPage: true });
  await page.getByRole("button", { name: "Submit my answers" }).click();
  await expect(page.getByRole("heading", { name: "Not this time" })).toBeVisible();
  await expect(page.getByRole("link", { name: "What is AI" })).toHaveAttribute("href", "/stop/what-is-ai");
  await page.screenshot({ path: "test-results/exam-result.png", fullPage: true });
});
