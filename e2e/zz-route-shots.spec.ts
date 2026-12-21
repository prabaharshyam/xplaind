// TEMPORARY (HD-8): pictures of the 3D road for the owner, printed to the CI log because the cloud browser has no WebGL.
// Delete after the pictures are taken.
import { test } from "@playwright/test";

test.use({
  viewport: { width: 1440, height: 900 },
  isMobile: false,
  hasTouch: false,
  deviceScaleFactor: 1,
  userAgent: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36",
  launchOptions: { executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"] },
});

test("route shots (temporary)", async ({ page }) => {
  test.setTimeout(120_000);
  for (const theme of ["light", "dark"]) {
    await page.addInitScript((t) => localStorage.setItem("xp-theme", t), theme);
    await page.goto("/", { waitUntil: "load" });
    await page.waitForTimeout(2500);
    const mode = await page.locator("[data-route]").getAttribute("data-route");
    console.log(`ROUTE-MODE ${theme} ${mode}`);
    for (const p of theme === "light" ? [0, 0.12, 0.36, 0.6, 0.82, 1] : [0.36, 1]) {
      await page.evaluate((pp) => {
        const band = document.querySelector<HTMLElement>("[data-route]")!;
        const top = band.getBoundingClientRect().top + window.scrollY;
        const run = band.offsetHeight - window.innerHeight * 0.7;
        window.scrollTo({ top: top - 96 + pp * run, behavior: "instant" as ScrollBehavior });
      }, p);
      await page.waitForTimeout(3000);
      const shot = (await page.screenshot({ type: "jpeg", quality: 72 })).toString("base64");
      const name = `${theme}-${Math.round(p * 100)}`;
      for (let i = 0; i < shot.length; i += 8000) console.log(`SHOT ${name} ${i / 8000} ${shot.slice(i, i + 8000)}`);
      console.log(`SHOT-END ${name}`);
    }
  }
});
