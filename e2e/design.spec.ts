import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.use({ viewport: { width: 360, height: 740 } });

test("a lesson on a phone starts with the answer and keeps Learning, Done and Skip in a bottom bar (BR-8)", async ({ page }) => {
  await page.goto("/stop/python-basics");
  const answer = page.getByRole("heading", { name: "Quick answer" });
  await expect(answer).toBeVisible();
  // The answer is reached within the first two screens, not after tags, buttons and videos.
  expect((await answer.boundingBox())!.y).toBeLessThan(740 * 1.5);
  const bar = page.locator(".lx-trackbar");
  // VC-2: nothing covers the first screen; the bar comes with the first scroll.
  await expect(bar).toHaveCSS("opacity", "0");
  await page.evaluate(() => window.scrollTo(0, 300));
  await expect(bar).toHaveCSS("opacity", "1");
  const box = (await bar.boundingBox())!;
  expect(box.y + box.height).toBeGreaterThan(730);
  await bar.getByRole("button", { name: "Done" }).click();
  await expect(bar.getByRole("button", { name: "Done" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "Related" })).toBeVisible();
  expect(await overflow(page)).toBe(false);
});

test("a roadmap leads with its first lesson and keeps the PDF as a second choice (BR-8)", async ({ page }) => {
  await page.goto("/roadmap/ai-engineer");
  const start = page.getByRole("link", { name: "Start the first lesson" });
  await expect(start).toBeVisible();
  await expect(start).toHaveAttribute("href", /^\/stop\//);
  await expect(page.getByRole("button", { name: "Download the PDF" })).toBeVisible();
  expect(await overflow(page)).toBe(false);
});

test("the Library is one toolbar and compact rows, and names levels in words (BR-8, LY-3)", async ({ page }) => {
  await page.goto("/library/lessons");
  // LY-3: the filters are lists in one toolbar, so the first results show on the first screen of a phone.
  await page.getByLabel("Level").selectOption({ label: "Intermediate 2" });
  await expect(page).toHaveURL(/level=I2/);
  const first = page.locator('main ul[aria-label="Results"] > li').first();
  expect((await first.boundingBox())!.y).toBeLessThan(740);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page).not.toHaveURL(/level=/);
  expect(await overflow(page)).toBe(false);
  expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(10);
});

test("the About, Privacy and Terms pages are linked from Contact and accessible (BR-9, FT-4)", async ({ page }) => {
  for (const [name, href, h1] of [
    ["About", "/about", /Help anyone learn AI faster/],
    ["Privacy", "/privacy", "Privacy policy"],
    ["Terms", "/terms", "Terms of use"],
  ] as const) {
    await page.goto("/contact"); // FT-4: the footer is one line; the policies and About are listed on Contact
    const label = { About: "About Xplaind", Privacy: "Privacy policy", Terms: "Terms of use" }[name];
    await expect(page.getByRole("region", { name: "Policies and more" }).getByRole("link", { name: label })).toHaveAttribute("href", href);
    await page.goto(href);
    await expect(page.getByRole("heading", { level: 1, name: h1 })).toBeVisible();
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
  }
});

test("the About page tells the founder's story with his photo and LinkedIn (TR-2)", async ({ page }) => {
  await page.goto("/about#founder");
  const founder = page.locator("#founder");
  await expect(founder.getByRole("heading", { name: "Meet the founder" })).toBeVisible();
  await expect(founder.getByRole("img", { name: /Shyam Prabahar/ })).toBeVisible();
  await expect(founder.getByText(/Tamil medium/).first()).toBeVisible(); // UX-22: a timeline first; the full story opens below
  await founder.getByText("Read Shyam's full story").click();
  await expect(founder.getByText(/I grew up in Sivakasi/)).toBeVisible();
  await expect(founder.getByRole("link", { name: /Connect on LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/shyam-prabahar/");
  await page.goto("/explore"); // FT-1: the full site map moved out of the footer
  await expect(page.getByRole("main").getByRole("link", { name: "Meet the founder" })).toHaveAttribute("href", "/about#founder");
  await page.goto("/about#founder");
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});


test("key pages pass the accessibility check in dark mode too (A11Y-3)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 740 }, colorScheme: "dark", reducedMotion: "reduce" });
  // UX-24: dark mode is a choice made with the header switch, saved on the device.
  await ctx.addInitScript(() => localStorage.setItem("xp-theme", "dark"));
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  for (const url of ["/", "/paths", "/roadmap/ai-engineer", "/stop/rag-app", "/library", "/jobs", "/practice", "/about"]) {
    await page.goto(url);
    expect((await wcag(page)).violations, url).toEqual([]);
  }
  await ctx.close();
});

test("the menu is grouped and marks the section you are in (NV-1 to NV-3, AQ-3)", async ({ page }) => {
  await page.goto("/interview/prep");
  const menu = page.locator(".site-header details.site-menu");
  await menu.locator(":scope > summary").click();
  const panel = menu.getByRole("navigation", { name: "Main" });
  await expect(panel).toBeVisible();
  // Full height: the panel reaches the bottom of the screen.
  const box = (await panel.boundingBox())!;
  expect(box.y + box.height).toBeGreaterThan(730);
  await expect(panel.getByRole("link", { name: "Prep plan" })).toHaveAttribute("aria-current", "page");
  // AQ-3: two groups, Roadmaps and Interview, then Pricing; Career and AI Studio left the menu.
  await expect(panel.getByRole("button", { name: /Career|AI Studio/ })).toHaveCount(0);
  // NV-5, NV-6: groups are folded; the one you are in starts open, and tapping another opens it and closes the first.
  await expect(panel.getByRole("button", { name: /^Roadmaps/ })).toHaveAttribute("aria-expanded", "false");
  await expect(panel.getByRole("button", { name: /^Interview/ })).toHaveAttribute("aria-expanded", "true");
  await panel.getByRole("button", { name: /^Roadmaps/ }).click();
  await expect(panel.getByRole("button", { name: /^Interview/ })).toHaveAttribute("aria-expanded", "false");
  await expect(panel.getByRole("link", { name: "All roadmaps", exact: true })).toBeVisible();
  await expect(panel.getByRole("link", { name: "Prep plan" })).toBeHidden();

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/roadmap/ai-engineer");
  const desktop = page.locator(".site-header nav[aria-label='Main']").first();
  await expect(desktop.locator("summary", { hasText: "Roadmaps" })).toContainText("current section");
  await desktop.locator("summary", { hasText: "Interview" }).click();
  await desktop.getByRole("link", { name: /AI mock interview/ }).click();
  await expect(page).toHaveURL(/\/interview\/simulator$/);
});

test("a link clicked while the page is still scrolling opens the next page at the top (NV-4)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  for (const from of ["/library/lessons", "/roadmap/ai-engineer", "/stop/evals-test-sets"]) {
    await page.goto(from);
    await page.waitForTimeout(1500); // the smooth scroller loads
    await page.mouse.wheel(0, 1200);
    await page.waitForTimeout(600);
    const href = await page.locator("main a[href^='/stop/']").evaluateAll((as) => {
      const seen = as.find((a) => {
        const r = a.getBoundingClientRect();
        return r.width > 0 && r.top > 120 && r.bottom < innerHeight - 60 && a.getAttribute("href") !== location.pathname;
      });
      return seen?.getAttribute("href") ?? null;
    });
    if (!href) continue;
    await page.mouse.wheel(0, 600);
    // Click while the page is still gliding. A pointer click could miss the moving link, so the
    // link is clicked directly; it still runs the site's own navigation.
    await page.locator(`main a[href='${href}']`).first().evaluate((a: HTMLAnchorElement) => a.click());
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => window.scrollY), `${from} -> ${href}`).toBeLessThan(5);
  }
  await ctx.close();
});

test("a lesson opens at its top, not at a widget further down (NV-4)", async ({ page }) => {
  for (const url of ["/stop/agent-failures", "/stop/evals-test-sets", "/stop/python-basics"]) {
    await page.goto(url);
    await page.waitForTimeout(2000); // widgets, the tutor and the smooth scroller have loaded
    expect(await page.evaluate(() => window.scrollY), url).toBeLessThan(5);
  }
});

test("everyone lands in light mode, even with a dark system setting (UX-24)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "dark" });
  const page = await ctx.newPage();
  await page.goto("/ai/book");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
  await ctx.close();
});

test("the header switch turns the site dark and remembers it (BR-6)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: "light" });
  const page = await ctx.newPage();
  await page.goto("/paths");
  const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const light = await bg();
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await bg()).not.toBe(light);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
  await ctx.close();
});

test("lesson code blocks have a Copy button (BR-7)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] });
  const page = await ctx.newPage();
  await page.goto("/stop/docker-basics");
  // The name changes to "Copied code" after a click, so match both to keep the same button.
  const copy = page.getByRole("button", { name: /^Cop(y|ied) code$/ }).first();
  await expect(async () => {
    await copy.click();
    await expect(copy).toContainText("Copied", { timeout: 1000 });
  }).toPass();
  await ctx.close();
});

test("tool pages end with Explore more tools, in each tool's colour, without the page itself (UX-13, UX-17)", async ({ page }) => {
  await page.goto("/ai/book");
  const band = page.getByRole("region", { name: "Explore more tools" });
  await expect(band).toBeVisible();
  await expect(band.getByRole("link", { name: /AI tutor/ })).toHaveAttribute("href", "/ai/tutor");
  await expect(band.locator('a[href="/ai/book"]')).toHaveCount(0);
  expect(await band.getByRole("link").count()).toBeGreaterThanOrEqual(6);
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("the menu capsule docks into a full-width bar on scroll and floats again at the top (UX-25)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/about");
  // FT-4: with a one-line footer a short page cannot scroll 600 px, so make sure this one can.
  await page.evaluate(() => { document.body.style.minHeight = "3000px"; });
  const bar = page.locator(".site-header > .xp-glass");
  const box = () => bar.evaluate((el) => ({ w: el.getBoundingClientRect().width, top: el.getBoundingClientRect().top, r: getComputedStyle(el).borderTopLeftRadius }));
  // HD-3: the capsule follows the page width (max-w-page), so "floating" means narrower than the window, not a fixed size.
  const full = await page.evaluate(() => document.documentElement.clientWidth);
  const top = await box();
  expect(top.w).toBeLessThan(full - 16);
  expect(top.r).not.toBe("0px");
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect.poll(async () => Math.round((await box()).w)).toBe(full);
  expect(await box()).toMatchObject({ top: 0, r: "0px" });
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(async () => (await box()).w).toBeLessThan(full - 16);
  await ctx.close();
});
