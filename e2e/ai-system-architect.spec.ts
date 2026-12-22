import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// SA-1 to SA-6: the AI System Architect path, its three cases and its final project.
const wcag = (page: Page) => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const PATH = "/roadmap/ai-system-architect";

test("the path says who it is for, what it does not replace, and where a beginner starts (SA-1)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PATH);
  await expect(page.getByRole("heading", { level: 1, name: "AI System Architect" })).toBeVisible();
  await expect(page.getByText(/it does not replace those years/)).toBeVisible();
  await expect(page.getByRole("region", { name: "New to AI? Start here first" }).getByRole("link", { name: /AI Engineer/ })).toHaveAttribute("href", "/roadmap/ai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const id of ["bank-customer-support", "hospital-documents", "retail-refunds"]) await expect(track.locator(`a[href="/build/${id}"]`)).toBeVisible();
  await expect(track.getByText("Architecture case · about 45 minutes")).toHaveCount(3);
  expect((await wcag(page)).violations).toEqual([]);
  expect(await overflow(page)).toBe(false);
  await page.goto("/roadmap/ai-engineer");
  await expect(page.getByRole("region", { name: "Your next step after this roadmap" }).getByRole("link", { name: /AI System Architect/ })).toHaveAttribute("href", PATH);
});

test("a case runs from the client's answers to a defended design (SA-2, SA-3)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/build/retail-refunds");
  await expect(page.getByRole("heading", { name: "1. The brief" })).toBeVisible();
  // The targets are a list, not one run-on line.
  await expect(page.getByRole("region", { name: "1. The brief" }).getByRole("listitem")).toHaveCount(3);
  // The design stays closed until the client has been questioned.
  await expect(page.getByRole("heading", { name: "3. Design the system" })).toHaveCount(0);
  const ask = page.getByRole("button", { name: "Ask these 5" });
  await expect(ask).toBeDisabled();
  for (const q of ["How is the money spread across refunds?", "What happens during the five days?", "Can the system see what was paid and delivered?", "How do people cheat today?", "Should replies be formal or friendly?"]) await page.getByLabel(q).check();
  await expect(page.getByLabel("How many products do you sell?")).toBeDisabled();
  await ask.click();
  await expect(page.getByText("4 of your 5 questions changed the design.")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you did not ask" })).toBeVisible();
  // The design.
  for (const [stage, block] of [
    ["1. What the agent may approve", "Small, low-risk ones; a person does the rest"],
    ["2. Where the limits live", "In code, before any payment"],
    ["3. Where the facts come from", "Order, payment and delivery records"],
    ["4. The customer's message", "Turned into a form first"],
    ["5. Paying it back", "One key per refund, then try again"],
    ["6. Model", "Mid-sized model"],
  ])
    await page.getByRole("group", { name: stage }).getByText(block).click();
  await expect(page.getByRole("complementary", { name: "How your system performs" }).getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
  // The twist: a wrong change says why, and can be changed.
  await expect(page.getByRole("heading", { name: "4. After launch: the polite message" })).toBeVisible();
  await page.getByLabel(/Use a larger model that is harder to fool/).check();
  await expect(page.getByText("This does not fix the cause.")).toBeVisible();
  await page.getByLabel(/Put goodwill credits behind the same limits in code/).check();
  await expect(page.getByText("This fixes the cause.")).toBeVisible();
  // The defence: all five lines, then the expert's.
  const compare = page.getByRole("button", { name: "Compare with an expert" });
  await expect(compare).toBeDisabled();
  for (const l of ["What did you design?", "Why this design?", "What did you reject?", "What is the main risk?", "How will you know it works?"]) await page.getByLabel(l).fill("My own short answer.");
  await compare.click();
  await expect(page.getByText("An expert's version:")).toHaveCount(5);
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my design" }).click();
  expect((await download).suggestedFilename()).toBe("retail-refunds-build-plan.md");
  expect((await wcag(page)).violations).toEqual([]);
  expect(await overflow(page)).toBe(false);
});

test("a learner can go on without a star (SA-2)", async ({ page }) => {
  await page.goto("/build/bank-customer-support");
  const boxes = page.getByRole("region", { name: "2. Ask the right questions" }).getByRole("checkbox");
  for (let i = 0; i < 5; i++) await boxes.nth(i).check();
  await page.getByRole("button", { name: "Ask these 5" }).click();
  await page.getByRole("button", { name: "Go on with this design" }).click();
  await expect(page.getByRole("heading", { name: /^4\. After launch/ })).toBeVisible();
});

test("the final project leads to a design review with a short summary (SA-4)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects/ai-system-design-review");
  await expect(page.getByText(/a logistics company moves 60,000 parcels a day/)).toBeVisible();
  await page.getByRole("link", { name: "Start the design review" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Defend your AI system design" })).toBeVisible();
  await page.getByLabel("Your design in a few lines").fill("Too short.");
  await expect(page.getByText("190 more characters needed")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  expect(await overflow(page)).toBe(false);
});
