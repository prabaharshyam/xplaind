import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { loadContent } from "../src/lib/content/load";
import { splitStem } from "../src/lib/text";

const { bundle } = loadContent(path.resolve(__dirname, "../content"));
const bank = bundle.placement.map((q) => q.data);
const keyOf = (stem: string) => {
  const { text, code } = splitStem(stem);
  return `${text}\n${code ?? ""}`;
};
const byKey = new Map(bank.map((q) => [keyOf(q.stem), q]));

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

const wcag = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

/** Answer whatever question is on screen: "right" picks the correct option, "idk" the last option. */
async function answerCurrent(page: Page, how: "right" | "idk") {
  // The intro screen's heading shows until the first question renders.
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText("Find my level");
  const heading = (await page.getByRole("heading", { level: 1 }).textContent())!.trim();
  const code = (await page.locator("pre code").count()) ? ((await page.locator("pre code").textContent()) ?? "") : "";
  const q = byKey.get(`${heading}\n${code}`);
  expect(q, `question not found for "${heading}"`).toBeTruthy();
  if (how === "idk") {
    await page.getByLabel("I don't know").check();
  } else {
    const right = q!.options.find((o) => o.id === q!.correct)!;
    await page.getByLabel(right.text, { exact: true }).check();
  }
}

async function takeTest(page: Page, how: "right" | "idk") {
  await page.goto("/start");
  await page.getByRole("button", { name: "Take the full 10-minute test" }).click();
  for (let n = 1; n <= 12; n++) {
    await expect(page.getByText(`Question ${n} of up to 12`)).toBeVisible();
    await answerCurrent(page, how);
    await page.getByRole("button", { name: /^(Next|Finish)$/ }).click();
    const done = await expect
      .poll(async () => page.url().endsWith("/result") || (await page.getByText(`Question ${n + 1} of`).isVisible()), {
        timeout: 10_000,
      })
      .toBe(true)
      .then(() => page.url().endsWith("/result"));
    if (done) return n;
  }
  throw new Error("the test did not finish in 12 questions");
}

test.describe("placement test (PL-2, PL-3, PL-5)", () => {
  test("the start screen fits a 360px phone and passes the accessibility scan", async ({ page }) => {
    await page.goto("/start");
    await expect(page.getByRole("heading", { level: 1, name: "Find my level" })).toBeVisible();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
  });

  test("a learner who knows everything finishes 12 questions and lands at the top of the ladder", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/start");
    await page.getByText("10 hours", { exact: true }).click();
    await expect(page.getByLabel("10 hours")).toBeChecked();
    await page.getByRole("button", { name: "Take the full 10-minute test" }).click();

    // a question screen is accessible and fits the phone
    await expect(page.getByText("Question 1 of up to 12")).toBeVisible();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);

    // VC-2: one step back asks the same question again, with the answer still picked.
    const firstQuestion = (await page.getByRole("heading", { level: 1 }).textContent())!;
    await page.getByLabel("I don't know").check();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.getByText("Question 2 of up to 12")).toBeVisible();
    await page.getByRole("button", { name: "Back" }).click();
    await expect(page.getByText("Question 1 of up to 12")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(firstQuestion);
    await expect(page.getByLabel("I don't know")).toBeChecked();

    // a refresh keeps the learner's place
    await page.reload();
    await expect(page.getByText("Question 1 of up to 12")).toBeVisible();

    await page.goto("/start");
    const asked = await (async () => {
      for (let n = 1; n <= 12; n++) {
        await answerCurrent(page, "right");
        await page.getByRole("button", { name: /^(Next|Finish)$/ }).click();
        if (n < 12) await expect(page.getByText(`Question ${n + 1} of up to 12`)).toBeVisible();
      }
      return 12;
    })();
    expect(asked).toBe(12);

    await expect(page).toHaveURL(/\/result$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("top of the ladder: AI system designer");
    await expect(page.getByText("You already know Advanced 3")).toBeVisible();
    await expect(page.getByText("No gaps stood out")).toBeVisible();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);

    // refreshing keeps the result
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("top of the ladder");
    expect(errors).toEqual([]);
  });

  test("a learner who answers \"I don't know\" starts at lesson 1, kindly (PL-9)", async ({ page }) => {
    const n = await takeTest(page, "idk");
    expect(n).toBeGreaterThanOrEqual(6); // all six easy questions
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Start at Beginner 1: AI newcomer");
    await expect(page.getByText("Your roadmap begins with the basics, in plain words.")).toBeVisible();
    await expect(page.getByText(/did not pass|first learners/)).toHaveCount(0);
    // The page's main button is the first lesson, and it is the first of the next five steps too.
    const start = page.getByRole("link", { name: "Start lesson 1" });
    await expect(start).toBeInViewport();
    const first = await start.getAttribute("href");
    expect(first).toMatch(/^\/stop\//);
    await expect(page.getByRole("region", { name: "Your next five steps" }).getByRole("link").first()).toHaveAttribute("href", first!);
    await expect(page.getByRole("heading", { name: "Questions to learn from" })).toBeVisible();
    expect(await overflow(page)).toBe(false);
  });

  test("no question is wider than a 360px phone, including long code lines", async ({ page }) => {
    await page.goto("/start");
    for (const q of bank) {
      await page.evaluate(
        ([id, level]) =>
          localStorage.setItem(
            "xplaind.test.v1",
            JSON.stringify({ goal: "genai-engineer", weeklyHours: 5, state: { answers: [], level, currentId: id, done: false } }),
          ),
        [q.id, q.level],
      );
      await page.reload();
      await expect(page.getByText("Question 1 of up to 12")).toBeVisible();
      expect(await overflow(page), q.id).toBe(false);
    }
  });

  test("the result page without a saved result invites the learner to take the test", async ({ page }) => {
    await page.goto("/result");
    await expect(page.getByRole("main").getByRole("link", { name: "Find my level" })).toBeVisible();
  });

  test("the whole flow works from the home page", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("main").getByRole("link", { name: "Find my level" }).first().click();
    await expect(page).toHaveURL(/\/start$/);
  });
});

test("QS-1: the 2-minute check asks six questions and says the result is a first guess", async ({ page }) => {
  // PL-9: the role chosen before the check is offered first, and stays chosen after it.
  await page.goto("/roadmap/ai-engineer");
  await page.getByRole("button", { name: "Make this my path" }).click();
  await page.goto("/start");
  await expect(page.getByLabel("Which role is it for?")).toHaveValue("ai-engineer");
  await page.getByLabel("Which role is it for?").selectOption("ai-product-manager");
  await expect(page.getByRole("link", { name: "Open the roadmap" })).toHaveAttribute("href", "/roadmap/ai-product-manager");
  await page.getByLabel("Which role is it for?").selectOption("genai-engineer");
  await page.getByRole("button", { name: "Start the 2-minute check" }).click();
  for (let n = 1; n <= 6; n++) {
    await expect(page.getByText(`Question ${n} of up to 6`)).toBeVisible();
    await answerCurrent(page, "idk");
    await page.getByRole("button", { name: /^(Next|Finish)$/ }).click();
  }
  await expect(page).toHaveURL(/\/result$/);
  await expect(page.getByText(/This comes from the 2-minute check/)).toBeVisible();
  await expect(page.getByRole("link", { name: "Take the full test" })).toHaveAttribute("href", "/start/genai-engineer");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("xplaind.progress.v1") ?? "{}").path)).toBe("ai-engineer");
  // Only the role that was checked says "Retake".
  await page.goto("/roadmap/genai-engineer");
  await expect(page.getByRole("main").getByRole("link", { name: "Retake the level test" })).toBeVisible();
  await page.goto("/roadmap/ai-engineer");
  await expect(page.getByRole("main").getByRole("link", { name: "Find my level" })).toBeVisible();
  await page.goto("/result");
  await expect(page.getByRole("link", { name: "Start lesson 1" })).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
});
