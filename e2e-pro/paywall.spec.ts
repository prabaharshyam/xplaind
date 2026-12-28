import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { type Pass, signIn } from "../e2e-app/signed-in";

const BASE = "http://localhost:3300";
/** An intermediate lesson and a basics lesson. */
const PRO = "/stop/rag-app";
const FREE = "/stop/what-is-ai";
const wcag = (page: Page) => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
const card = (page: Page) => page.getByRole("region", { name: "The full lesson comes with Pro" });
/** The full lesson's check, which only the full lesson has. A page left behind stays in the DOM, hidden. */
const body = (page: Page) => page.locator("#check").filter({ visible: true });
/** The loading screen is gone, so the page's own code is running. */
const ready = (page: Page) => expect(page.locator("#xp-splash")).toHaveAttribute("data-state", "idle", { timeout: 15_000 });
const shot = async (page: Page, name: string) => {
  if (!process.env.SHOTS) return;
  await ready(page);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `test-results/shots/${name}-${page.viewportSize()!.width}.png` });
};
const as = (page: Page, pass?: Pass) => signIn(page, pass, BASE);
/** The holiday pop-up has its own test; elsewhere this is not a first visit. */
const settled = (page: Page) => page.addInitScript(() => localStorage.setItem("xp-offer-seen", "1"));

test.describe("a Pro lesson (PAY-23)", () => {
  test.beforeEach(({ page }) => settled(page));

  test("a visitor gets the quick answer and the pass card, and the page never holds the locked text", async ({ page, request }) => {
    await page.goto(PRO);
    await expect(page.getByRole("heading", { name: "Quick answer" })).toBeVisible();
    await expect(card(page)).toBeVisible();
    await expect(card(page).getByRole("link", { name: "See Pro passes" })).toHaveAttribute("href", "/pricing");
    await expect(card(page).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", `/signin?mode=signin&next=${PRO}`);
    await expect(body(page)).toHaveCount(0);
    const html = await (await request.get(PRO)).text();
    expect(html).toContain('"isAccessibleForFree":false');
    expect(html).not.toContain('"FAQPage"');
    expect(await overflow(page)).toBe(false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await wcag(page)).violations).toEqual([]);
    await card(page).scrollIntoViewIfNeeded();
    await shot(page, "locked-lesson");
  });

  test("a free account sees the same card without the sign-in line", async ({ page }) => {
    await as(page);
    await page.goto(PRO);
    await expect(card(page)).toBeVisible();
    await expect(card(page).getByText("Already have a pass?")).toHaveCount(0);
    await expect(body(page)).toHaveCount(0);
  });

  test("the pass card never shows and then goes away while the pass is checked, so no tap on it is lost", async ({ page }) => {
    await as(page); // signed in, and this device knows nothing about a pass yet: the first lesson after signing in
    // The check waits until the test lets it go.
    let answer = () => {};
    const held = new Promise<void>((r) => (answer = r));
    await page.route(`**${PRO}`, async (r) => {
      if (r.request().method() === "POST") await held;
      await r.continue();
    });
    // From the first paint on, note each time the card appears or goes away.
    await page.addInitScript(() => {
      const seen: boolean[] = [];
      Object.assign(window, { cardSeen: seen });
      const look = () => {
        const now = Array.from(document.querySelectorAll(".xp-paywall")).some((e) => e.getClientRects().length > 0);
        if (now !== (seen.at(-1) ?? false)) seen.push(now);
        requestAnimationFrame(look);
      };
      look();
    });
    const asked = page.waitForRequest((r) => r.method() === "POST" && r.url().endsWith(PRO));
    await page.goto(PRO);
    await asked;
    await expect(page.getByText("Opening your lesson…")).toBeAttached();
    await expect(card(page)).toHaveCount(0);
    answer();
    await expect(card(page)).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { cardSeen: boolean[] }).cardSeen)).toEqual([true]);
  });

  test("a running pass opens the whole lesson, in English and in Tamil, and the next one too", async ({ page }) => {
    await as(page, "active");
    await page.goto(PRO);
    await expect(body(page)).toBeVisible();
    await expect(card(page)).toHaveCount(0);
    await expect(page.locator("#tutor")).toHaveCount(1);
    await page.getByRole("button", { name: "Mark this part done" }).first().click();
    await expect(page.getByText(/Part 2 of \d/).first()).toBeVisible();
    await shot(page, "open-lesson");
    // Moving on without a reload, as a learner does.
    const next = page.getByRole("link", { name: /^Next topic:/ });
    const href = await next.getAttribute("href");
    await next.click();
    await page.waitForURL(`**${href}`);
    await expect(body(page)).toBeVisible();
    await page.goto(`${PRO}/ta`);
    await expect(body(page)).toBeVisible();
    expect(await overflow(page)).toBe(false);
  });

  test("a pass that has ended closes the lesson again", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("xp-pro", "1")); // this device last saw a running pass
    await as(page, "ended");
    await page.goto(PRO);
    await expect(card(page)).toBeVisible();
    await expect(body(page)).toHaveCount(0);
  });

  test("when the pass cannot be checked it says so, offers another try and never asks for money", async ({ page }) => {
    await as(page, "broken");
    await page.goto(PRO);
    await expect(page.getByRole("heading", { name: "We could not check your pass" })).toBeVisible();
    await expect(card(page)).toHaveCount(0);
    await as(page, "active");
    await page.getByRole("button", { name: "Reload the page" }).click();
    await expect(body(page)).toBeVisible();
  });

  test("the basics stay free: open with an account, and only the free sign-up without one", async ({ page }) => {
    await page.goto(FREE);
    await expect(page.getByRole("heading", { name: "Read the rest with a free account" })).toBeVisible();
    await expect(card(page)).toHaveCount(0);
    await as(page);
    await page.goto(FREE);
    await expect(body(page)).toBeVisible();
    await expect(page.getByText("pro lesson")).toHaveCount(0);
  });

  test("the architect path's first three lessons open with an account, in every language, and the fourth needs a pass (SA-5)", async ({ page, request }) => {
    for (const id of ["client-discovery", "kpi-that-matters", "scope-of-work"]) expect(await (await request.get(`/stop/${id}`)).text(), id).not.toContain('"isAccessibleForFree":false');
    await as(page);
    await page.goto("/stop/client-discovery/ta");
    await expect(body(page)).toBeVisible();
    await expect(card(page)).toHaveCount(0);
    await page.goto("/stop/process-mining-for-discovery");
    await expect(card(page)).toBeVisible();
    await expect(body(page)).toHaveCount(0);
  });
});

test.describe("Pro across the site (PAY-23, PAY-24)", () => {
  test.beforeEach(({ page }) => settled(page));

  test("pricing says what Pro covers and lists every Pro lesson by role", async ({ page }) => {
    await page.goto("/pricing");
    await expect(page.getByText(/^\d+ intermediate to expert lessons$/)).toBeVisible();
    await expect(page.getByRole("button", { name: /^Get .* pass/ })).toHaveCount(3);
    await shot(page, "pricing-top");
    const section = page.getByRole("region", { name: /^\d+ lessons, from intermediate to expert$/ });
    await section.scrollIntoViewIfNeeded();
    const role = section.locator("details", { hasText: "AI Engineer" }).first();
    await expect(role.locator("li")).not.toHaveCount(0);
    await expect(role.locator("li").first()).toBeHidden();
    await role.locator("summary").click();
    await expect(role.locator("li").first()).toBeVisible();
    await expect(role.getByRole("link").first()).toHaveAttribute("href", /^\/stop\//);
    expect(await overflow(page)).toBe(false);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await wcag(page)).violations).toEqual([]);
    await shot(page, "pricing-lessons");
  });

  test("roadmaps and the Library mark Pro lessons, and the Library can show only the free ones", async ({ page }) => {
    await as(page);
    await page.goto("/roadmap/agentic-ai-expert");
    const mark = page.getByRole("main").getByText("Pro", { exact: true }).first();
    // The learner's progress arrives after the page and redraws the list, so look again until it holds still.
    await expect(async () => mark.scrollIntoViewIfNeeded({ timeout: 1000 })).toPass();
    await expect(mark).toBeVisible();
    await shot(page, "roadmap");
    expect(await overflow(page)).toBe(false);
    await page.goto("/library/lessons");
    await page.getByLabel("Free or Pro").selectOption("free");
    await expect(page).toHaveURL(/plan=free/);
    await expect(page.getByRole("list", { name: "Results" }).getByText("Pro", { exact: true })).toHaveCount(0);
    await page.getByLabel("Free or Pro").selectOption("pro");
    await expect(page.getByRole("list", { name: "Results" }).getByText("Pro", { exact: true })).toHaveCount(30);
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await wcag(page)).violations).toEqual([]);
  });

  test("after seeing the passes from a lesson, the payment page leads back to it", async ({ page }) => {
    await as(page);
    await page.goto(PRO);
    await expect(card(page).getByText("Already have a pass?")).toHaveCount(0); // signed in and checked
    await expect(card(page)).toBeVisible();
    await card(page).getByRole("link", { name: "See Pro passes" }).click();
    await expect(page).toHaveURL(/\/pricing$/);
    await page.goto("/pricing/return?order_id=xp_test_000000");
    await expect(page.getByRole("link", { name: "Open your lesson" })).toHaveAttribute("href", PRO);
  });
});

test("the holiday pop-up waits two minutes from landing, across pages, and its 30 minutes start then (PAY-25)", async ({ page }) => {
  await page.clock.install();
  let started = 0;
  await page.route("**/api/billing/offer-window", async (r) => {
    if (r.request().method() === "POST") started += 1;
    const now = await page.evaluate(() => Date.now());
    await r.fulfill({ json: started ? { running: true, startedAt: now, endsAt: now + 30 * 60_000, open: true, started: true } : { running: true, startedAt: null, endsAt: null, open: true } });
  });
  await page.goto("/");
  await ready(page);
  const popup = page.getByRole("dialog", { name: "Your first-visit price on 6 or 12 months of Pro" });
  await page.clock.fastForward(60_000);
  await expect(popup).toBeHidden();
  // A move to another page keeps the time already spent.
  await page.goto("/paths");
  await ready(page);
  await page.waitForTimeout(1500); // the loading screen shows once a visit, so it does not say this page is running
  await page.clock.fastForward(35_000);
  await page.waitForTimeout(1000);
  await expect(popup).toBeHidden();
  expect(started).toBe(0);
  await page.clock.fastForward(30_000);
  await expect(popup).toBeVisible({ timeout: 10_000 });
  expect(started).toBe(1);
  await expect(popup.getByText("Every intermediate to expert lesson")).toBeVisible();
  await expect(popup.getByRole("timer")).toHaveText(/^(30:00|29:\d\d)$/);
  await shot(page, "popup");
});
