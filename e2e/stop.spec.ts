import path from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { loadContent } from "../src/lib/content/load";
import { lessonReady, unfold } from "./lesson-fold";

const noHorizontalScroll = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test("a stop page renders its lesson from MDX at 360px", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/stop/what-is-ai");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("What AI, machine learning");
  await unfold(page.locator("#courses")); // MF-1: the extras fold on phones
  await expect(page.getByRole("heading", { name: "Go deeper: the best course" })).toBeVisible();
  await expect(page.locator("#courses").getByText("Start here")).toBeVisible();
  // from the MDX body: section headings, sub-headings, a list, a table and a diagram (RM-14)
  await expect(page.getByRole("heading", { level: 2, name: "How it works" })).toBeVisible();
  await unfold(page.locator("#how-it-works-body")); // MF-1: one part open at a time on phones
  await expect(page.getByRole("heading", { level: 3, name: "Rules versus learning" })).toBeVisible();
  await unfold(page.locator("li", { hasText: "is the broad goal" }));
  await expect(page.getByRole("listitem").filter({ hasText: "is the broad goal" })).toBeVisible();
  await unfold(page.locator("th", { hasText: "Rule-based software" }));
  await expect(page.getByRole("columnheader", { name: "Rule-based software" })).toBeVisible();
  await unfold(page.locator("figure:has(svg)").first());
  await expect(page.locator("figure:has(svg)").first()).toContainText("Machine learning (ML)");
  expect(await noHorizontalScroll(page)).toBe(false);
  expect(errors).toEqual([]);
});

test("a deep lesson has an exercise with answers, flashcards that remember, and path lessons", async ({ page }) => {
  await page.goto("/stop/what-is-ai");
  const tryIt = page.getByRole("region", { name: "Sort the AI in Asha's day" });
  await expect(tryIt.getByRole("listitem").filter({ hasText: "Which is not AI at all?" })).toBeVisible();
  await tryIt.getByRole("button", { name: "Check your answers" }).click();
  await expect(tryIt.getByRole("region", { name: "Answers" })).toContainText("spreadsheet formula");

  await unfold(page.locator("#flashcards")); // MF-1: the extras fold on phones
  const cards = page.getByRole("region", { name: /Test your understanding/ });
  await expect(cards.getByText("0 of 8")).toBeVisible();
  await cards.getByRole("button", { name: "Reveal the answer" }).click();
  await expect(cards.getByText(/human judgement/)).toBeVisible();
  await cards.getByRole("button", { name: "Already knew that" }).click();
  await cards.getByRole("button", { name: "Didn't know that" }).click();
  await expect(cards.getByText("2 of 8")).toBeVisible();
  await page.reload();
  await unfold(page.locator("#flashcards"));
  await expect(page.getByRole("region", { name: /Test your understanding/ }).getByText("2 of 8")).toBeVisible();
  await page.getByRole("region", { name: /Test your understanding/ }).getByRole("button", { name: "Reset" }).click();
  await expect(page.getByRole("region", { name: /Test your understanding/ }).getByText("0 of 8")).toBeVisible();

  // on a phone, the path's lesson list sits at the end of the lesson
  await page.getByText(/^Lessons on /).filter({ visible: true }).first().click();
  await expect(page.getByRole("link", { name: "What AI, machine learning and a language model are" }).last()).toHaveAttribute("aria-current", "page");
});

test("a project check shows its brief", async ({ page }) => {
  await page.goto("/stop/use-an-assistant");
  await expect(page.getByText(/^Project: Pick a task from your own work/)).toBeVisible();
});

test("an unknown stop shows the not-found page and asks search engines to skip it", async ({ page }) => {
  // With Cache Components, the first hit on an unlisted id streams a 200 shell and
  // then renders notFound() (the page carries noindex); later hits return 404.
  // So assert what the visitor and crawlers see, not the first status code.
  await page.goto("/stop/does-not-exist");
  await expect(page.getByRole("heading", { level: 1, name: "This page hallucinated itself." })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("every stop page fits a 360px phone and passes the accessibility scan", async ({ page }) => {
  const { bundle } = loadContent(path.resolve(__dirname, "../content"));
  test.setTimeout(bundle.stops.length * 5_000); // each page is loaded and scanned
  for (const { data: stop } of bundle.stops) {
    await page.goto(`/stop/${stop.id}`);
    await expect(page.getByRole("heading", { level: 1 }), stop.id).toHaveText(stop.title);
    expect(await noHorizontalScroll(page), stop.id).toBe(false);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(violations, stop.id).toEqual([]);
  }
});

/** Test your understanding, Try it and Key terms respond to clicks on a lesson page. */
async function exerciseWidgets(page: import("@playwright/test").Page, id: string) {
  await lessonReady(page); // AQ-5
  // MF-1: sample lessons fold the extras on phones; open them first.
  const more = page.getByRole("button", { name: /More for this lesson/ });
  if (await more.isVisible())
    await expect(async () => {
      if ((await more.getAttribute("aria-expanded")) !== "true") await more.click();
      await expect(more).toHaveAttribute("aria-expanded", "true", { timeout: 1000 });
    }).toPass();
  const cards = page.locator("#flashcards");
  await cards.getByRole("button", { name: "Reveal the answer" }).click();
  await expect(cards.getByRole("button", { name: "Reveal the answer" }), id).toHaveCount(0);
  await cards.getByRole("button", { name: "Already knew that" }).click();
  await expect(cards.getByText(/^1 of \d+$/), id).toBeVisible();
  await cards.getByRole("button", { name: "Reset" }).click();

  const tryIt = page.locator("#try-it");
  await tryIt.getByRole("button", { name: "Check your answers" }).click();
  await expect(tryIt.getByRole("region", { name: "Answers" }), id).toBeVisible();

  const term = page.locator('section[aria-labelledby="terms-heading"] details').first();
  if (await term.count()) {
    await term.locator("summary").click();
    await expect(term, id).toHaveAttribute("open", "");
  }
}

// QA-3: in three parts, because one test over every lesson outgrew its seven minutes (24 Dec) and a retry then ran the whole
// job out of time. Together the parts still open every lesson.
const PARTS = 3;
for (let part = 0; part < PARTS; part++) {
  test(`on every lesson, the flashcards, Try it and key terms respond (part ${part + 1} of ${PARTS})`, async ({ page }) => {
    test.setTimeout(420_000);
    const { bundle } = loadContent(path.resolve(__dirname, "../content"));
    const lessons = bundle.stops.map((s) => s.data).filter((s) => s.exercise && s.flashcards.length > 0);
    for (const stop of lessons.filter((_, i) => i % PARTS === part)) {
      await page.goto(`/stop/${stop.id}`);
      await exerciseWidgets(page, stop.id);
    }
  });
}

test("the lesson widgets still work when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    const blocked = () => {
      throw new DOMException("blocked", "SecurityError");
    };
    Object.defineProperty(window, "localStorage", { get: blocked });
  });
  await page.goto("/stop/kpi-that-matters");
  await exerciseWidgets(page, "kpi-that-matters");
});

test("lesson diagrams are drawn as clean SVG with a text description, and no black boxes remain (RM-14)", async ({ page }) => {
  await page.goto("/stop/errors-retries-cost");
  const figure = page.locator("figure:has(svg)").first();
  await expect(figure).toBeVisible();
  await expect(figure.locator("ol li").filter({ hasText: "Success? → yes → Check stop_reason" })).toHaveCount(1);
  const darkText = await page.evaluate(() =>
    [...document.querySelectorAll("pre")].filter((p) => {
      // A transparent pre (the code runner's output, inside its own dark window, PG-7) is not a black box.
      const bg = getComputedStyle(p).backgroundColor;
      if (bg === "rgba(0, 0, 0, 0)" || bg === "transparent") return false;
      const [r, g, b] = bg.match(/\d+/g)!.map(Number);
      return r + g + b < 120;
    }).length,
  );
  expect(darkText).toBe(0);
  expect(await noHorizontalScroll(page)).toBe(false);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
});

test("LT-1: a translated lesson has its own page, its language set, and a switch back to English", async ({ page }) => {
  await page.goto("/stop/what-is-ai");
  const nav = page.getByRole("navigation", { name: "Read this lesson in" });
  // LT-4: one folded control; opening it shows every language.
  await expect(nav.locator("summary")).toContainText("English");
  await expect(nav.getByRole("link", { name: "தமிழ்" })).toBeHidden();
  await nav.locator("summary").click();
  await expect(nav.getByRole("link", { name: "தமிழ்" })).toBeVisible();
  await expect(nav.getByRole("link", { name: "English" })).toHaveAttribute("aria-current", "page");
  await expect(nav.getByRole("link", { name: "தமிழ்" })).toHaveAttribute("href", "/stop/what-is-ai/ta");
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  await page.goto("/stop/what-is-ai/ta");
  await expect(page.locator("main")).toHaveAttribute("lang", "ta");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("என்னன்னு தெரிஞ்சுக்கலாம்");
  await page.goto("/stop/what-is-ai/hi");
  await expect(page.locator("main")).toHaveAttribute("lang", "hi");
  await expect(page.getByRole("heading", { level: 2, name: "सीधा जवाब" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Read this lesson in" }).getByRole("link", { name: "English", includeHidden: true })).toHaveAttribute("href", "/stop/what-is-ai");
  // Tanglish and Hinglish: the same lesson in English letters.
  await page.goto("/stop/what-is-ai/tanglish");
  await expect(page.locator("main")).toHaveAttribute("lang", "ta-Latn");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("ennannu therinjukkalaam");
  await page.goto("/stop/what-is-ai/hinglish");
  await expect(page.getByRole("heading", { level: 2, name: "Seedha jawab" })).toBeVisible();
});
