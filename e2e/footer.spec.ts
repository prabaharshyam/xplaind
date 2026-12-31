import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 740 } });

test("the footer has four short sections, then the copyright, the small links and the email (FT-4, AQ-3)", async ({ page }) => {
  await page.goto("/");
  const footer = page.getByRole("contentinfo");
  await footer.scrollIntoViewIfNeeded();
  // Phones: each section is a closed row, so the footer stays short.
  for (const name of ["Learn", "Interview", "Career", "Company"]) {
    await expect(footer.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  for (const gone of ["Interview prep", "AI Studio", "Resources"]) await expect(footer.getByRole("heading", { name: gone, exact: true })).toHaveCount(0);
  const company = footer.locator("summary", { hasText: "Company" });
  await company.click();
  for (const [name, href] of [["All pages", "/explore"], ["Contact", "/contact"], ["About", "/about"], ["Privacy", "/privacy"], ["Terms", "/terms"], ["Refunds", "/refunds"]] as const) {
    await expect(footer.getByRole("link", { name, exact: true })).toHaveAttribute("href", href);
  }
  await expect(footer.getByText("© Xplaind, a brand of ZEREH Ventures")).toBeVisible();
  await expect(footer.getByRole("link", { name: "hello@xplaind.in" })).toHaveAttribute("href", "mailto:hello@xplaind.in");
  // Not in the footer: the logo and promises, the community button, the phone, the GST number.
  for (const gone of [/8608761359/, /33GDZPS4274J1ZK/, /Monday to Saturday/, /affiliate links/i, /No ads and no sponsored/]) await expect(footer.getByText(gone)).toHaveCount(0);
  await expect(footer.getByRole("link", { name: /Join the community/ })).toHaveCount(0);
  expect((await footer.boundingBox())!.height).toBeLessThan(900);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  const axe = await new AxeBuilder({ page }).include("footer").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  expect(axe.violations).toEqual([]);
});

test("on a laptop the footer shows four open columns of about 22 links (FT-2, AQ-3)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/glossary");
  const footer = page.getByRole("contentinfo");
  for (const name of ["Learn", "Interview", "Career", "Company"]) {
    await expect(footer.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  for (const name of ["All roadmaps", "AI Engineer roadmap", "FDE roadmap", "Gen AI roadmap", "Xplorables", "Mock interview", "Sample report", "Question bank", "Prep plan", "Resume review", "Jobs and salaries", "Proof Sprint", "Pricing", "Meet the founder", "Contact", "Affiliate disclosure", "All pages"]) {
    await expect(footer.getByRole("link", { name, exact: true }), name).toBeVisible();
  }
  for (const gone of ["Stay on track", "AI tutor", "Code playground", "Courses", "For colleges", "Daily drill"]) {
    await expect(footer.getByRole("link", { name: gone, exact: true }), gone).toHaveCount(0);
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

test("the reading-progress line sits on the top edge of the screen, whether or not the menu is showing (LS-5)", async ({ page }) => {
  await page.goto("/stop/terminal-and-git");
  await page.waitForSelector(".lx-progress", { state: "attached" });
  for (const y of [0, 1200]) {
    await page.evaluate((to) => window.scrollTo(0, to), y);
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.querySelector(".lx-progress")!.getBoundingClientRect().top)).toBe(0);
  }
});
