import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { unfold } from "./lesson-fold";

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.use({ viewport: { width: 360, height: 740 } });

test("the code playground offers starters and an editor, and lessons get Run buttons (PG-1, PG-2, PG-4, PG-5)", async ({ page }) => {
  await page.goto("/playground");
  await expect(page.getByRole("heading", { level: 1, name: /Write and run Python/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Run", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Fix the bug" }).click();
  await expect(page.getByLabel("Fix the bug")).toHaveValue(/range\(len\(prices\) \+ 1\)/);
  // PG-5: starters in three groups, each with one thing to try.
  for (const name of ["Warm-ups", "AI ideas", "Challenges"]) await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  await page.getByRole("button", { name: /Temperature/ }).click();
  await expect(page.locator("p", { hasText: "Try this:" })).toContainText("temperature");
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);

  await page.goto("/stop/python-basics");
  const run = page.getByRole("button", { name: "Run this code" }).first();
  await unfold(page.locator("button", { hasText: "Run this code" }).first()); // MF-1: one part open at a time on phones
  await expect(run).toBeVisible();
  await run.click();
  await expect(page.getByLabel("Try it: edit and run")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open in playground" }).first()).toHaveAttribute("href", /^\/playground#code=/);
});

test("a Python lesson has a Write the code task checked in the browser (PG-7)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/stop/python-basics");
  const task = page.locator("#write-code");
  await expect(task.getByRole("heading", { name: "Write the code" })).toBeVisible();
  await expect(task.getByLabel("Your code")).toHaveValue(/prices = \[120, 80, 250, 99, 400\]/);
  await expect(task.getByRole("button", { name: "Check my code" })).toBeVisible();
  await expect(task.getByRole("button", { name: "Run" })).toBeVisible();
  expect(await overflow(page)).toBe(false);
});

test("jobs and salaries show every role with dated pay, skills and live job links (JB-1 to JB-3)", async ({ page }) => {
  await page.goto("/jobs");
  await expect(page.getByRole("heading", { level: 1, name: "AI jobs and salaries" })).toBeVisible();
  const card = page.locator("#ai-engineer");
  await expect(card.getByRole("heading", { name: "AI Engineer" })).toBeVisible();
  // GL-1: the region switch shows one country's pay, dated, and that country's job sites.
  const regions = page.getByRole("group", { name: "Salaries and jobs in" });
  await regions.getByRole("button", { name: "United States" }).click();
  await expect(card.getByText(/^\$\d+k–\d+k$/).first()).toBeVisible();
  await expect(card.locator(".rg-us").getByText(/Base salary, checked on \d{1,2} \w{3} 20\d\d/)).toBeVisible();
  await expect(card.getByRole("link", { name: /Live jobs on Indeed/ })).toHaveAttribute("href", "https://www.indeed.com/jobs?q=AI%20Engineer");
  await regions.getByRole("button", { name: "United Kingdom" }).click();
  await expect(regions.getByRole("button", { name: "United Kingdom" })).toHaveAttribute("aria-pressed", "true");
  await expect(card.getByText(/^£\d+k–\d+k$/).first()).toBeVisible();
  await regions.getByRole("button", { name: "India" }).click();
  await expect(card.getByText(/₹\d+–\d+ LPA/).first()).toBeVisible();
  await expect(card.getByRole("link", { name: /Live jobs on Naukri/ })).toHaveAttribute("href", "https://www.naukri.com/ai-engineer-jobs");
  await expect(card.getByRole("link", { name: /Live jobs on LinkedIn/ })).toHaveAttribute("href", /linkedin\.com\/jobs\/search\/\?keywords=AI%20Engineer&location=India/);
  // A role with no checkable US data says so instead of guessing.
  await regions.getByRole("button", { name: "United States" }).click();
  await page.getByRole("combobox", { name: "Role" }).selectOption("forward-deployed-engineer");
  await expect(page.locator("#forward-deployed-engineer").getByText(/Not enough public salary data for this role in United States/)).toBeVisible();
  await page.getByRole("combobox", { name: "Role" }).selectOption("ai-engineer");
  expect(await page.locator("main li[id]").count()).toBe(11);
  // JB-5: one role at a time; the Role list on a phone switches it and updates the address.
  await expect(page.locator("main li[id]:visible")).toHaveCount(1);
  await page.getByRole("combobox", { name: "Role" }).selectOption("ai-product-manager");
  await expect(page.locator("#ai-product-manager").getByRole("heading", { name: "AI Product Manager" })).toBeVisible();
  await expect(card).toBeHidden();
  await expect(page).toHaveURL(/\/jobs#ai-product-manager$/);
  // Picking another role does not scroll away from the list.
  await page.getByRole("combobox", { name: "Role" }).selectOption("mlops-engineer");
  await expect(page.getByRole("combobox", { name: "Role" })).toBeInViewport();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  // The address picks the role, so the roadmap's link opens its own role.
  await page.goto("/jobs#mlops-engineer");
  await expect(page.locator("#mlops-engineer").getByRole("heading", { name: "MLOps Engineer" })).toBeVisible();
  // A roadmap links to its salary card.
  await page.goto("/roadmap/ai-engineer");
  await expect(page.getByRole("link", { name: /Salaries and live jobs for this role/ })).toHaveAttribute("href", "/jobs#ai-engineer");
});

test("Stay on track lists this week's lessons, follows the hours and offers a reminder (WP-1 to WP-3, FOCUS-2)", async ({ page }) => {
  await page.goto("/plan");
  await expect(page.getByRole("main").getByText("Stay on track", { exact: true }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your week" })).toBeVisible();
  const lessons = page.locator("main ol > li a[href^='/stop/']");
  await expect(lessons.first()).toBeVisible();
  const at6 = await lessons.count();
  await page.getByLabel("Hours a week").selectOption("15");
  await expect.poll(() => lessons.count()).toBeGreaterThan(at6);
  await expect(page.getByRole("link", { name: "Practice interview flashcards" })).toHaveAttribute("href", "/practice");
  await expect(page.getByRole("link", { name: "Add to Google Calendar" })).toHaveAttribute("href", /calendar\.google\.com.*dates=\d{8}T090000%2F(?!.*ctz=).*BYDAY%3DMO/); // VC-1: 9 am on the learner's own clock
  const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /Add to iPhone or Outlook/ }).click()]);
  expect(file.suggestedFilename()).toBe("xplaind-weekly-plan.ics");
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("the resume review explains when AI is off, and its API refuses (RV-1)", async ({ page, request }) => {
  await page.goto("/ai/resume");
  await expect(page.getByRole("heading", { level: 1, name: "Find what to fix in your resume before you apply" })).toBeVisible();
  await expect(page.getByText("AI features are paused right now")).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  const res = await request.post("/api/ai/resume", { data: { resume: "Asha Rao, Python developer. ".repeat(20), role: "AI Engineer" } });
  expect(res.status()).toBe(503);
  expect((await request.post("/api/ai/resume", { data: { resume: "short" } })).status()).toBe(400);
});

test("the Practice page is about practice, with no AI glossary block (PR-9, removed 2026-11-16)", async ({ page }) => {
  await page.goto("/practice");
  await expect(page.getByRole("heading", { level: 1, name: "Practise until you can say the answer out loud" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "AI glossary" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "AI glossary" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Open the AI glossary →" })).toHaveCount(0);
});

test("PREP-4: the weekly plan sends an interview date to Interview prep", async ({ page }) => {
  await page.goto("/plan");
  await expect(page.getByRole("link", { name: "Plan my interview prep" })).toHaveAttribute("href", "/interview/prep");
  await expect(page.getByLabel("Interview date")).toHaveCount(0);
});

test("lesson code says what to do when it prints nothing, and excerpts offer no Run button (PG-8)", async ({ page }) => {
  // check-retrieval's by_tag needs metrics() from the block before it, so it stays silent on its own.
  await page.goto("/stop/check-retrieval");
  await unfold(page.getByText(/This code sets up \w+ and prints nothing by itself/).first()); // MF-1
  await expect(page.getByText(/This code sets up \w+ and prints nothing by itself/).first()).toBeVisible();
  await page.goto("/stop/big-o-complexity");
  const note = page.getByText("Part of a larger program, so it does not run on its own.").first();
  await unfold(note); // MF-1
  await expect(note).toBeVisible();
  await expect(note.locator("xpath=..").getByRole("button", { name: "Run this code" })).toHaveCount(0);
});

test("on a wide screen the job roles read as buttons that switch the panel (JB-6)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/jobs");
  const roles = page.getByRole("navigation", { name: "Pick a role" });
  await expect(roles.getByText("Its pay and openings show on the right.")).toBeVisible();
  await roles.getByRole("link", { name: "MLOps Engineer" }).click();
  await expect(roles.getByRole("link", { name: "MLOps Engineer" })).toHaveAttribute("aria-current", "true");
  await expect(page.getByRole("heading", { level: 2, name: "MLOps Engineer" })).toBeVisible();
});
