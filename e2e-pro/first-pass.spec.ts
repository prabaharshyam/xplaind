// PAY-27: after the 30 minutes at half price, a first pass is 20% off for 6 months and 25% off for 12. The prices on the
// page and the server's own price are both checked; no order ever reaches the payment company.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { type Pass, signIn } from "../e2e-app/signed-in";
import { OFFER, offerRunning } from "../src/lib/billing/offer";
import { OFFER_COOKIE, signStart } from "../src/lib/billing/offer-cookie";

const BASE = "http://localhost:3300";
const as = (page: Page, pass?: Pass) => signIn(page, pass, BASE);
/** This visitor's half price started `minutes` ago. The key is the test build's (package.json, start:pro). */
const startedAgo = (page: Page, minutes: number) =>
  page.context().addCookies([{ name: OFFER_COOKIE, value: signStart(Date.now() - minutes * 60_000, { SUPABASE_SERVICE_ROLE_KEY: "test" } as unknown as NodeJS.ProcessEnv)!, url: BASE }]);
/** What the server says when the page claims `offer` percent off: the reason it refuses, before any payment starts. */
const refusal = async (page: Page, planId: string, offer: number) => {
  const r = await page.request.post("/api/billing/create-order", { data: { planId, agree: true, offer } });
  return { status: r.status(), error: ((await r.json()) as { error?: string }).error };
};
const passes = (page: Page) => page.getByRole("region", { name: "Choose your Pro pass" });
/** A price on a pass card; the closed payment windows hold the same number, hidden. */
const price = (page: Page, text: string) => passes(page).getByRole("paragraph").filter({ hasText: new RegExp(`^${text.replace(".", "\\.")}$`) });

test("once the 30 minutes are over, a first-time buyer sees and gets 20% and 25% off", async ({ page }) => {
  await as(page);
  await startedAgo(page, 31);
  await page.goto("/pricing");
  await expect(passes(page).getByText("20% off 6 months and 25% off 12 months")).toBeVisible();
  await expect(price(page, "₹1,899")).toBeVisible();
  await expect(price(page, "₹3,591")).toBeVisible();
  await expect(price(page, "₹399")).toBeVisible();
  await expect(passes(page).getByRole("timer")).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  if (process.env.SHOTS) await passes(page).screenshot({ path: `test-results/shots/first-pass-${page.viewportSize()!.width}.png` });
  await expect(page.getByRole("button", { name: /^Claim 20% off.*Level Up pass, 6 months, ₹1,899$/ })).toBeVisible();
  await page.getByRole("button", { name: /^Claim 25% off/ }).click();
  const pay = page.getByRole("dialog", { name: "Mastery pass, 12 months" });
  await expect(pay.getByText("First pass offer (25% off)")).toBeVisible();
  await expect(pay.getByRole("button", { name: "Pay ₹3,591" })).toBeVisible();
  if (process.env.SHOTS) await page.screenshot({ path: `test-results/shots/first-pass-pay-${page.viewportSize()!.width}.png` });
  // The server's own price: half price is refused, and it names what this learner pays.
  expect(await refusal(page, "pass_6month", 50)).toMatchObject({ status: 409, error: expect.stringContaining("now 20% off") });
  expect(await refusal(page, "pass_year", 50)).toMatchObject({ status: 409, error: expect.stringContaining("now 25% off") });
});

test("someone who has bought before pays full price after the 30 minutes, on the page and on the server", async ({ page }) => {
  await as(page, "ended");
  await startedAgo(page, 31);
  await page.goto("/pricing");
  await expect(price(page, "₹2,394")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Get Mastery pass/ })).toBeVisible();
  await expect(passes(page).getByText(/% off/).filter({ visible: true })).toHaveCount(0);
  expect(await refusal(page, "pass_year", 25)).toMatchObject({ status: 409, error: expect.stringContaining("full price") });
});

test("during the 30 minutes the price is still half, and the strip says what comes next", async ({ page }) => {
  test.skip(!offerRunning(Date.now()), `the holiday offer ended on ${OFFER.endsLabel}`);
  await as(page);
  await startedAgo(page, 10);
  await page.goto("/pricing");
  await expect(price(page, "₹1,197")).toBeVisible();
  await expect(passes(page).getByText("When the timer ends, your first pass is 20% off 6 months and 25% off 12 months.")).toBeVisible();
  expect(await refusal(page, "pass_year", 25)).toMatchObject({ status: 409, error: expect.stringContaining("now 50% off") });
  if (process.env.SHOTS) await passes(page).screenshot({ path: `test-results/shots/half-${page.viewportSize()!.width}.png` });
});
