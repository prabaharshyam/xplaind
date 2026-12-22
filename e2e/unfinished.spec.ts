import { expect, test, type Page } from "@playwright/test";

// AQ-7: nothing on the public site looks half-built.

for (const path of ["/", "/paths", "/roadmap/genai-engineer", "/switch"]) {
  test(`no "coming soon" text on ${path} (AQ-7)`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByText(/coming soon/i)).toHaveCount(0);
  });
}

/** The top offset of each role card, grouped into rows, as the number of cards in each row. */
const rowSizes = (page: Page) =>
  page.getByRole("list", { name: "AI roles" }).evaluate((ul) => {
    const rows = new Map<number, number>();
    for (const li of Array.from(ul.children) as HTMLElement[]) {
      if (!li.checkVisibility()) continue;
      const top = Math.round(li.getBoundingClientRect().top);
      rows.set(top, (rows.get(top) ?? 0) + 1);
    }
    return [...rows.values()];
  });

for (const [width, expected] of [
  [1280, [2, 2, 2, 2, 2, 1]], // HD-6: a contents page, two ruled columns; SA-1: the eleventh role takes both
  [768, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]], // owner, 2026-12-21: names on one line, so one column below 1280 px
] as const) {
  test(`the role grid has no lone card at ${width} px (AQ-7)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    expect(await rowSizes(page)).toEqual(expected);
    // No gap beside the last role: it is as wide as the list, or ends its right column.
    const list = page.getByRole("list", { name: "AI roles" });
    const [ul, li] = [(await list.boundingBox())!, (await list.getByRole("listitem").last().boundingBox())!];
    expect(Math.abs(ul.x + ul.width - (li.x + li.width))).toBeLessThan(2);
  });
}

test("phones show five roles and a link to all of them (AQ-7, HD-6)", async ({ page }) => {
  await page.goto("/");
  expect(await rowSizes(page)).toEqual([1, 1, 1, 1, 1]);
  const all = page.getByRole("link", { name: /See all 11 roles/ });
  await expect(all).toHaveAttribute("href", "/paths");
  expect((await all.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

/** Every shown h2 has a size, and nothing inside it is faded or moved. */
const headingProblems = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll("h2"))
      .filter((h) => h.checkVisibility())
      .flatMap((h) => {
        const box = h.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) return [`${h.textContent}: no size`];
        return [h, ...Array.from(h.querySelectorAll<HTMLElement>("*"))].flatMap((el) => {
          const cs = getComputedStyle(el);
          const moved = cs.transform !== "none" || (cs.translate !== "none" && cs.translate !== "0px");
          return cs.opacity !== "1" || moved ? [`${h.textContent}: opacity ${cs.opacity}, transform ${cs.transform}`] : [];
        });
      }),
  );

for (const width of [360, 1280]) {
  test(`headings on / are whole right after load at ${width} px (AQ-7)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "load" });
    expect(await headingProblems(page)).toEqual([]);
    // and still whole once the motion system has loaded and the page has been scrolled through
    await page.waitForTimeout(1500);
    await page.mouse.wheel(0, 4000);
    await page.waitForTimeout(500);
    expect(await headingProblems(page)).toEqual([]);
  });
}

test("headings show with JavaScript off (AQ-7)", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto("/");
  for (const name of ["Choose your AI role", "Questions you might have"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await context.close();
});
