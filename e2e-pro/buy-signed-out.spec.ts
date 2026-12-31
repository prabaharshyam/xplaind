// PAY-29, AC-14: buying a pass without an account, and the steps that can fail inside another app's browser.
import { expect, test } from "@playwright/test";
import { signIn } from "../e2e-app/signed-in";

const BASE = "http://localhost:3300";
const INSTAGRAM = "Mozilla/5.0 (Linux; Android 15; SM-S921B Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36 Instagram 410.0.0.0 Android";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22G86 Instagram 410.0.0.0";

test("a signed-out buyer signs in and comes back to the pass they chose", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("button", { name: /Mastery pass, 12 months, ₹/ }).click();
  const pay = page.getByRole("dialog", { name: "Mastery pass, 12 months" });
  // ADS-2: told about the free account before tapping, with no terms to tick yet.
  await expect(pay.getByText("Your pass goes on a free account, so that comes first.")).toBeVisible();
  await expect(pay.getByRole("checkbox")).toHaveCount(0);
  await pay.getByRole("button", { name: "Sign up or sign in, then pay" }).click();
  await expect(page).toHaveURL(/\/signin\?reason=pass&next=%2Fpricing%3Fbuy%3Dpass_year$/);
  await expect(page.getByText("Your pass goes on your account. You come straight back to pay.")).toBeVisible();
  await expect(page.locator('input[name="next"]').first()).toHaveValue("/pricing?buy=pass_year");

  // Back: the window can be used again, not stuck on "Opening secure payment…".
  await page.goBack();
  await page.getByRole("button", { name: /Mastery pass, 12 months, ₹/ }).click();
  await expect(pay.getByRole("button", { name: "Sign up or sign in, then pay" })).toBeEnabled();

  // Signed in, the address they return to opens that pass, and the mark for a new account is gone.
  await signIn(page, undefined, BASE);
  await page.goto("/pricing?buy=pass_year&joined=1");
  await expect(page.getByRole("dialog", { name: "Mastery pass, 12 months" })).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("button", { name: /^Pay ₹/ })).toBeVisible();
  await expect(page).toHaveURL(`${BASE}/pricing`);
});

test("an email link opened in another browser says so and keeps the way back", async ({ page }) => {
  await page.goto("/auth/callback?code=made-up&next=%2Fpricing%3Fbuy%3Dpass_year");
  await expect(page).toHaveURL(/error=browser/);
  await expect(page.getByRole("main").getByRole("alert")).toContainText("opened in a different browser");
  await expect(page.getByRole("heading", { level: 1, name: "Welcome back" })).toBeVisible();
  await expect(page.locator('input[name="next"]').first()).toHaveValue("/pricing?buy=pass_year");
});

test("a normal browser sees no note about other apps", async ({ page }) => {
  await page.goto("/signin");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByText(/You are inside/)).toHaveCount(0);
});

test("Enter signs up with the email that was typed, not with Google (ADS-6)", async ({ page }) => {
  await page.route(/\/auth\/(password|oauth)/, (r) => r.fulfill({ body: "ok" }));
  await page.goto("/signin");
  await page.getByLabel("Email", { exact: true }).fill("someone@example.com");
  await page.getByLabel("Password").fill("a-long-password");
  const sent = page.waitForRequest(/\/auth\//);
  await page.getByLabel("Password").press("Enter");
  expect(new URL((await sent).url()).pathname).toBe("/auth/password");
});

test.describe("inside Instagram on Android", () => {
  test.use({ userAgent: INSTAGRAM });
  test("one tap opens the page in the visitor's own browser", async ({ page }) => {
    await page.goto("/signin?reason=interview");
    const note = page.getByRole("note").filter({ hasText: "You are inside the Instagram app" });
    await expect(note).toBeVisible();
    // ADS-6: Google refuses sign-in here, so email comes first.
    const y = async (name: string) => (await page.getByRole("button", { name, exact: true }).boundingBox())!.y;
    expect(await y("Sign up")).toBeLessThan(await y("Continue with Google"));
    await expect(note.getByRole("link", { name: "Open in my browser" })).toHaveAttribute("href", /^intent:\/\/localhost:3300\/signin\?reason=interview#Intent;scheme=https/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    await page.goto("/interview/simulator");
    await expect(page.getByText("The microphone may not work here.")).toBeVisible();
    await page.goto("/pricing?buy=pass_6month");
    await expect(page.getByRole("dialog").getByRole("link", { name: "Open in my browser" })).toHaveAttribute("href", /\/pricing\?buy=pass_6month#Intent/);
  });
});

test.describe("inside Instagram on an iPhone", () => {
  test.use({ userAgent: IPHONE });
  test("it names the menu and offers the link", async ({ page }) => {
    await page.goto("/signin");
    await expect(page.getByText("choose “Open in browser”")).toBeVisible();
    await expect(page.getByRole("button", { name: "Copy the link" })).toBeVisible();
  });
});
