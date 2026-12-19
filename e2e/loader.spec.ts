import { expect, test } from "@playwright/test";

// UX-7: the loading screen (the Xplaind X). It is there from the first paint, hides when the page is
// ready and never takes taps. AQ-5: it shows once per browser session; page changes show the thin bar.

test("UX-7: the loading screen is part of the page, hides once it is ready and never takes taps", async ({ page }) => {
  await page.goto("/");
  const splash = page.locator("#xp-splash");
  await expect(splash).toHaveAttribute("aria-hidden", "true");
  await expect(splash).toHaveAttribute("data-state", "idle", { timeout: 15_000 });
  await expect(splash).toHaveCSS("pointer-events", "none");
  await expect(splash).toHaveCSS("visibility", "hidden"); // after its fade
  await expect(page.locator("#xp-splash .xp-blade")).toHaveCount(3);
});

type Probe = { splash: string[]; clicks: number[]; bar: number[] };

/** Records every state the splash takes and when the top bar starts after a click, so a fast page change cannot slip past. */
async function probe(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __probe: Probe };
    w.__probe = { splash: [], clicks: [], bar: [] };
    const splash = document.getElementById("xp-splash")!;
    new MutationObserver(() => w.__probe.splash.push(splash.dataset.state ?? "")).observe(splash, { attributes: true, attributeFilter: ["data-state"] });
    const bar = document.querySelector<HTMLElement>(".xp-navbar")!;
    new MutationObserver(() => {
      if (bar.dataset.state === "loading") w.__probe.bar.push(performance.now());
    }).observe(bar, { attributes: true, attributeFilter: ["data-state"] });
    document.addEventListener("click", () => w.__probe.clicks.push(performance.now()), true);
  });
}
const read = (page: import("@playwright/test").Page) => page.evaluate(() => (window as unknown as { __probe: Probe }).__probe);

/** Notes when the splash first leaves "boot". Compared with the first paint: a hide before it was never seen. */
async function watchSplash(context: import("@playwright/test").BrowserContext) {
  await context.addInitScript(() => {
    const w = window as unknown as { __hid?: number };
    new MutationObserver((records) => {
      for (const r of records) {
        if ((r.target as HTMLElement).id === "xp-splash" && r.oldValue === "boot" && w.__hid === undefined) w.__hid = performance.now();
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-state"], attributeOldValue: true });
  });
}
const timings = (page: import("@playwright/test").Page) =>
  page.evaluate(() => ({
    hid: (window as unknown as { __hid?: number }).__hid,
    painted: performance.getEntriesByName("first-paint")[0]?.startTime,
  }));

test.describe("AQ-5: the splash once per session, the thin bar on every page change", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("page changes keep the splash hidden and start the thin bar within 150 ms of the click", async ({ page }) => {
    await page.goto("/");
    const splash = page.locator("#xp-splash");
    await expect(splash).toHaveAttribute("data-state", "idle", { timeout: 15_000 });
    await probe(page);
    await page.locator('.site-desktop-nav a[href="/pricing"]').click();
    await expect(page).toHaveURL(/\/pricing$/, { timeout: 30_000 });
    let seen = await read(page);
    expect(seen.bar.length).toBeGreaterThan(0);
    expect(seen.bar[0] - seen.clicks[seen.clicks.length - 1]).toBeLessThan(150);
    await page.goBack();
    await expect(page).toHaveURL(/\/$/);
    const roadmap = page.getByRole("main").locator('a[href^="/roadmap/"]').first();
    await roadmap.scrollIntoViewIfNeeded();
    await roadmap.click();
    await expect(page).toHaveURL(/\/roadmap\//, { timeout: 30_000 });
    seen = await read(page);
    expect(seen.bar.length).toBe(2);
    expect(seen.bar[1] - seen.clicks[seen.clicks.length - 1]).toBeLessThan(150);
    // The splash never left "idle" through both page changes.
    expect(seen.splash.every((s) => s === "idle")).toBe(true);
    await expect(splash).toHaveAttribute("data-state", "idle");
  });

  test("the splash shows once in a new browser session, and never paints again after a reload", async ({ browser }) => {
    const context = await browser.newContext();
    await watchSplash(context);
    const page = await context.newPage();
    const hidAndPainted = () => timings(page);

    await page.goto("/");
    const splash = page.locator("#xp-splash");
    await expect(splash).toHaveAttribute("data-state", "idle", { timeout: 15_000 });
    const first = await hidAndPainted();
    expect(first.painted).toBeDefined();
    expect(first.hid!).toBeGreaterThan(first.painted!); // shown: it hid after the page had painted
    expect(await page.evaluate(() => sessionStorage.getItem("xp-booted"))).toBe("1");

    await page.reload();
    await expect(splash).toHaveAttribute("data-state", "idle");
    const again = await hidAndPainted();
    expect(again.hid!).toBeLessThan(again.painted!); // hidden before the first paint

    // A new session (another context) sees it once again.
    const fresh = await browser.newContext();
    await watchSplash(fresh);
    const other = await fresh.newPage();
    await other.goto("/");
    await expect(other.locator("#xp-splash")).toHaveAttribute("data-state", "idle", { timeout: 15_000 });
    const once = await timings(other);
    expect(once.hid!).toBeGreaterThan(once.painted!);
    await fresh.close();
    await context.close();
  });
});

test("UX-7: the loading screen stays still under reduced motion", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("#xp-splash .xp-blade-long")).toHaveCSS("animation-name", "none");
  await expect(page.locator("#xp-splash .xp-bar-fill")).toHaveCSS("animation-name", "none");
  await context.close();
});
