import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("the home page shows what early users said (SO-1)", async ({ page }) => {
  await page.goto("/");
  const section = page.getByRole("region", { name: "What early learners say" });
  await expect(section.getByText("Rajakumar", { exact: true })).toBeVisible();
  await expect(section.getByText("Program Manager at MNC")).toBeVisible();
  await expect(section.locator("figure")).toHaveCount(5);
});

test("the testimonials are a sideways row with short excerpts and a way to read more (SO-1, BR-4)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const row = page.getByRole("list", { name: "Testimonials, scroll sideways" });
  await row.scrollIntoViewIfNeeded();
  // the short version first, the whole quote on request
  await expect(page.getByText("It gives me the clarity and direction I need")).toHaveCount(0);
  await page.getByRole("button", { name: "Read more from Rajakumar" }).click();
  await expect(page.getByText("It gives me the clarity and direction I need to build my skills and grow my career.")).toBeVisible();
  await page.getByRole("button", { name: "Show less from Rajakumar" }).click();
  await expect(page.getByText("It gives me the clarity and direction I need")).toHaveCount(0);
  // the arrow moves the row sideways
  const before = await row.evaluate((el) => el.scrollLeft);
  await page.getByRole("button", { name: "Next testimonials" }).click();
  await expect.poll(() => row.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before);
});

test("the weekly plan left the home deck and stays one tap from All pages (BR-4, PS-1, APP-11)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("tablist", { name: "Features" }).getByRole("tab", { name: "Stay on track" })).toHaveCount(0);
  // APP-11: it left the app's menu too (the app Home links to it twice); All pages keeps it.
  await page.goto("/explore");
  await expect(page.locator('main a[href="/plan"]').first()).toBeAttached();
});

test("roadmap, topic and project cards carry a line graphic, not just a small icon (BR-4)", async ({ page }) => {
  const scene = 'svg[viewBox="0 0 300 110"]';
  await page.goto("/paths");
  await expect(page.locator("main li [data-scene] svg")).toHaveCount(11); // HD-13: a role's is a drawing of its work
  await page.goto("/library/topics");
  // The By topic view appears once the page has read its address, so wait for a card before counting.
  await expect(page.getByRole("link", { name: /^Agents/ }).first()).toBeVisible();
  expect(await page.locator(scene).count()).toBeGreaterThanOrEqual(20);
  await page.goto("/projects");
  expect(await page.locator(scene).count()).toBeGreaterThanOrEqual(20);
});

test("on a phone the level-check link starts its own line under 'Choose your AI role' (HM-3)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const lead = page.getByText(/^Random tutorials leave gaps\. .*Not sure where to start\?/);
  await lead.scrollIntoViewIfNeeded();
  const link = lead.getByRole("link", { name: "Take the 2-minute level check" });
  const box = (await link.boundingBox())!;
  const text = await page.evaluate(() => {
    const p = [...document.querySelectorAll("p")].find((x) => x.textContent?.startsWith("Random tutorials leave gaps"))!;
    const r = document.createRange();
    r.setStart(p.firstChild!, 0);
    r.setEnd(p.firstChild!, p.firstChild!.textContent!.length);
    const rects = r.getClientRects();
    return rects[rects.length - 1].bottom;
  });
  expect(box.y).toBeGreaterThanOrEqual(text - 1); // the link sits below the sentence before it
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("'Choose your AI role' stays on one line on phones, with 'Compare all roles' under it on the left (HM-4)", async ({ page }) => {
  for (const width of [360, 390]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const h = page.locator("#roles-heading");
    await h.scrollIntoViewIfNeeded();
    const lines = await h.evaluate((e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)));
    expect(lines, `${width}px`).toBe(1);
    const hb = (await h.boundingBox())!;
    const cb = (await page.locator("#roles").getByRole("link", { name: "Compare all roles →" }).boundingBox())!;
    expect(cb.y).toBeGreaterThan(hb.y + hb.height - 2); // under the heading
    expect(Math.abs(cb.x - hb.x)).toBeLessThan(2); // on the left edge, not pushed right
  }
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto("/");
  const h = (await page.locator("#roles-heading").boundingBox())!;
  const c = (await page.locator("#roles").getByRole("link", { name: "Compare all roles →" }).boundingBox())!;
  expect(c.x).toBeGreaterThan(h.x + h.width); // from 640 px up it sits beside the heading, on the right
});

test("opening the site on consecutive days builds the streak, even with no lesson finished; the website header does not show it (ST-1, APP-8)", async ({ page }) => {
  const day = (back: number) => new Date(Date.now() + 5.5 * 3600_000 - back * 86_400_000).toISOString().slice(0, 10);
  await page.addInitScript((days) => {
    if (!localStorage.getItem("xplaind.visits.v1")) localStorage.setItem("xplaind.visits.v1", JSON.stringify({ version: 1, days }));
  }, [day(3), day(2), day(1)]);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  // Three earlier days plus today is a four-day streak. APP-8: the header chip shows only in the app frame, not here.
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("xplaind.visits.v1")!).days.length), { timeout: 20_000 }).toBe(4);
  await expect(page.getByRole("banner").getByRole("link", { name: /-day streak/ })).toHaveCount(0);
});

test("the visit endpoint needs a signed-in learner (ST-1)", async ({ request }) => {
  const res = await request.post("/api/visit");
  expect([401, 503]).toContain(res.status());
});

test("the home page is a notebook: numbered sections, framed figures and real text at 12 px or more (HD-6)", async ({ page }) => {
  for (const [width, figures] of [[1440, 6], [800, 5], [390, 4]]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    // Sections 01 to 06 carry their number: in the margin on wide screens, in the label on phones.
    for (const n of ["01", "02", "03", "04", "05", "06"]) await expect(page.getByText(n, { exact: true }).or(page.getByText(new RegExp(`^${n} · `))).first()).toBeAttached();
    // VC-2: the figures count up from 1 down the page with no gap, on each screen size.
    const shown = await page.locator("figcaption").evaluateAll((els) => els.filter((e) => e.checkVisibility()).flatMap((e) => (e as HTMLElement).innerText.match(/^fig\. (\d+)/)?.[1] ?? []));
    expect(shown, String(width)).toEqual(["1", "2", "3", "4", "5", "6"].slice(0, figures));
    const sizes = await page.locator("main p, main figcaption, main li, main a, main dt, main dd, main button").evaluateAll((els) => els.filter((e) => e.checkVisibility()).map((e) => parseFloat(getComputedStyle(e).fontSize)));
    expect(Math.min(...sizes), String(width)).toBeGreaterThanOrEqual(12);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  }
  // The hero's tabs work from the keyboard, and the hero passes axe.
  const tabs = page.getByRole("tablist", { name: "See the product" });
  await tabs.getByRole("tab", { name: "Roadmap" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tabs.getByRole("tab", { name: "Lesson" })).toHaveAttribute("aria-selected", "true");
  // HD-7: the $1M review's resume showcase is back, as the hero's fourth tab.
  await tabs.getByRole("tab", { name: "Resume" }).click();
  await expect(page.locator("#hero-panel").getByText("Target role:")).toBeVisible();
  // The re-audit's role lines stay: each role says where its path starts and ends (shown from 640 px, so attached here at 360).
  await expect(page.getByText(/^From .+ to .+, in \d+ stages\.$/)).toHaveCount(11);
  expect((await new AxeBuilder({ page }).include(".home-hero").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
});

test("the notebook moves softly, never for ever, and stays still under reduced motion (HD-6)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const running = (sel: string) => page.locator(sel).evaluateAll((els) => els.filter((e) => getComputedStyle(e).animationName !== "none").length);
  // The hero figure lands on the page and the line under "any job." draws in.
  expect(await running(".nb-land")).toBe(1);
  expect(await running(".nb-mark-hero")).toBe(1);
  // Nothing in the notebook loops for ever (WCAG 2.2.2).
  const counts = await page.locator("[class*='nb-']").evaluateAll((els) => els.map((e) => getComputedStyle(e).animationIterationCount));
  expect(counts).not.toContain("infinite");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await running("[class*='nb-'], [class*='nb-'] path")).toBe(0);
  // The marks are drawn in full, not left clipped by the reveal.
  expect(await page.locator(".nb-mark").first().evaluate((e) => getComputedStyle(e).clipPath)).toBe("none");
});

test("the front deck card's picture moves for a few seconds; cards behind it and reduced motion stay still (UX-26)", async ({ page }) => {
  const running = (sel: string) => page.locator(sel).evaluateAll((els) => els.filter((e) => getComputedStyle(e).animationName !== "none").length);
  // HD-5: the deck left the home page; pricing keeps it, with the resume card's drawn example and its filling ring.
  await page.goto("/pricing");
  await page.getByRole("tablist", { name: "What Pro gives you" }).getByRole("tab", { name: "Resume" }).click();
  expect(await running(".deck-card[data-front] .lx-ring")).toBe(1);
  expect(await running(".deck-card:not([data-front]) .lx-fill, .deck-card:not([data-front]) .lx-ring")).toBe(0);
  // Each loop stops on its own: a finite number of runs, never infinite (WCAG 2.2.2).
  const counts = await page.locator(".deck-card[data-front] [class*='lx-']").evaluateAll((els) => els.map((e) => getComputedStyle(e).animationIterationCount));
  expect(counts).not.toContain("infinite");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await running(".deck-card [class*='lx-travel'], .deck-card .lx-fill, .deck-card .lx-wave > *, .deck-card .lx-ring")).toBe(0);
});

test("the proof section counts what is inside and shows the market as one sourced figure, without overflow or a11y faults (HM-9, HD-6)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const section = page.locator("#trust-heading").locator("xpath=ancestor::section[1]");
  await expect(section.locator("dl").first().locator("dt")).toHaveCount(4);
  const market = section.locator("figure");
  await expect(market.getByRole("heading", { name: /india's ai job market/ })).toBeVisible();
  await expect(market.locator("dt")).toHaveCount(3);
  await expect(market.getByRole("link", { name: "Sources" })).toHaveAttribute("href", "#market-sources");
  await expect(market.getByText(/checked \d/)).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const axe = await new AxeBuilder({ page }).include("#trust-heading").withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(axe.violations).toEqual([]);
  const lists = (await new AxeBuilder({ page }).withRules(["definition-list", "dlitem"]).analyze()).violations;
  expect(lists).toEqual([]);
});

test("every review note in the row is the same height, and the mock interview page is the one dark section (HD-2, HD-6)", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByRole("list", { name: "Testimonials, scroll sideways" }).locator("figure");
  await expect(cards.first()).toBeVisible();
  const heights = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
  const dark = page.locator('main section[data-theme="dark"]');
  await expect(dark).toHaveCount(1);
  await expect(dark.locator("#interview-heading")).toHaveText("An AI mock interview that gets you ready for the real one"); // HD-11
  await expect(dark.getByRole("link", { name: "Try 2 questions" })).toHaveAttribute("href", "/interview/simulator");
  await expect(dark.getByRole("link", { name: "See a sample report" })).toHaveAttribute("href", "/interview/sample-report");
});
