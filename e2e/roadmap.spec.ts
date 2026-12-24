import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { lessonReady, unfold } from "./lesson-fold";

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const wcag = (page: Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

/** A saved result with no answers places the learner at B1 with no gaps. */
async function seedB1Result(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("xplaind.attempt.v1")) {
      localStorage.setItem(
        "xplaind.attempt.v1",
        JSON.stringify({ version: 1, goal: "genai-engineer", weeklyHours: 5, completedOn: "2026-10-25", answers: [] }),
      );
    }
  });
}

test.describe("roadmap (RM-1)", () => {
  test("shows all nine stages as a path, signed out, at 360px", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/roadmap/genai-engineer");
    await expect(page.getByRole("heading", { level: 1, name: "Generative AI & LLM Engineer" })).toBeVisible();
    for (const level of ["Beginner 1", "Beginner 2", "Beginner 3", "Intermediate 1", "Intermediate 2", "Intermediate 3", "Advanced 1", "Advanced 2", "Advanced 3"]) {
      await expect(page.getByRole("heading", { level: 2, name: new RegExp(`^${level}: `) })).toBeVisible();
    }
    await expect(page.getByRole("main").getByRole("link", { name: "Find my level" })).toBeVisible();
    // AQ-7: topics with no lesson yet are not shown; each stage's project still is
    await expect(page.getByText(/coming soon/i)).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Stage project.*Three checked prompts for a real work task/ })).toBeVisible();
    await expect(page.getByRole("tab", { name: /Projects \(9\)/ })).toBeVisible();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
    expect(errors).toEqual([]);
  });

  test("marks the start level from the saved result and ticks a skipped stop", async ({ page }) => {
    await seedB1Result(page);
    await page.goto("/stop/what-is-ai");
    await page.evaluate(() => window.scrollTo(0, 300)); // VC-2: the bar comes with the first scroll
    await page.getByRole("group", { name: /^Track / }).getByRole("button", { name: "Skip", exact: true }).click();
    await expect(page.getByText("you said you already know this")).toBeVisible();

    await page.goto("/roadmap/genai-engineer");
    await expect(page.getByText("You start here")).toBeVisible();
    await expect(page.getByText(/You start at Beginner 1: \d+% covered/)).toBeVisible();
    await expect(page.getByRole("link", { name: /^What AI, machine learning and a language model are, Skipped/ })).toBeVisible();
    await expect(page.getByRole("progressbar", { name: "Roadmap finished" })).not.toHaveAttribute("aria-valuenow", "0");
    expect((await wcag(page)).violations).toEqual([]);
  });

  test("the map works at desktop width too", async ({ page }) => {
    // This checks the desktop layout and the section links, not the motion. With motion on, the
    // header's particle scene runs in software in headless Chromium and can starve the smooth
    // scroll for seconds under parallel load; reduced motion makes the jump immediate.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1100, height: 800 });
    await page.goto("/roadmap/genai-engineer");
    await page.getByRole("navigation", { name: "Sections" }).getByRole("link", { name: /Intermediate 2: RAG builder/ }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Intermediate 2: RAG builder" })).toBeInViewport();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
  });

  test("a level page lists its steps, and an unknown level is not found", async ({ page }) => {
    await page.goto("/roadmap/genai-engineer/b2");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Beginner 2: Python starter");
    await expect(page.getByRole("link", { name: /Variables, loops and functions in Python/ })).toBeVisible();
    expect((await wcag(page)).violations).toEqual([]);
    await page.goto("/roadmap/genai-engineer/p2");
    await expect(page.getByRole("link", { name: /Deploy and monitor an LLM app/ })).toBeVisible();
    await page.goto("/roadmap/genai-engineer/x9");
    await expect(page.getByRole("heading", { level: 1, name: "This page hallucinated itself." })).toBeVisible();
  });
});

test.describe("stop page (RM-2, RM-4, RM-7)", () => {
  test("shows full resource cards and passes the accessibility scan", async ({ page }) => {
    await page.goto("/stop/what-is-ai");
    await unfold(page.locator("#courses")); // MF-1: the course cards sit in the extras, folded on phones
    const card = page.getByRole("article").first();
    await expect(card.getByText("Start here")).toBeVisible();
    for (const label of ["Cost", "Time", "Language", "Certificate", "Level", "Last verified", "Link checked"]) {
      await expect(card.getByText(label, { exact: true })).toBeVisible();
    }
    // the owner verified every resource, so a date is shown, never "Not yet verified"
    await expect(card.getByText("Not yet verified")).toHaveCount(0);
    await expect(card.getByRole("link", { name: "How we rank" })).toHaveAttribute("href", "/how-we-rank");
    // A video plays on the page (no "Open on YouTube"); anything else opens through /go.
    const open = card.getByRole("link", { name: /^Watch the video|^Open the course|^Open it|^Read/ });
    if (await open.count()) await expect(open).toHaveAttribute("href", /^\/go\/[a-z0-9-]+\?stop=what-is-ai$/);
    else await expect(card.getByRole("button", { name: /Watch here/ })).toBeVisible();
    await expect(page.getByText("Open on YouTube")).toHaveCount(0);
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
  });

  test("passing the check marks the stop done; failing keeps it in progress", async ({ page }) => {
    await page.goto("/stop/what-is-ai");
    await lessonReady(page); // AQ-5: the lesson swaps in after its placeholder
    // only the check's questions: the status buttons are a group too
    const groups = page.locator("#check").getByRole("group").filter({ has: page.getByRole("radio") });
    const count = await groups.count();
    // answer every question with its first option, which is not always right
    for (let i = 0; i < count; i++) await groups.nth(i).getByRole("radio").first().check();
    await page.getByRole("button", { name: "Check my answers" }).click();
    await expect(page.getByText(/You scored \d+%\. You need 70%/)).toBeVisible();
    await expect(page.getByText("In progress", { exact: true })).toBeVisible();

    // retake, picking the options the first try revealed as right
    const right = await page.locator("label", { hasText: "(right answer)" }).allTextContents();
    await page.getByRole("button", { name: "Try the check again" }).click();
    // APP-2: each option starts with its letter (A, B, C…), which is not part of the option's name.
    for (const text of right) await page.getByRole("radio", { name: text.replace(" (right answer)", "").replace(/^[A-H]/, ""), exact: true }).check();
    await page.getByRole("button", { name: "Check my answers" }).click();
    await expect(page.getByText("You scored 100%. Step done.")).toBeVisible();
    await expect(page.getByText("passed the check")).toBeVisible();
    expect((await wcag(page)).violations).toEqual([]);
  });

  test("a project stop is done when a link is submitted", async ({ page }) => {
    await page.goto("/stop/use-an-assistant");
    await page.getByRole("button", { name: "Submit my project" }).click();
    await expect(page.getByText("Paste a full web link")).toBeVisible();
    await page.getByLabel(/Link to your project/).fill("https://github.com/learner/prompts");
    await page.getByRole("button", { name: "Submit my project" }).click();
    await expect(page.getByText("project submitted")).toBeVisible();
    await expect(page.getByRole("link", { name: "https://github.com/learner/prompts" })).toBeVisible();
  });
});

test.describe("outbound links (RM-5, SC-4)", () => {
  test("/go redirects a known resource and returns 404 for an unknown one", async ({ request }) => {
    const ok = await request.get("/go/cs50p?stop=python-basics", { maxRedirects: 0 });
    expect(ok.status()).toBe(302);
    expect(ok.headers().location).toBe("https://cs50.harvard.edu/python/");
    const missing = await request.get("/go/not-a-resource", { maxRedirects: 0 });
    expect(missing.status()).toBe(404);
    expect(missing.headers().location).toBeUndefined();
  });
});

test("the result page shows the next five steps (RM-3)", async ({ page }) => {
  await seedB1Result(page);
  await page.goto("/result");
  await expect(page.getByRole("heading", { name: "Your next five steps" })).toBeVisible();
  const steps = page.getByRole("heading", { name: "Your next five steps" }).locator("..").getByRole("listitem");
  await expect(steps.first()).toContainText("What AI, machine learning");
  expect(await steps.count()).toBeGreaterThan(0);
  expect(await steps.count()).toBeLessThanOrEqual(5);
  expect((await wcag(page)).violations).toEqual([]);
});

test("How we rank is linked from the policies list on Contact (FT-4)", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("region", { name: "Policies and more" }).getByRole("link", { name: "How we rank" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "How we rank" })).toBeVisible();
});
