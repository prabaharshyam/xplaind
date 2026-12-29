// PAY-32: the standing offer, 27% off 6 months and 12 months for ₹2,027, the same for a new buyer and one who has bought
// before. The page and the server's own price are both checked; no order ever reaches the payment company.
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signIn } from "../e2e-app/signed-in";

const passes = (page: Page) => page.getByRole("region", { name: "Choose your Pro pass" });
/** What the server says when the page claims `offer` percent off: the reason it refuses, before any payment starts. */
const refusal = async (page: Page, planId: string, offer: number | boolean) => {
  const r = await page.request.post("/api/billing/create-order", { data: { planId, agree: true, offer } });
  return { status: r.status(), error: ((await r.json()) as { error?: string }).error };
};

for (const pass of [undefined, "ended"] as const) {
  test(`${pass ? "someone who has bought before" : "a first-time buyer"} sees and pays the offer price`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("xp-offer-seen", "1"));
    await signIn(page, pass, "http://localhost:3300");
    await page.goto("/pricing");
    await expect(passes(page).getByText("12 months for ₹2,027. 6 months at 27% off.")).toBeVisible();
    await expect(passes(page).getByRole("timer")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /^Get Level Up pass.*₹1,747$/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Get Kickstart pass.*₹399$/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    if (process.env.SHOTS) await passes(page).screenshot({ path: `test-results/shots/offer-${page.viewportSize()!.width}.png` });
    await page.getByRole("button", { name: /^Get Mastery pass/ }).click();
    const pay = page.getByRole("dialog", { name: "Mastery pass, 12 months" });
    await expect(pay.getByText("2027 offer (57% off)")).toBeVisible();
    await expect(pay.getByRole("button", { name: "Pay ₹2,027" })).toBeVisible();
    // A page left open from an earlier offer is refused, with the price now.
    expect(await refusal(page, "pass_6month", 50)).toMatchObject({ status: 409, error: expect.stringContaining("now ₹1,747") });
    expect(await refusal(page, "pass_year", true)).toMatchObject({ status: 409, error: expect.stringContaining("now ₹2,027") });
  });
}

test("the home page shows the offer, and each price opens its payment window", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("xp-offer-seen", "1"));
  await page.goto("/");
  const band = page.getByRole("region", { name: "A year of Pro for ₹2,027" });
  await band.scrollIntoViewIfNeeded();
  await expect(band.getByText("₹1,747", { exact: true })).toBeVisible();
  await expect(band.getByText("27% off", { exact: true })).toBeVisible();
  await expect(band.getByText("57% off", { exact: true })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect((await new AxeBuilder({ page }).include("[aria-labelledby=offer-heading]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
  if (process.env.SHOTS) await band.screenshot({ path: `test-results/shots/home-offer-${page.viewportSize()!.width}.png` });
  await band.getByRole("link", { name: /^12 months/ }).click();
  await expect(page.getByRole("dialog", { name: "Mastery pass, 12 months" })).toBeVisible();
});
