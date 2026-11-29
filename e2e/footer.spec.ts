import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

test("the footer keeps the six menu sections, then the copyright and the email, and nothing else (FT-4)", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  // Phones: each section is a closed row, so the footer stays short.
  for (const name of ["Learn", "Interview prep", "Career", "AI Studio", "Resources", "Company"]) {
    await expect(footer.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  const company = footer.locator("summary", { hasText: "Company" });
  await company.click();
  for (const [name, href] of [["All pages", "/explore"], ["Contact", "/contact"], ["About", "/about"]] as const) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  await expect(footer.getByText("© Xplaind, a brand of ZEREH Ventures")).toBeVisible();
  await expect(footer.getByRole("link", { name: "hello@xplaind.in" })).toHaveAttribute("href", "mailto:hello@xplaind.in");
  // Not in the footer any more: the policy links, the logo and promises, the community button, the phone, the GST number.
  for (const gone of [/8608761359/, /33GDZPS4274J1ZK/, /Monday to Saturday/, /affiliate links/i, /No ads and no sponsored/]) await expect(footer.getByText(gone)).toHaveCount(0);
  for (const name of ["Privacy", "Terms", "Refunds and cancellations"]) await expect(footer.getByRole("link", { name, exact: true })).toHaveCount(0);
  await expect(footer.getByRole("link", { name: /Join the community/ })).toHaveCount(0);
  expect((await footer.boundingBox())!.height).toBeLessThan(900);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const axe = await new AxeBuilder({ page }).include("footer").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("on a laptop the footer shows every menu item in open columns (FT-2, FT-4)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/glossary");
  const footer = page.getByRole("contentinfo");
  for (const name of ["Learn", "Interview prep", "Career", "AI Studio", "Resources", "Company"]) {
    await expect(footer.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  for (const name of ["Roadmaps", "Stay on track", "Mock interview", "Prep plan", "Questions", "Jobs and salaries", "Certifications", "Resume review", "Study from my notes & books", "AI tutor", "Code playground", "Pricing", "Courses", "Affiliate disclosure", "Meet the founder", "Contact"]) {
    await expect(footer.getByRole("link", { name, exact: true }), name).toBeVisible();
  }
  const axe = await new AxeBuilder({ page }).include("footer").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("the policies and company pages are listed on Contact and on Terms (FT-4)", async ({ page }) => {
  for (const path of ["/contact", "/terms"]) {
    await page.goto(path);
    const list = page.getByRole("region", { name: "Policies and more" });
    for (const [name, href] of [["Privacy policy", "/privacy"], ["Terms of use", "/terms"], ["Refunds and cancellations", "/refunds"], ["Affiliate disclosure", "/disclosure"], ["How we rank", "/how-we-rank"], ["About Xplaind", "/about"], ["Contact", "/contact"], ["All pages", "/explore"]] as const) {
      await expect(list.getByRole("link", { name }), `${path}: ${name}`).toHaveAttribute("href", href);
    }
    await expect(list.getByRole("link", { name: /Join the community/ })).toHaveAttribute("href", /chat\.whatsapp\.com|\/community/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  }
});

test("All pages lists everything the footer used to, and is accessible (FT-1)", async ({ page }) => {
  await page.goto("/explore");
  const main = page.getByRole("main");
  for (const name of ["Roadmaps", "Library", "Glossary", "Mock interview", "Courses", "Books", "Research papers", "Affiliate disclosure", "Jobs and salaries", "Meet the founder", "For colleges", "Learner stories", "Pricing", "Contact", "Refunds and cancellations"]) {
    await expect(main.getByRole("link", { name, exact: true }), name).toBeVisible();
  }
  await expect(main.getByRole("link", { name: /Join the community/ })).toHaveAttribute("href", /^https:\/\/chat\.whatsapp\.com\//);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("the reading-progress line sits below the menu pill, not behind it (LS-3)", async ({ page }) => {
  await page.goto("/stop/terminal-and-git");
  await page.waitForSelector(".lx-progress", { state: "attached" });
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(300);
  const { pill, bar } = await page.evaluate(() => ({
    pill: document.querySelector(".site-header > div")!.getBoundingClientRect().bottom,
    bar: document.querySelector(".lx-progress")!.getBoundingClientRect().top,
  }));
  expect(bar).toBeGreaterThanOrEqual(pill);
});
