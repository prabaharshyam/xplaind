import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./signed-in";

const wcag = (page: import("@playwright/test").Page) => new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test("signed in, product pages open in the app frame: rail or tab bar, no marketing footer (APP-1)", async ({ page }) => {
  const phone = page.viewportSize()!.width < 640;
  await page.goto("/paths");
  await expect(page.locator("html")).toHaveAttribute("data-frame", "app");
  await expect(page.getByRole("contentinfo")).toBeHidden();
  if (phone) {
    await expect(page.getByRole("navigation", { name: "App" })).toBeHidden();
    await expect(page.getByRole("navigation", { name: "Your places" }).getByRole("link")).toHaveText(["Home", "Learn", "Practice", "Interview", "More"]);
  } else {
    const rail = page.getByRole("navigation", { name: "App" });
    await expect(rail.getByRole("link", { name: "Learn", exact: true })).toHaveAttribute("aria-current", "page");
    // APP-11: four places and More.
    for (const name of ["Home", "Practice", "Interview", "More"]) await expect(rail.getByRole("link", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("banner").locator(".app-only").getByText("Learn", { exact: true })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Main" }).first()).toBeHidden();
    // A place shows its pages on hover, from the menu.
    await rail.getByRole("link", { name: "Practice", exact: true }).hover();
    await expect(rail.getByRole("link", { name: /Study from my notes & books/ })).toBeVisible();
    await expect(rail.getByRole("link", { name: "Career", exact: true })).toHaveCount(0);
  }
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("signed in, the landing page stays the website, with a way into the app (APP-1)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveAttribute("data-frame", "app");
  await expect(page.getByRole("navigation", { name: "App" })).toBeHidden();
  await expect(page.getByRole("contentinfo")).toBeAttached();
  if (page.viewportSize()!.width >= 640) await expect(page.getByRole("banner").getByRole("link", { name: "Go to my app" })).toHaveAttribute("href", "/dashboard");
});

test("on a phone the tab bar is only inside the app, and the website's menu leads there (NV-18)", async ({ page }) => {
  test.skip(page.viewportSize()!.width > 640, "the tab bar is for phones");
  const bar = page.getByRole("navigation", { name: "Your places" });
  // Seen in the app first, so the account is known and its absence on the website pages is the rule, not a slow answer.
  await page.goto("/dashboard");
  await expect(bar).toBeVisible();
  for (const path of ["/", "/pricing"]) {
    await page.goto(path);
    const banner = page.getByRole("banner");
    await banner.locator("details.site-menu > summary").click();
    await expect(banner.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Go to my app" })).toHaveAttribute("href", "/dashboard");
    await expect(bar).toHaveCount(0);
  }
});

test("the day streak shows in the app's top bar, not on the landing page (APP-8)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".xp-streak")).toBeAttached(); // a signed-in learner has a streak from the first day
  await expect(page.locator(".xp-streak")).toBeHidden();
  await page.goto("/paths");
  await expect(page.getByRole("banner").getByRole("link", { name: /-day streak/ })).toBeVisible();
});

test("the app frame is there from the first paint on a return visit (APP-1)", async ({ page }) => {
  await page.goto("/practice");
  await expect(page.locator("html")).toHaveAttribute("data-frame", "app");
  await page.addInitScript(() => document.addEventListener("DOMContentLoaded", () => ((window as unknown as { firstFrame?: string }).firstFrame = document.documentElement.dataset.frame)));
  await page.goto("/ai/book");
  expect(await page.evaluate(() => (window as unknown as { firstFrame?: string }).firstFrame)).toBe("app");
});

test("the rail's X mark stays dark on the light rail, even with the computer in dark mode (APP-1)", async ({ page }) => {
  test.skip(page.viewportSize()!.width < 640, "the rail is from 640 px");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/paths");
  const mark = page.getByRole("navigation", { name: "App" }).getByRole("link", { name: "Xplaind home" }).locator("path").first();
  await expect(mark).toHaveCSS("fill", "rgb(12, 63, 68)"); // brand-800 on the light site
});
