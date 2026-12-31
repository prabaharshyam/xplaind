import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

// AN-4: the Meta Pixel and its small notice. Off the live site the Pixel only fills its queue, so nothing reaches Meta here.
const AD = "utm_source=instagram&utm_medium=paid&utm_campaign=newyear2027";
const sent = (page: Page) =>
  page.evaluate(() => ((window as unknown as { fbq?: { queue: unknown[][] } }).fbq?.queue ?? []).filter((q) => q[0] === "track").map((q) => q[1]));
const notice = (page: Page) => page.getByRole("region", { name: "Ad cookies" });

test.describe("in India", () => {
  test.use({ timezoneId: "Asia/Kolkata" });

  test("an ad visitor sees a small notice, and Turn off lasts", async ({ page }) => {
    const meta: string[] = [];
    page.on("request", (r) => void (/facebook/.test(new URL(r.url()).hostname) && meta.push(r.url())));
    await page.goto(`/roadmap/ai-engineer?${AD}`);
    await expect(notice(page)).toBeVisible();
    await expect(notice(page)).toContainText("measure our ads and show you more");
    expect(await sent(page)).toEqual(["PageView"]);
    const box = (await notice(page).boundingBox())!;
    expect(box.height).toBeLessThanOrEqual(56);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
    expect((await new AxeBuilder({ page }).include("section[aria-label='Ad cookies']").analyze()).violations).toEqual([]);
    await notice(page).getByRole("button", { name: "Turn off" }).click();
    await expect(notice(page)).toBeHidden();
    await page.goto(`/roadmap/ai-engineer?${AD}`);
    await page.waitForTimeout(2000);
    await expect(notice(page)).toBeHidden();
    expect(await sent(page)).toEqual([]);
    expect(meta).toEqual([]);
  });

  test("OK closes it, and the privacy page can still turn it off", async ({ page }) => {
    await page.goto(`/roadmap/ai-engineer?${AD}`);
    await notice(page).getByRole("button", { name: "OK" }).click();
    await page.goto("/privacy");
    await page.getByRole("button", { name: "Turn them off" }).click();
    await expect(page.getByText("Meta's cookies are off in this browser.")).toBeVisible();
    await expect(notice(page)).toBeHidden();
  });

  test("a new account is counted, on the dashboard too", async ({ page }) => {
    await page.goto(`/roadmap/ai-engineer?${AD}`);
    await expect(notice(page)).toBeVisible();
    await page.goto("/dashboard?joined=1");
    await expect.poll(() => sent(page)).toContain("CompleteRegistration");
  });

  test("the notice sits above the button that follows down a job page (ADS-1)", async ({ page }) => {
    await page.goto(`/switch/testing?${AD}`);
    await expect(notice(page)).toBeVisible(); // The page is ready, so the scroll is seen.
    await page.locator("#month-h").scrollIntoViewIfNeeded();
    const bar = page.locator("[data-job-bar]");
    await expect(bar).toBeVisible();
    const [above, below] = [(await notice(page).boundingBox())!, (await bar.boundingBox())!];
    expect(above.y + above.height).toBeLessThanOrEqual(below.y);
  });

  test("someone who finds the site another way sees nothing and is not counted", async ({ page }) => {
    await page.goto("/roadmap/ai-engineer?utm_source=linkedin&utm_medium=social");
    await page.waitForTimeout(2000);
    await expect(notice(page)).toBeHidden();
    expect(await sent(page)).toEqual([]);
  });
});

test.describe("in Europe", () => {
  test.use({ timezoneId: "Europe/London" });

  test("nothing is counted before a yes, and no is as easy as yes", async ({ page }) => {
    await page.goto(`/roadmap/ai-engineer?${AD}`);
    const [no, yes] = [notice(page).getByRole("button", { name: "No" }), notice(page).getByRole("button", { name: "Yes" })];
    await expect(yes).toBeVisible();
    expect(await sent(page)).toEqual([]);
    expect(await no.getAttribute("class")).toBe(await yes.getAttribute("class"));
    await yes.click();
    expect(await sent(page)).toEqual(["PageView"]);
  });
});
