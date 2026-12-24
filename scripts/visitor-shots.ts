// Temporary (removed before the merge): pictures and layout checks for the new visitor fixes, on the Pro test build.
import { chromium, type Page } from "@playwright/test";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://localhost:3300";
const OUT = process.env.OUT ?? "shots";
const b64url = (s: string) => Buffer.from(s).toString("base64url");
const PUBLIC: [string, string][] = [
  ["home", "/"], ["switch", "/switch"], ["switch-student", "/switch/student"], ["start", "/start"], ["result", "/result"], ["roadmap", "/roadmap/ai-engineer"], ["roadmap-genai", "/roadmap/genai-engineer"],
  ["paths", "/paths"], ["lesson-free", "/stop/what-is-ai"], ["lesson-pro", "/stop/rag-app"], ["interview-room", "/interview/simulator"], ["questions", "/interview"], ["drill", "/interview/drill"], ["projects", "/projects"], ["project", "/projects/document-qa-api"],
  ["pricing", "/pricing"], ["signin", "/signin"], ["stories", "/stories"], ["blog", "/blog"], ["certifications", "/certifications"], ["sprint", "/sprint"], ["contact", "/contact"], ["library", "/library"], ["resume", "/ai/resume"], ["tutor", "/ai/tutor"], ["ai", "/ai"],
  ["practice", "/practice"], ["plan", "/plan"], ["papers", "/papers"], ["jobs", "/jobs"], ["sample-report", "/interview/sample-report"], ["topic", "/topics/llm"], ["missing", "/no-such-page"],
];
const SIGNED: [string, string][] = [
  ["app-home", "/dashboard"], ["app-roadmap", "/roadmap/ai-engineer"], ["app-lesson", "/stop/what-is-ai"], ["app-start", "/start"], ["app-result", "/result"], ["app-plan", "/plan"], ["app-interview-room", "/interview/simulator"], ["app-questions", "/interview"], ["app-drill", "/interview/drill"], ["app-practice", "/practice"], ["app-switch", "/switch"],
  ["app-paths", "/paths"], ["app-library", "/library"], ["app-projects", "/projects"], ["app-sprint", "/sprint/me"], ["app-tutor", "/ai/tutor"], ["app-resume", "/ai/resume"], ["app-settings", "/settings"], ["app-billing", "/settings/billing"], ["app-reports", "/interview/reports"], ["app-prep", "/interview/prep"], ["app-pricing", "/pricing"], ["app-certifications", "/certifications"],
];
const SIZES = [[360, 740], [390, 844], [430, 932], [1280, 800]] as const;
const attempt = JSON.stringify({ version: 1, goal: "ai-engineer", weeklyHours: 5, completedOn: "2026-12-24", quick: true, answers: ["ai-vs-ml", "clear-prompt", "confidential-data", "knowledge-cutoff", "made-up-citation", "training"].map((id) => ({ questionId: `b1-${id}`, level: "B1", topicTags: ["llm-basics", "prompting"], choice: null, correct: false })) });

const session = () => {
  const now = Math.floor(Date.now() / 1000);
  const user = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "learner@example.com", app_metadata: { provider: "email" }, user_metadata: {} };
  const jwt = [b64url(JSON.stringify({ alg: "HS256", typ: "JWT" })), b64url(JSON.stringify({ sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", exp: now + 3600, iat: now })), "test"].join(".");
  return { access_token: jwt, token_type: "bearer", expires_in: 3600, expires_at: now + 3600, refresh_token: "test-refresh", user };
};

/** Sideways scroll, text cut by its own box, and words that should not be on a page. */
const CHECK = String.raw`(() => {
  const w = document.documentElement.clientWidth;
  const out = [];
  if (document.documentElement.scrollWidth > w) out.push("SIDEWAYS " + document.documentElement.scrollWidth + ">" + w);
  const scrolls = (el) => !!el && el !== document.body && (/(auto|scroll|hidden|clip)/.test(getComputedStyle(el).overflowX) || scrolls(el.parentElement));
  for (const el of document.querySelectorAll("main *, header *, footer *")) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || el.closest("[aria-hidden=true],svg,.sr-only")) continue;
    if (r.right > w + 1 && !scrolls(el.parentElement)) out.push("PAST-EDGE " + el.tagName + " " + (el.textContent || "").trim().slice(0, 50));
    const s = getComputedStyle(el);
    if (/^(A|BUTTON|H1|H2|H3|LABEL|SUMMARY)$/.test(el.tagName) && el.scrollWidth > el.clientWidth + 2 && s.overflowX !== "visible" && s.display !== "inline") out.push("CUT " + el.tagName + " " + (el.textContent || "").trim().slice(0, 60));
    if (/^(A|BUTTON)$/.test(el.tagName) && /rounded-full/.test(el.className) && r.height > 60 && w < 500) out.push("WRAPPED " + (el.textContent || "").trim().slice(0, 60) + " " + Math.round(r.height));
  }
  const main = document.querySelector("main");
  const text = main ? main.innerText : "";
  for (const m of text.matchAll(/.{0,30}(\b[BIP][123]\b|\([A-Z]{2,3}-\d+\)|undefined|NaN|practicing|real-like|\b1 (lessons|hours|months|modules|stages)\b).{0,30}/g)) out.push("WORD " + m[0]);
  return [...new Set(out)].slice(0, 12);
})()`;
const check = (page: Page) => page.evaluate(CHECK) as Promise<string[]>;

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const lines: string[] = [];
  for (const signed of [false, true])
    for (const [width, height] of SIZES) {
      const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", timezoneId: "Asia/Kolkata", locale: "en-IN" });
      await ctx.addInitScript(([a, s]) => {
        try {
          sessionStorage.setItem("xp-booted", "1");
          localStorage.setItem("xp-theme", "light");
          localStorage.setItem("xp-offer-seen", "1");
          if (location.pathname === "/result" || s) localStorage.setItem("xplaind.attempt.v1", a as string);
          else localStorage.removeItem("xplaind.attempt.v1");
        } catch {}
      }, [attempt, signed ? "1" : ""] as const);
      if (signed) await ctx.addCookies([{ name: "sb-localhost-auth-token", value: `base64-${b64url(JSON.stringify(session()))}`, url: BASE }]);
      const page = await ctx.newPage();
      page.on("pageerror", (e) => lines.push(`${width} ERROR ${page.url()} ${e.message.slice(0, 120)}`));
      for (const [name, url] of signed ? SIGNED : PUBLIC) {
        try {
          await page.goto(BASE + url, { waitUntil: "load", timeout: 60_000 });
          await page.waitForTimeout(1500);
          for (const l of await check(page)) lines.push(`${width} ${name}: ${l}`);
          const full = await page.evaluate(() => document.documentElement.scrollHeight);
          if (width === 360 || width === 1280) await page.screenshot({ path: `${OUT}/${name}-${width}.jpg`, type: "jpeg", quality: 55, fullPage: true, clip: { x: 0, y: 0, width, height: Math.min(full, width === 1280 ? 1800 : 2800) } });
          // The level check's first question, and the same page's lower part for the roadmap wall.
          if (/start$/.test(name)) {
            await page.getByRole("button", { name: "Start the 2-minute check" }).click();
            await page.waitForTimeout(400);
            for (const l of await check(page)) lines.push(`${width} ${name}-question: ${l}`);
            if (width === 360 || width === 1280) await page.screenshot({ path: `${OUT}/${name}-question-${width}.jpg`, type: "jpeg", quality: 70 });
            await page.evaluate(() => localStorage.removeItem("xplaind.test.v1"));
          }
        } catch (e) {
          lines.push(`${width} FAILED ${name} ${String(e).slice(0, 160)}`);
        }
      }
      await ctx.close();
    }
  await browser.close();
  fs.writeFileSync(`${OUT}/report.txt`, lines.join("\n"));
  console.log(lines.join("\n"));
}
void main();
