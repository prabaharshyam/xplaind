// AQ-2 (owner, 2026-12-18): real screenshots of the product for the home page, in light and dark, at 2x.
// Run the site first, with the demo call screen switched on:
//   NEXT_PUBLIC_SHOTS=1 npm run dev        (or npm run build && npm run start with the same variable)
//   npm run shots                          (BASE_URL defaults to http://localhost:3000; PW_CHROMIUM_PATH is honoured)
// It writes public/product/<name>-<light|dark>.webp. src/lib/product-shots.ts holds their sizes and alt texts, and
// the script prints the sizes so that file can be updated when a page's layout changes.
// The Actions workflow "Product screenshots" runs the same steps on GitHub, for machines without Chromium.
import { chromium, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { THEME_KEY } from "../src/lib/browser/theme";

const BASE = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const OUT = path.join(process.cwd(), "public", "product");
/** The widest picture kept, in pixels: twice the widest slot the home page shows it in. */
const MAX_WIDTH = 1400;
const QUALITY = 82;

type Clip = { x: number; y: number; width: number; height: number };
type Shot = {
  name: string;
  url: string;
  viewport: { width: number; height: number };
  /** Gets the page ready (waits, scrolls) and returns the area to keep, or null for the whole viewport. */
  frame: (page: Page) => Promise<Clip | null>;
};

/** The box of the first element matching a selector, in page coordinates. */
async function box(page: Page, selector: string): Promise<Clip> {
  const el = page.locator(selector).first();
  await el.waitFor({ state: "visible", timeout: 30_000 });
  const b = await el.evaluate((n) => {
    const r = n.getBoundingClientRect();
    return { x: r.left + window.scrollX, y: r.top + window.scrollY, width: r.width, height: r.height };
  });
  return b;
}

const SHOTS: Shot[] = [
  {
    name: "roadmap",
    url: "/roadmap/genai-engineer",
    viewport: { width: 1280, height: 800 },
    frame: async (page) => {
      // The map: the first two stages of the roadmap's timeline, from the top of the list down.
      const list = await box(page, "#panel-roadmap ol");
      const second = await page
        .locator("#panel-roadmap ol > li")
        .nth(1)
        .evaluate((n) => {
          const r = n.getBoundingClientRect();
          return r.bottom + window.scrollY;
        });
      const pad = 16;
      const height = Math.min(second - list.y, 1000) + pad * 2;
      return { x: list.x - pad, y: list.y - pad, width: list.width + pad * 2, height };
    },
  },
  {
    name: "lesson-phone",
    url: "/stop/what-is-ai",
    viewport: { width: 390, height: 844 },
    frame: async (page) => {
      // The video at the top of the screen, then the quick answer and the first part's heading under it.
      const target = page.locator("main video, main [data-video], main iframe, main .aspect-video").first();
      const top = (await target.count()) ? await target.evaluate((n) => n.getBoundingClientRect().top + window.scrollY) : (await box(page, "main h1")).y;
      await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 76)), top);
      return null;
    },
  },
  {
    // Owner, 2026-12-21: the home hero's Lesson tab shows the lesson on a laptop, like the other tabs.
    name: "lesson",
    url: "/stop/what-is-ai",
    viewport: { width: 1280, height: 800 },
    frame: async (page) => {
      // The lesson's head (crumbs, title, facts) at the top, with the video and the quick answer under it.
      const title = await box(page, "main h1");
      await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 110)), title.y);
      return null;
    },
  },
  {
    name: "report",
    url: "/interview/sample-report",
    viewport: { width: 1280, height: 900 },
    frame: async (page) => {
      // The verdict card and the skill scores under it.
      const verdict = await box(page, "section[aria-labelledby='verdict-heading']");
      const skills = await box(page, "section[aria-labelledby='skills-heading']");
      const pad = 24;
      return { x: verdict.x - pad, y: verdict.y - pad, width: verdict.width + pad * 2, height: skills.y + skills.height - verdict.y + pad * 2 };
    },
  },
  {
    name: "report-phone",
    url: "/interview/sample-report",
    viewport: { width: 390, height: 844 },
    frame: async (page) => {
      // The verdict card just under the header bar, with nothing half-hidden behind the bar's glass.
      const verdict = await box(page, "section[aria-labelledby='verdict-heading']");
      await page.evaluate((y) => window.scrollTo(0, Math.max(0, y - 72)), verdict.y);
      return null;
    },
  },
  {
    name: "call",
    url: "/interview/simulator?demo=call",
    viewport: { width: 390, height: 844 },
    frame: async (page) => {
      await page.locator("#call-heading").waitFor({ state: "visible", timeout: 30_000 });
      return null;
    },
  },
];

const STILL = "*, *::before, *::after { animation: none !important; transition: none !important; } [popovertarget='focus-timer'], .xp-streak { display: none !important; }";

// RM-17: the map draws its branches as the page scrolls; reduced motion has them drawn from the start.
async function main() {
  const only = process.argv[2];
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
  const sizes: Record<string, { width: number; height: number }> = {};
  for (const shot of SHOTS) {
    if (only && only !== shot.name) continue;
    for (const theme of ["light", "dark"] as const) {
      const context = await browser.newContext({ viewport: shot.viewport, deviceScaleFactor: 2, reducedMotion: "reduce" });
      // The theme the header switch would save (src/lib/browser/theme.ts), set before the page's own script reads it.
      await context.addInitScript(([key, value]) => localStorage.setItem(key, value), [THEME_KEY, theme] as const);
      const page = await context.newPage();
      await page.goto(`${BASE}${shot.url}`, { waitUntil: "networkidle", timeout: 90_000 });
      await page.addStyleTag({ content: STILL });
      await page.evaluate(() => document.fonts.ready);
      const clip = await shot.frame(page);
      await page.waitForTimeout(300);
      const png = await page.screenshot(clip ? { clip, fullPage: true } : {});
      const file = path.join(OUT, `${shot.name}-${theme}.webp`);
      const out = await sharp(png).resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: QUALITY }).toFile(file);
      sizes[shot.name] = { width: out.width, height: out.height };
      console.log(`wrote public/product/${shot.name}-${theme}.webp  ${out.width} x ${out.height}  ${Math.round(out.size / 1024)} KB`);
      await context.close();
    }
  }
  await browser.close();
  console.log("\nSizes for src/lib/product-shots.ts:", JSON.stringify(sizes));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
