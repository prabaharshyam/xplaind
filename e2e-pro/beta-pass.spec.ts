import { expect, test } from "@playwright/test";
import { signIn } from "../e2e-app/signed-in";

// PAY-34: with a beta code, the 30-day pass's window turns into the free 3-day beta pass: no price, no saving, no payment.
test("a beta code shows the free 3-day pass before it starts", async ({ page }) => {
  await page.route("**/api/billing/promo", (r) => r.fulfill({ json: { code: "testbeta", percentOff: 100, amount: 0, was: 39_900, currency: "INR", planId: "pass_beta" } }));
  let sent: unknown;
  await page.route("**/api/billing/create-order", (r) => {
    sent = r.request().postDataJSON();
    return r.fulfill({ json: { free: true, receipt: "xp_test_beta01" } });
  });
  await signIn(page, undefined, "http://localhost:3300"); // ADS-2: signed out, the window asks for the account first.
  await page.goto("/pricing?buy=pass_month");
  const box = page.getByRole("dialog");
  await expect(box.getByRole("heading", { name: "Kickstart pass, 30 days" })).toBeVisible();
  await box.getByRole("button", { name: "Have a promo code?" }).click();
  await box.getByLabel("Promo code").fill("testbeta");
  await box.getByRole("button", { name: "Apply" }).click();

  await expect(box.getByRole("heading", { name: "Beta tester pass, 3 days" })).toBeVisible();
  await expect(box.getByText("3 days of Pro, starting now")).toBeVisible();
  await expect(box.getByText("Nothing to pay, and it ends by itself")).toBeVisible();
  await expect(box).not.toContainText("30 days");
  await expect(box).not.toContainText("399");
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await box.getByRole("checkbox").check();
  await box.getByRole("button", { name: "Start my free pass" }).click();
  await page.waitForURL(/\/pricing\/return\?order_id=xp_test_beta01/);
  expect(sent).toMatchObject({ planId: "pass_month", agree: true, promo: "testbeta" });
});

test("a beta tester is never asked to renew", async ({ page }) => {
  const validUntil = new Date(Date.now() + 2 * 86_400_000).toISOString();
  await signIn(page, `until:${validUntil}`, "http://localhost:3300");
  let asked = 0;
  await page.route("**/api/billing/me", (r) => {
    asked++;
    return r.fulfill({ json: { active: true, planId: "pass_beta", name: "Beta tester pass, 3 days", validUntil, daysLeft: 2 } });
  });
  await page.goto("/books");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("xp-renewal")), { timeout: 10_000 }).toContain('"until":null');
  await page.waitForTimeout(1000);
  await expect(page.getByRole("link", { name: "Renew my pass" })).toHaveCount(0);
  expect(asked).toBeGreaterThan(0);
});
