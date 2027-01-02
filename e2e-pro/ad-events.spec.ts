// AN-4: what Meta is told about someone from a paid ad who signs up and buys. Off the live site the Pixel only fills its
// queue, so nothing reaches Meta. Razorpay's window and our two payment answers are stand-ins; the sign-up is a real form post.
import { type Page, expect, test } from "@playwright/test";
import { signIn } from "../e2e-app/signed-in";

const AD = "utm_source=ig&utm_medium=paid&utm_campaign=livetest";
type Call = [string, Record<string, unknown>?, { eventID?: string }?];
const sent = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { fbq?: { queue: unknown[][] } }).fbq?.queue ?? []).filter((q) => q[0] === "track" && q[1] !== "PageView").map((q) => JSON.parse(JSON.stringify(q.slice(1)))),
  ) as Promise<Call[]>;
const notice = (page: Page) => page.getByRole("region", { name: "Ad cookies" });

/** A Razorpay whose window closes on the first try, and pays on the second. `verify` is our server's answer to the payment. */
async function payments(page: Page, verify: { status: number; json: unknown }) {
  await page.addInitScript(() => {
    let tries = 0;
    type Options = { handler: (r: unknown) => void; modal: { ondismiss: () => void } };
    (window as unknown as { Razorpay: unknown }).Razorpay = class {
      constructor(private o: Options) {}
      on() {}
      open() {
        tries += 1;
        if (tries === 1) setTimeout(this.o.modal.ondismiss, 50);
        // Reported twice, as a shaky connection or a double tap could.
        else [50, 60].forEach((ms) => setTimeout(() => this.o.handler({}), ms));
      }
    };
  });
  await page.route("**/api/billing/create-order", (r) =>
    r.fulfill({ json: { order_id: "order_test01", amount: 39_900, currency: "INR", key_id: "rzp_test_dummy", receipt: "xp_test_order01", email: "learner@example.com", description: "Kickstart pass" } }),
  );
  await page.route("**/api/billing/verify-payment", (r) => r.fulfill(verify));
}

async function pay(page: Page) {
  const box = page.getByRole("dialog", { name: "Kickstart pass, 30 days" });
  await expect(box).toBeVisible();
  await box.getByRole("checkbox").check();
  await box.getByRole("button", { name: /^Pay ₹/ }).click();
  await expect(box.getByText("nothing was charged")).toBeVisible();
  expect((await sent(page)).map((c) => c[0])).toEqual(["InitiateCheckout"]); // A closed window is not a sale.
  await box.getByRole("button", { name: /^Pay ₹/ }).click();
  await page.waitForURL(/\/pricing\/return/);
}

const CHECKOUT: Call = ["InitiateCheckout", { value: 399, currency: "INR", content_name: "Pro 30 days" }];

test.describe("in India", () => {
  test.use({ timezoneId: "Asia/Kolkata" });

  test("a new account is counted once, and signing in to it is not", async ({ page }, info) => {
    test.skip(info.project.name !== "pro-360", "The stand-in remembers one new account at a time.");
    await page.goto(`/?${AD}`);
    await notice(page).getByRole("button", { name: "OK" }).click();
    const submit = async (mode: string) => {
      await page.goto(`/signin?mode=${mode}&next=%2Fdashboard`);
      await page.locator('form[action="/auth/password"] input[name="email"]').fill("learner@example.com");
      await page.locator('form[action="/auth/password"] input[name="password"]').fill("a-long-test-password-1");
      await page.locator('form[action="/auth/password"] input[name="password"]').press("Enter");
      await page.waitForURL(/\/dashboard$/); // The mark for a new account is gone from the address.
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    };
    await submit("signup");
    await expect.poll(() => sent(page)).toEqual([["CompleteRegistration", { content_name: "free" }]]);
    await page.reload();
    await page.waitForTimeout(1500);
    expect(await sent(page)).toEqual([]);

    await page.context().clearCookies();
    await submit("signin");
    await page.waitForTimeout(1500);
    expect(await sent(page)).toEqual([]);
  });

  test("a checkout says the pass and the price, and a paid order is counted once", async ({ page }) => {
    await payments(page, { status: 200, json: { ok: true, order: "xp_test_order01" } });
    await signIn(page, undefined, "http://localhost:3300");
    await page.goto(`/pricing?buy=pass_month&${AD}`);
    await pay(page);
    expect(await sent(page)).toEqual([CHECKOUT, CHECKOUT, ["Purchase", { value: 399, currency: "INR", content_name: "Pro 30 days" }, { eventID: "xp_test_order01" }]]);
    await page.reload();
    await page.waitForTimeout(1500);
    expect(await sent(page)).toEqual([]);
  });

  test("a payment that is not confirmed yet is not a purchase", async ({ page }) => {
    await payments(page, { status: 202, json: { ok: false, order: "xp_test_order01" } });
    await signIn(page, undefined, "http://localhost:3300");
    await page.goto(`/pricing?buy=pass_month&${AD}`);
    await pay(page);
    expect(await sent(page)).toEqual([CHECKOUT, CHECKOUT]);
  });

  for (const [who, how] of [["who said no", "no"], ["who came without an ad", "plain"]] as const)
    test(`someone ${who} buys without Meta hearing of it`, async ({ page }) => {
      await payments(page, { status: 200, json: { ok: true, order: "xp_test_order01" } });
      await signIn(page, undefined, "http://localhost:3300");
      if (how === "no") {
        await page.goto(`/?${AD}`);
        await notice(page).getByRole("button", { name: "Turn off" }).click();
      }
      await page.goto("/pricing?buy=pass_month");
      const box = page.getByRole("dialog", { name: "Kickstart pass, 30 days" });
      await box.getByRole("checkbox").check();
      await box.getByRole("button", { name: /^Pay ₹/ }).click();
      await expect(box.getByText("nothing was charged")).toBeVisible();
      await box.getByRole("button", { name: /^Pay ₹/ }).click();
      await page.waitForURL(/\/pricing\/return/);
      expect(await page.evaluate(() => "fbq" in window)).toBe(false);
    });
});
