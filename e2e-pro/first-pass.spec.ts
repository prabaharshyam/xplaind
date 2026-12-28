// PAY-30, PAY-27: the introductory price is the same for everyone until its date; after it a first pass is 20% off for 6
// months and 25% off for 12. The page and the server's own price are both checked; no order reaches the payment company.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { type Pass, signIn } from "../e2e-app/signed-in";
import { OFFER, offerRunning } from "../src/lib/billing/offer";

const as = (page: Page, pass?: Pass) => signIn(page, pass, "http://localhost:3300");
/** What the server says when the page claims `offer` percent off: the reason it refuses, before any payment starts. */
const refusal = async (page: Page, planId: string, offer: number) => {
  const r = await page.request.post("/api/billing/create-order", { data: { planId, agree: true, offer } });
  return { status: r.status(), error: ((await r.json()) as { error?: string }).error };
};
const passes = (page: Page) => page.getByRole("region", { name: "Choose your Pro pass" });
/** A price on a pass card; the closed payment windows hold the same number, hidden. */
const price = (page: Page, text: string) => passes(page).getByRole("paragraph").filter({ hasText: new RegExp(`^${text.replace(".", "\\.")}$`) });
const wcag = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  return (await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations;
};

for (const pass of [undefined, "ended"] as const) {
  test(`until its date the introductory price is the same for ${pass ? "a past buyer" : "a first-time buyer"}, with no timer`, async ({ page }) => {
    test.skip(!offerRunning(Date.now()), `the introductory price ended on ${OFFER.endsLabel}`);
    await as(page, pass);
    await page.goto("/pricing");
    await expect(price(page, "₹1,197")).toBeVisible();
    await expect(price(page, "₹2,394")).toBeVisible();
    await expect(price(page, "₹399")).toBeVisible();
    await expect(passes(page).getByText(`Until ${OFFER.endsLabel}.`).first()).toBeVisible();
    await expect(page.getByRole("timer")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    expect(await wcag(page)).toEqual([]);
    expect(await refusal(page, "pass_year", 25)).toMatchObject({ status: 409, error: expect.stringContaining("now 50% off") });
  });
}

test("after the date, a first pass is 20% and 25% off, and the pay window says so", async ({ page }) => {
  await as(page);
  await page.route("**/api/billing/offer-window", (r) => r.fulfill({ json: { running: false, firstPass: true } }));
  await page.goto("/pricing");
  await expect(passes(page).getByText("20% off 6 months and 25% off 12 months")).toBeVisible();
  await expect(price(page, "₹1,899")).toBeVisible();
  await expect(price(page, "₹3,591")).toBeVisible();
  expect(await wcag(page)).toEqual([]);
  await page.getByRole("button", { name: /^Get Mastery pass/ }).click();
  const pay = page.getByRole("dialog", { name: "Mastery pass, 12 months" });
  await expect(pay.getByText("First pass offer (25% off)")).toBeVisible();
  await expect(pay.getByRole("button", { name: "Pay ₹3,591" })).toBeVisible();
});

test("after the date, someone who has bought before sees full prices", async ({ page }) => {
  await as(page, "ended");
  await page.route("**/api/billing/offer-window", (r) => r.fulfill({ json: { running: false, firstPass: false } }));
  await page.goto("/pricing");
  await expect(price(page, "₹2,394")).toBeVisible();
  await expect(price(page, "₹4,788")).toBeVisible();
  await expect(passes(page).getByText(/% off/).filter({ visible: true })).toHaveCount(0);
});
