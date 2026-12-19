import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("home page loads at 360px with no horizontal scroll", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(overflow).toBe(false);
  expect(errors).toEqual([]);
});

test("search engines are asked not to list the site before launch", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \/\s*$/m);
});

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();

test("the home page says what to do and leads to roadmaps, topics, courses and interviews", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Move into an AI career from any job. Explained in your language."); // AQ-6
  // JB-4: the market figures are sourced on the page.
  await expect(main.getByRole("link", { name: "Sources" })).toHaveAttribute("href", "#market-sources");
  await expect(page.locator("#market-sources a").first()).toHaveAttribute("href", /^https:\/\//);
  await expect(main.getByRole("link", { name: "Find my level" }).first()).toHaveAttribute("href", "/start");
  await expect(main.getByRole("heading", { level: 2, name: "Choose your AI role" })).toBeVisible();
  await expect(main.getByRole("link", { name: /^AI Engineer/ })).toHaveAttribute("href", "/roadmap/ai-engineer");
  // SW-2: phones show the first 4 roles; the rest are one tap away.
  await expect(main.getByRole("link", { name: /Compare all roles/ })).toHaveAttribute("href", "/paths");
  await expect(page.locator(".home-hero").getByText(/\bfree\b/i)).toHaveCount(0);
  await expect(main.getByRole("link", { name: "Interview this week?" })).toHaveCount(0); // PAY-19
  await expect(main.getByRole("heading", { name: "Choose your AI role" })).toBeVisible();
  // 2026-11-07, owner request (minimal, less text): the pain-point cards are gone
  await expect(page.getByText("Sound familiar?")).toHaveCount(0);
  await expect(main.getByRole("link", { name: "Find my level" }).first()).toHaveAttribute("href", "/start");
  // the removed sections stay removed
  await expect(page.getByText("Honest by design")).toHaveCount(0);
  await expect(page.getByText("Where this is going")).toHaveCount(0);
  // HM-7: "How Xplaind works" told the same three steps as the numbered sections, and the guides live on the blog.
  await expect(main.getByRole("heading", { name: "How Xplaind works" })).toHaveCount(0);
  await expect(main.getByRole("heading", { name: "Guides" })).toHaveCount(0);
  // HM-7: the hero is the promise; the market figures sit with the rest of the proof, still dated and sourced.
  await expect(page.locator(".home-hero").getByText("Why now", { exact: false })).toHaveCount(0);
  await expect(main.getByRole("heading", { name: "India's AI job market" })).toBeVisible();
  await expect(main.getByRole("link", { name: "Read the guides" })).toHaveAttribute("href", "/blog");
  // HM-7: at 360 px the page went from about 14 screens to under 10. FT-2: measured without the site footer,
  // which is the same on every page and grew back on the owner's request.
  expect(await page.evaluate(() => (document.documentElement.scrollHeight - document.querySelector("footer")!.offsetHeight) / innerHeight)).toBeLessThan(10.5);
  const nav = page.getByRole("banner");
  await nav.locator(".site-menu > summary").click(); // phone width: the links sit in the menu
  for (const [name, href] of [["Library", "/library"], ["Xplorables", "/xplorables"], ["Questions", "/interview"], ["Mock interview", "/interview/simulator"], ["Jobs and salaries", "/jobs"], ["Roadmaps", "/paths"]]) {
    await expect(nav.getByRole("link", { name, exact: true, includeHidden: true }).first()).toHaveAttribute("href", href); // NV-5: inside folded groups
  }
});

test("search finds lessons and opens them", async ({ page }) => {
  await page.goto("/");
  // Search lives in the header on every page (the home page's own search block was removed).
  await page.getByRole("banner").getByRole("button", { name: "Search" }).click();
  const box = page.getByRole("combobox", { name: /Search lessons/ });
  await box.fill("build a rag");
  await expect(page.getByRole("option").first()).toContainText("Build a RAG app");
  await box.press("Enter");
  // The first visit to a lesson compiles it on the dev server, which can take longer than the default 5 s.
  await expect(page).toHaveURL(/\/stop\/rag-app$/, { timeout: 30_000 });
});

test("the home page passes the accessibility scan once scrolled through", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 400) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(30);
  }
  await page.waitForTimeout(900); // let the last reveals finish
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("with reduced motion, everything is visible and accessible at once", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 360, height: 740 } });
  const page = await context.newPage();
  await page.goto("/");
  await page.getByRole("heading", { name: "Choose your AI role" }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("main").getByRole("link", { name: /^AI Engineer/ })).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  await context.close();
});

test("the course directory lists every course and filters them", async ({ page }) => {
  await page.goto("/resources");
  await expect(page.getByRole("heading", { level: 1, name: "AI courses, hand-picked" })).toBeVisible();
  const items = page.getByRole("main").getByRole("article");
  await expect(page.getByText(/^Showing 24 of \d{3}$/)).toBeVisible();
  expect(await items.count()).toBe(24);
  await page.getByRole("button", { name: "Show more courses" }).click();
  expect(await items.count()).toBe(48);
  await page.getByRole("button", { name: /Agents/, pressed: false }).click();
  await expect(page.getByText(/^Showing \d+ of \d+ \(\d{3} in all\)$/)).toBeVisible();
  await page.getByRole("button", { name: /All topics/ }).click();
  await page.getByLabel("Only courses with a certificate or badge").check();
  await expect(items.first().getByText("Certificate", { exact: true })).toBeVisible();
  await page.getByLabel("Search by title or provider").fill("Anthropic Academy");
  await expect(items.first()).toContainText("Anthropic Academy");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("the logo and favicon are in place, and the community invite is on Contact", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("banner").getByRole("link", { name: "Xplaind home" }).locator("img").first()).toHaveAttribute("alt", "Xplaind");
  // CM-2: the invite goes straight to the WhatsApp group. FT-4: it moved from the footer to Contact.
  await page.goto("/contact");
  await expect(page.getByRole("main").getByRole("link", { name: /Join the community/ })).toHaveAttribute("href", /^https:\/\/chat\.whatsapp\.com\//);
  for (const p of ["/favicon.ico", "/icon.svg", "/apple-icon.png", "/brand/xplaind-logo.png", "/brand/xplaind-logo-dark.png"]) {
    expect((await request.get(p)).status(), p).toBe(200);
  }
  // FA-1: the favicon is the bare mark, with no background tile, and switches colour with the browser theme.
  const svg = await (await request.get("/icon.svg")).text();
  expect(svg).not.toMatch(/<rect[^>]*(width|height)="(100%|512|340)"/);
  expect(svg).toContain("prefers-color-scheme:dark");
  expect((svg.match(/<path /g) ?? []).length).toBe(3); // the three blades of the X
  // Old /community links land on the group too.
  const old = await request.get("/community", { maxRedirects: 0 });
  expect(old.status()).toBe(307);
  expect(old.headers().location).toMatch(/^https:\/\/chat\.whatsapp\.com\//);
});

test("the road keeps the screen's size after navigating back home (MO-6)", async ({ page }) => {
  // PF-1: the road is drawn only on screens 1024 px or wider.
  await page.setViewportSize({ width: 1366, height: 820 });
  await page.goto("/paths", { waitUntil: "networkidle" });
  // A marker on window survives only an in-site navigation, which is where the bug was.
  await page.evaluate(() => Object.assign(window, { stayedOnPage: true }));
  await page.getByRole("link", { name: "Xplaind home" }).first().click();
  await expect(page).toHaveURL(/\/$/);
  expect(await page.evaluate(() => (window as unknown as { stayedOnPage?: boolean }).stayedOnPage)).toBe(true);
  const canvas = page.locator(".journey-sky canvas");
  const webgl = await page.evaluate(() => Boolean(document.createElement("canvas").getContext("webgl2") ?? document.createElement("canvas").getContext("webgl")));
  test.skip(!webgl, "no WebGL in this browser: the road is not drawn, so there is nothing to size");
  await expect(canvas).toHaveCount(1, { timeout: 10_000 });
  // The layer fills the screen, and its drawing buffer has the screen's shape, not the shape of
  // the whole page it was briefly stretched to (which drew the road zoomed in until a refresh).
  await expect
    .poll(() =>
      canvas.evaluate((c: HTMLCanvasElement) => c.clientHeight === window.innerHeight && Math.abs(c.width / c.height - c.clientWidth / c.clientHeight) < 0.02),
    )
    .toBe(true);
});

test("LT-2: the home page offers lessons in Tamil, Hindi, Tanglish and Hinglish", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".home-hero").getByRole("radiogroup", { name: "Lesson language" }).getByRole("radio")).toHaveCount(5); // AQ-6
  const section = page.locator("#languages");
  await expect(section.getByRole("heading", { level: 2 })).toContainText("Every lesson, the way you would explain it to a friend");
  // AQ-6: the languages come right after "Start from where you are today", before the roles.
  expect(await page.evaluate(() => {
    const fields = document.getElementById("fields-heading")!.closest("section")!;
    return fields.nextElementSibling?.id;
  })).toBe("languages");
  // LT-5: one card; the language buttons switch the same real question and answer in place. It opens in Tamil.
  const pick = section.getByRole("group", { name: "Show the answer in" });
  await expect(pick.getByRole("button")).toHaveCount(5);
  await expect(section.getByText("Hallucination-னா என்ன?")).toBeVisible();
  for (const [label, q] of [["English", "What is a hallucination?"], ["हिन्दी", "Hallucination क्या है?"], ["Tanglish", "Hallucination-nnaa enna?"], ["Hinglish", "Hallucination kya hai?"]]) {
    await pick.getByRole("button", { name: label }).click();
    await expect(pick.getByRole("button", { name: label })).toHaveAttribute("aria-pressed", "true");
    await expect(section.getByText(q)).toBeVisible();
  }
  await expect(page.locator(".home-hero, #languages").getByText(/\bfree\b/i)).toHaveCount(0);
  await pick.getByRole("button", { name: "தமிழ்" }).click();
  await section.getByRole("link", { name: /Read all \d+ lessons in/ }).click();
  await expect(page).toHaveURL(/\/stop\/what-is-ai\/ta$/, { timeout: 30_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText("என்னன்னு தெரிஞ்சுக்கலாம்", { timeout: 30_000 });
  await expect(page.getByRole("main")).toHaveAttribute("lang", "ta");
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});

test("phones never download the 3D road (PF-1)", async ({ page }) => {
  const three: string[] = [];
  page.on("request", (r) => {
    if (/three/i.test(r.url())) three.push(r.url());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.waitForTimeout(3000);
  await expect(page.locator(".journey-sky canvas")).toHaveCount(0);
  expect(three).toEqual([]);
});

test("the home page shows the path into AI and the interviewer above the fold (VI-17, SW-2)", async ({ page }) => {
  await page.goto("/");
  const note = page.locator(".home-hero").getByRole("link", { name: /Your path into AI, from any job/ });
  await expect(note).toHaveAttribute("href", "/switch");
  expect((await note.boundingBox())!.y).toBeLessThan(page.viewportSize()!.height);
  await expect(page.locator(".home-hero").getByRole("link", { name: "Try a 2-question interview" })).toHaveAttribute("href", "/interview/simulator");
});

test("a working professional finds their field, the roles that fit and an estimate for their hours (SW-1)", async ({ page }) => {
  await page.goto("/");
  await page.locator(".home-hero").getByRole("link", { name: "Find my path into AI" }).click();
  await expect(page).toHaveURL(/\/switch$/);
  await page.getByRole("link", { name: /Infrastructure and cloud operations/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("don't know Python", { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "MLOps Engineer" })).toBeVisible();
  const estimate = page.getByText(/at 5 hours a week/).first();
  await expect(estimate).toBeVisible();
  const before = await estimate.textContent();
  // SW-5: the hours are a row of buttons (radios under their visible labels).
  // From the keyboard: arrows move between them, as in any radio group (5 → 7 → 10).
  const hours = page.getByRole("group", { name: "Hours a week I can give:" });
  await hours.getByRole("radio", { name: "5 hours", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(hours.getByRole("radio", { name: "10 hours", exact: true })).toBeChecked();
  await expect(page.getByText(/at 10 hours a week/).first()).toBeVisible();
  expect(before).not.toEqual(await page.getByText(/at 10 hours a week/).first().textContent());
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Start this roadmap" }).first().click();
  await expect(page).toHaveURL(/\/roadmap\/mlops-engineer$/, { timeout: 20_000 });
});


test("the IndexNow key file is served as plain text and robots.txt does not block it (IX-1)", async ({ request }) => {
  const key = (await import("../src/lib/indexnow")).INDEXNOW_KEY;
  const res = await request.get(`/${key}.txt`);
  expect(res.status()).toBe(200);
  expect((await res.text()).trim()).toBe(key);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).not.toMatch(new RegExp(`Disallow:\\s*/${key}`));
});

test("the field chooser shows the roles and first month for the work you pick (SW-4)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const list = page.getByRole("tablist", { name: "Where you are today" });
  await expect(list.getByRole("tab")).toHaveCount(6);
  const panel = page.getByRole("tabpanel");
  await list.getByRole("tab", { name: /Software testing/ }).click();
  await expect(list.getByRole("tab", { name: /Software testing/ })).toHaveAttribute("aria-selected", "true");
  await expect(panel.getByRole("link", { name: "See my full plan" })).toHaveAttribute("href", "/switch/testing");
  await expect(panel.getByText("Week 4")).toBeVisible();
  // arrow keys move between fields, as in any tab list
  await page.keyboard.press("ArrowDown");
  await expect(panel.getByRole("link", { name: "See my full plan" })).toHaveAttribute("href", /\/switch\/(?!testing)/);
});
