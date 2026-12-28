import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signIn } from "../e2e-app/signed-in";

// PAY-26: the kind reminder in the last three days of a pass, on a learner's own clock (India here).
test.use({ timezoneId: "Asia/Kolkata", locale: "en-IN" });

const BASE = "http://localhost:3300";
/** A pass that ends at 11:59 pm India time, this many days from today. */
const endsIn = (days: number) => {
  const india = new Date(Date.now() + 5.5 * 3_600_000);
  return new Date(Date.UTC(india.getUTCFullYear(), india.getUTCMonth(), india.getUTCDate() + days, 18, 29)).toISOString();
};
const as = (page: Page, days: number) => signIn(page, `until:${endsIn(days)}`, BASE);
const card = (page: Page, title: string) => page.getByRole("region", { name: title });
const any = (page: Page) => page.getByRole("link", { name: "Renew my pass" });
const TITLES = { 3: "Three more days of Pro", 2: "Hope the lessons are going well", 1: "Thank you for learning with us" } as const;
/** Long enough for the card to have come. */
const settle = (page: Page) => page.waitForTimeout(5000);

for (const day of [3, 2, 1] as const) {
  test(`day ${day} of the last three: a small card says when the pass ends, once`, async ({ page }) => {
    await as(page, day - 1);
    await page.goto("/dashboard");
    const c = card(page, TITLES[day]);
    await expect(c).toBeVisible({ timeout: 15_000 });
    await expect(c).toContainText(day === 1 ? /until today, 11:59/ : day === 2 ? /until tomorrow, 11:59/ : /until \w+,? \d+ \w+, 11:59/);
    await expect(c.getByRole("link", { name: "Renew my pass" })).toHaveAttribute("href", "/pricing");
    // It sits in the corner: the page behind it still works and the keyboard stays where it was.
    expect(await page.evaluate(() => document.activeElement?.closest("section")?.textContent?.includes("Renew my pass") ?? false)).toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
    const box = (await c.boundingBox())!;
    expect(box.y).toBeGreaterThan(0);
    // Small: the two soft choices share a line, on a 360 px phone too.
    // Both read at one moment: the card is still sliding in, so two separate reads can differ.
    const tops = await c.getByRole("button", { name: /^(I'll do it in some time|Remind me later)$/ }).evaluateAll((els) => els.map((el) => el.getBoundingClientRect().top));
    expect(tops).toHaveLength(2);
    expect(tops[0]).toBe(tops[1]);
    expect(box.y + box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await page.waitForTimeout(500);
    if (process.env.SHOTS) await page.screenshot({ path: `test-results/shots/renewal-day-${day}-${page.viewportSize()!.width}.png` });
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await new AxeBuilder({ page }).include("section:has(a[href='/pricing'])").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
    await c.getByRole("button", { name: "I'll do it in some time" }).click();
    await expect(c).toHaveCount(0);
    await page.reload();
    await settle(page);
    await expect(any(page)).toHaveCount(0);
  });
}

test("Remind me later brings it back after three hours, and a renewal ends it", async ({ page }) => {
  await as(page, 1);
  await page.goto("/dashboard");
  await expect(card(page, TITLES[2])).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Remind me later" }).click();
  await expect(any(page)).toHaveCount(0);
  await page.reload();
  await settle(page);
  await expect(any(page)).toHaveCount(0);
  // Three hours on, by moving this device's note back.
  const wait = () => page.evaluate(() => {
    const n = JSON.parse(localStorage.getItem("xp-renewal")!);
    n.shown.again = Date.now() - 1;
    localStorage.setItem("xp-renewal", JSON.stringify(n));
  });
  await wait();
  await page.reload();
  await expect(any(page)).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Remind me later" }).click();
  await wait();
  await as(page, 31); // renewed: the new days follow the old ones
  await page.reload();
  await settle(page);
  await expect(any(page)).toHaveCount(0);
});

test("nothing before the third-last day, after the end, on a free account, or on the pricing and mock interview pages", async ({ page }) => {
  await as(page, 3);
  await page.goto("/dashboard");
  await settle(page);
  await expect(any(page)).toHaveCount(0);
  for (const pass of ["ended", undefined] as const) {
    await page.evaluate(() => localStorage.removeItem("xp-renewal"));
    await signIn(page, pass, BASE);
    await page.reload();
    await settle(page);
    await expect(any(page)).toHaveCount(0);
  }
  await page.evaluate(() => localStorage.removeItem("xp-renewal"));
  await as(page, 0);
  for (const quiet of ["/pricing", "/interview/simulator"]) {
    await page.goto(quiet);
    await settle(page);
    await expect(any(page)).toHaveCount(0);
  }
});
