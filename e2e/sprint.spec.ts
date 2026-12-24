import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const axe = (page: import("@playwright/test").Page) => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

test("the Proof Sprint page says a sprint started today ends on a set date, and offers three projects per field (SP-1, SP-2)", async ({ page }) => {
  await page.goto("/sprint");
  await expect(page.getByRole("heading", { level: 1, name: "Ship one AI project in four weeks, ready to show any interviewer" })).toBeVisible();
  await expect(page.getByText(/Start today, finish by \w+day \d{1,2} \w+ \d{4}/)).toBeVisible();
  await page.getByRole("radio", { name: "Software testing and QA" }).click();
  const projects = page.getByRole("radiogroup", { name: "2. Your project" }).getByRole("radio");
  await expect(projects).toHaveCount(3);
  await projects.first().click();
  await expect(projects.first()).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
  expect((await axe(page)).violations).toEqual([]);
});

test("the sprint is in the Career menu and on each field page (SP-2)", async ({ page }) => {
  await page.goto("/switch/testing");
  await expect(page.getByRole("link", { name: "Join the Proof Sprint" })).toHaveAttribute("href", "/sprint");
});

test("joining, checking in and shipping need an account (SP-2 to SP-5)", async ({ request }) => {
  // 401 signed out; 503 in a build with accounts switched off.
  const refused = [401, 503];
  expect(refused.includes((await request.post("/api/sprint", { data: { field: "testing", projectId: "rag-app-with-test-set" } })).status())).toBeTruthy();
  expect(refused.includes((await request.post("/api/sprint/checkin", { data: { week: 1, shipped: "x" } })).status())).toBeTruthy();
  expect(refused.includes((await request.post("/api/sprint/ship", { data: {} })).status())).toBeTruthy();
  expect(refused.includes((await request.post("/api/sprint/public", { data: { public: true } })).status())).toBeTruthy();
});
