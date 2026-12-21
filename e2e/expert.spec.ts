import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

// EX-1 to EX-4: the expert track on a roadmap, a debugging drill played to three stars, and a lab page.

test("the GenAI roadmap shows its expert track with the drill, the lab and their stars (EX-1)", async ({ page }) => {
  await page.goto("/roadmap/genai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  await expect(track).toBeVisible();
  await expect(track.getByRole("link", { name: /How retrieval scores work, from the inside/ })).toHaveAttribute("href", "/stop/retrieval-scoring-internals");
  await expect(track.getByRole("link", { name: /quotes last year's leave policy/ })).toHaveAttribute("href", "/drills/stale-policy-answers");
  await expect(track.getByRole("link", { name: /from 0.42 to 0.97/ })).toHaveAttribute("href", "/labs/lexical-retrieval-lab");
  await expect(track.getByText("0 of 6 stars")).toBeVisible();
});

test("a drill: read the evidence, name the cause, apply the needed fixes, win three stars, and see them on the roadmap (EX-2, EX-4)", async ({ page }) => {
  await page.goto("/drills/stale-policy-answers");
  await expect(page.getByRole("heading", { level: 1, name: "The HR assistant quotes last year's leave policy" })).toBeVisible();
  const run = page.getByRole("button", { name: "Run the system again" });
  await expect(run).toBeDisabled();
  await page.getByText("Superseded 2025 documents are still in the index").click();
  await page.getByText("Make the sync remove chunks of files that left the source").click();
  await page.getByText("Store effective and expiry dates on each chunk").click();
  await run.click();
  await expect(page.getByRole("heading", { name: "Fixed. The cause is gone and nothing else broke." })).toBeVisible();
  await expect(page.getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
  await expect(page.getByText("114/120")).toBeVisible();
  await page.goto("/roadmap/genai-engineer");
  await expect(page.getByRole("region", { name: "Expert track" }).getByText("3 of 6 stars")).toBeVisible();
});

test("a harmful fix makes it worse and costs the stars for fixing (EX-2)", async ({ page }) => {
  await page.goto("/drills/stale-policy-answers");
  await page.getByText("The model is making the number up").click();
  await page.getByText("Switch generation to the largest model available.").click();
  await page.getByRole("button", { name: "Run the system again" }).click();
  await expect(page.getByRole("heading", { name: /^Worse\./ })).toBeVisible();
  await expect(page.getByRole("img", { name: "0 of 3 stars" }).first()).toBeVisible();
});

test("a lab shows its task, targets and editor (EX-3)", async ({ page }) => {
  await page.goto("/labs/lexical-retrieval-lab");
  await expect(page.getByRole("heading", { level: 1, name: "Get the policy search from 0.42 to 0.97" })).toBeVisible();
  await expect(page.getByLabel("Your code")).toHaveValue(/def retrieve\(question, k=3\)/);
  await expect(page.getByText(/0.7 for one star, 0.9 for two, 0.97 for three/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Run and score" })).toBeEnabled();
});

for (const path of ["/drills/stale-policy-answers", "/labs/lexical-retrieval-lab"]) {
  test(`${path} meets WCAG 2.1 AA and fits a 360 px phone (EX-2, EX-3)`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("main details").first().locator("summary").click();
    expect((await wcag(page)).violations).toEqual([]);
    expect(await overflow(page)).toBe(false);
  });
}
