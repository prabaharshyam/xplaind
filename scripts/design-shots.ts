// HD-7: pictures of key screens, signed out and signed in, on desktop (1280) and phone (390), for design reviews.
// Run against the accounts-on test build and the Supabase stand-in (no real account is used):
//   npm run build:app && (npm run mock:supabase &) && (npm run start:app &)
//   BASE_URL=http://localhost:3200 OUT=shots/after npx tsx scripts/design-shots.ts
// The "Design screenshots" Actions workflow runs it on GitHub for machines without Chromium. Motion is reduced, so
// every picture shows the settled page.
import { chromium, type Browser } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.BASE_URL ?? "http://localhost:3200").replace(/\/$/, "");
const OUT = process.env.OUT ?? "shots";
const COOKIE = "sb-localhost-auth-token";
const b64url = (s: string) => Buffer.from(s).toString("base64url");

const PUBLIC = [
  ["home", "/"],
  ["roadmaps", "/paths"],
  ["roadmap", "/roadmap/ai-engineer"],
  ["lesson", "/stop/rag-app"],
  ["interview", "/interview"],
  ["sample-report", "/interview/sample-report"],
  ["pricing", "/pricing"],
  ["switch", "/switch"],
  ["switch-field", "/switch/developer"],
  ["library", "/library"],
  ["blog", "/blog"],
  ["about", "/about"],
  ["projects", "/projects"],
  ["questions", "/interview/top"],
  ["signin", "/signin"],
  ["start", "/start"],
  ["explore", "/explore"],
  ["terms", "/terms"],
] as const;

const SIGNED_IN = [
  ["app-home", "/dashboard"],
  ["app-lesson", "/stop/rag-app"],
  ["app-roadmap", "/roadmap/ai-engineer"],
  ["app-interview", "/interview"],
  ["app-reports", "/interview/reports"],
  ["app-practice", "/practice"],
  ["app-plan", "/plan"],
  ["app-sprint", "/sprint/me"],
  ["app-settings", "/settings"],
  ["app-billing", "/settings/billing"],
] as const;

const SIZES = [
  { tag: "desktop", width: 1280, height: 800 },
  { tag: "phone", width: 390, height: 844 },
] as const;

function session() {
  const now = Math.floor(Date.now() / 1000);
  const user = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "learner@example.com", app_metadata: { provider: "email" }, user_metadata: {} };
  const claims = { sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", exp: now + 3600, iat: now };
  const jwt = [b64url(JSON.stringify({ alg: "HS256", typ: "JWT" })), b64url(JSON.stringify(claims)), "test"].join(".");
  return { access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token: "test-refresh", user };
}

async function shoot(browser: Browser, pages: readonly (readonly [string, string])[], signedIn: boolean) {
  for (const size of SIZES) {
    const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, reducedMotion: "reduce", deviceScaleFactor: 1 });
    await context.addInitScript(() => {
      try {
        sessionStorage.setItem("xp-booted", "1");
        localStorage.setItem("xp-theme", "light");
      } catch {}
    });
    if (signedIn) await context.addCookies([{ name: COOKIE, value: `base64-${b64url(JSON.stringify(session()))}`, url: BASE }]);
    const page = await context.newPage();
    for (const [name, url] of pages) {
      try {
        await page.goto(BASE + url, { waitUntil: "networkidle", timeout: 60_000 });
        await page.waitForTimeout(800);
        const file = path.join(OUT, `${name}-${size.tag}.jpg`);
        const full = await page.evaluate(() => document.documentElement.scrollHeight);
        await page.screenshot({ path: file, type: "jpeg", quality: 70, clip: { x: 0, y: 0, width: size.width, height: Math.min(full, size.height * 2.5) }, fullPage: true });
        console.log("ok", file);
      } catch (e) {
        console.log("failed", name, size.tag, String(e).slice(0, 200));
      }
    }
    await context.close();
  }
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined });
  await shoot(browser, PUBLIC, false);
  await shoot(browser, SIGNED_IN, true);
  await browser.close();
}

void main();
