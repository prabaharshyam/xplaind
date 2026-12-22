import { defineConfig, devices } from "@playwright/test";

// PAY-23: browser tests with Pro passes on sale, as on the live site: payments in test mode with made-up keys, and the
// same local stand-in for Supabase as the signed-in tests (e2e-app/mock-supabase.mjs). No real account, payment or
// Supabase project is involved. Run: npm run build:pro && npm run test:e2e:pro (SHOTS=1 also saves pictures).
const executablePath = process.env.PW_CHROMIUM_PATH || undefined;

export default defineConfig({
  testDir: "./e2e-pro",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["list"]] : "list",
  use: { baseURL: "http://localhost:3300", trace: "on-first-retry" },
  projects: [
    { name: "pro-360", use: { ...devices["Pixel 5"], viewport: { width: 360, height: 740 }, launchOptions: { executablePath } } },
    { name: "pro-1280", use: { viewport: { width: 1280, height: 800 }, launchOptions: { executablePath } } },
  ],
  webServer: [
    { command: "npm run mock:supabase", url: "http://localhost:54321/health", reuseExistingServer: !process.env.CI, timeout: 30_000 },
    { command: "npm run start:pro", url: "http://localhost:3300", reuseExistingServer: !process.env.CI, timeout: 120_000 },
  ],
});
