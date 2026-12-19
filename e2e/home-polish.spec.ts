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

test("the weekly plan left the home deck for the menu (BR-4, PS-1)", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("tablist", { name: "Features" }).getByRole("tab", { name: "Stay on track" })).toHaveCount(0);
  await expect(page.locator('a[href="/plan"]').first()).toBeAttached();
});

test("roadmap, topic and project cards carry a line graphic, not just a small icon (BR-4)", async ({ page }) => {
  const scene = 'svg[viewBox="0 0 300 110"]';
  await page.goto("/paths");
  await expect(page.locator(scene)).toHaveCount(10);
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
  const lead = page.getByText(/^A step-by-step roadmap for each of the \d+ hottest AI roles of 2027\. Not sure\?/);
  await lead.scrollIntoViewIfNeeded();
  const link = lead.getByRole("link", { name: "Take the 2-minute level check" });
  const box = (await link.boundingBox())!;
  const text = await page.evaluate(() => {
    const p = [...document.querySelectorAll("p")].find((x) => x.textContent?.startsWith("A step-by-step roadmap for each"))!;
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

test("the hero note is two plain lines on a phone, with 'Find mine' on its own (HM-6, SW-2)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const link = page.locator(".home-hero").getByRole("link", { name: /Your path into AI, from any job/ });
  await expect(link).toBeVisible();
  const lines = await link.evaluate((a) => [...a.children].map((c) => Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(c).lineHeight))));
  expect(lines).toEqual([1, 1]); // the sentence and the call to action: one line each, nothing wrapped (HD-1 dropped the "New" label)
  // Both boxes in one measurement: the hero's entrance moves the whole link, so two separate reads can straddle the motion.
  const [sentence, tryIt] = await link.evaluate((a) => [...a.children].map((c) => c.getBoundingClientRect().toJSON() as DOMRect));
  expect(tryIt.y).toBeGreaterThan(sentence.y + sentence.height - 2);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

test("the front deck card's picture moves for a few seconds; cards behind it and reduced motion stay still (UX-26)", async ({ page }) => {
  const running = (sel: string) => page.locator(sel).evaluateAll((els) => els.filter((e) => getComputedStyle(e).animationName !== "none").length);
  await page.goto("/");
  // AQ-2: the other cards show real screenshots now; the resume card keeps its drawn example and its filling ring.
  await page.getByRole("tablist", { name: "Features" }).getByRole("tab", { name: "Resume" }).click();
  expect(await running(".deck-card[data-front] .lx-ring")).toBe(1);
  expect(await running(".deck-card:not([data-front]) .lx-fill, .deck-card:not([data-front]) .lx-ring")).toBe(0);
  // Each loop stops on its own: a finite number of runs, never infinite (WCAG 2.2.2).
  const counts = await page.locator(".deck-card[data-front] [class*='lx-']").evaluateAll((els) => els.map((e) => getComputedStyle(e).animationIterationCount));
  expect(counts).not.toContain("infinite");
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await running(".deck-card [class*='lx-travel'], .deck-card .lx-fill, .deck-card .lx-wave > *, .deck-card .lx-ring")).toBe(0);
});

// AQ-6 (owner, 2026-12-19, MARKET = india-first): the hero shows the first lesson in five languages.
test("the hero's language chips swap the first lesson's quick answer, by tap or arrow keys, and scroll on a phone (AQ-6)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/", { waitUntil: "networkidle" }); // taps before hydration are lost
  const hero = page.locator(".home-hero");
  await expect(hero.getByRole("heading", { level: 1 })).toContainText("Explained in your language.");
  const group = hero.getByRole("radiogroup", { name: "Lesson language" });
  const chips = group.getByRole("radio");
  await expect(chips).toHaveCount(5);
  await expect(group.getByRole("radio", { name: "English" })).toHaveAttribute("aria-checked", "true");
  const sample = hero.locator("p[lang]").filter({ hasText: /\S/ }).last();
  const english = await sample.innerText();

  await group.getByRole("radio", { name: "தமிழ்" }).click();
  await expect(group.getByRole("radio", { name: "தமிழ்" })).toHaveAttribute("aria-checked", "true");
  await expect(sample).toHaveAttribute("lang", "ta");
  expect(await sample.innerText()).not.toBe(english);
  await expect(hero.getByRole("link", { name: /Read this lesson/ })).toHaveAttribute("href", "/stop/what-is-ai/ta");

  // Arrow keys move the choice and the focus; only the chosen chip is a tab stop.
  await page.keyboard.press("ArrowRight");
  await expect(group.getByRole("radio", { name: "हिन्दी" })).toHaveAttribute("aria-checked", "true");
  await expect(group.getByRole("radio", { name: "हिन्दी" })).toBeFocused();
  await expect(sample).toHaveAttribute("lang", "hi");
  await page.keyboard.press("ArrowLeft");
  await expect(group.getByRole("radio", { name: "தமிழ்" })).toBeFocused();
  await page.keyboard.press("End");
  await expect(group.getByRole("radio", { name: "Hinglish" })).toHaveAttribute("aria-checked", "true");
  await expect(group.locator('[tabindex="0"]')).toHaveCount(1);

  // At 360 px the row scrolls sideways with no visible scrollbar, and the page itself never does.
  expect(await group.evaluate((el) => ({ scrolls: el.scrollWidth > el.clientWidth, bar: getComputedStyle(el).scrollbarWidth }))).toEqual({ scrolls: true, bar: "none" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  // Scoped to the switcher: the rest of the hero still fades in for a second after load (site-motion.tsx).
  expect((await new AxeBuilder({ page }).include("[data-hero-languages]").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze()).violations).toEqual([]);
});

test("the proof band shows what is inside as four cards and the market as one panel, without overflow or a11y faults (HM-9)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  const inside = page.locator("#trust-heading").locator("xpath=ancestor::div[1]");
  await expect(inside.locator("dt")).toHaveCount(4);
  const market = page.getByRole("heading", { name: "India's AI job market" }).locator("xpath=ancestor::div[contains(@class,'bg-brand-800')][1]");
  await expect(market.locator("dt")).toHaveCount(3);
  await expect(market.getByRole("link", { name: "Sources" })).toHaveAttribute("href", "#market-sources");
  await expect(market.getByText(/checked \d/)).toBeVisible();
  // Only a real share (16%) gets a bar; the count and the growth figure do not.
  await expect(market.locator("[style*='width:16%']")).toHaveCount(1);
  await expect(market.locator("[style*='width:16%']")).toBeVisible();
  for (const empty of await market.locator("[style*='width:0%']").all()) await expect(empty).toBeHidden(); // no bar for the others on a phone
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const axe = await new AxeBuilder({ page }).include("#trust-heading").withTags(["wcag2a", "wcag2aa"]).analyze();
  expect(axe.violations).toEqual([]);
  const lists = (await new AxeBuilder({ page }).withRules(["definition-list", "dlitem"]).analyze()).violations;
  expect(lists).toEqual([]);
});

test("every review card in the row is the same height, and the counts sit outside the dark band (HD-2)", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByRole("list", { name: "Testimonials, scroll sideways" }).locator("figure");
  await expect(cards.first()).toBeVisible();
  const heights = await cards.evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().height)));
  expect(new Set(heights).size).toBe(1);
  // The reviews are the dark band; "What is inside, today" is its own section on the light page.
  await expect(page.locator('section[data-theme="dark"]').locator("#voices-heading")).toHaveCount(1);
  await expect(page.locator('section[data-theme="dark"]').locator("#trust-heading")).toHaveCount(0);
});
