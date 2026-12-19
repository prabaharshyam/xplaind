import { expect, test } from "./signed-in";

// SP-3 to SP-7: the learner's own sprint. The stand-in database has no sprint tables, so the sprint
// routes are answered here; what is tested is the page: lessons, check-in, ship form and the proof switch.
const entry = {
  sprint_start: "2026-12-21",
  project_id: "rag-app-with-test-set",
  field: "testing",
  joined_at: "2026-12-15T10:00:00Z",
  shipped_at: null as string | null,
  demo_url: null as string | null,
  repo_url: null as string | null,
  writeup: null as string | null,
  numbers: null as unknown,
  public: false,
  proof_id: "abc123def456",
};

test("a learner sees their project's lessons, ships it and turns on the proof page (SP-3, SP-5, SP-7)", async ({ page }) => {
  const posts: { url: string; body: unknown }[] = [];
  await page.route("**/api/sprint", (route) => route.fulfill({ json: { today: "2027-01-04", sprint: { entry, checkins: [] }, done: [] } }));
  await page.route("**/api/sprint/*", async (route) => {
    const body = route.request().postDataJSON();
    posts.push({ url: route.request().url(), body });
    if (route.request().url().endsWith("/ship")) Object.assign(entry, { shipped_at: "2027-02-01T10:00:00Z", writeup: body.writeup, demo_url: body.demoUrl, numbers: body.numbers });
    if (route.request().url().endsWith("/public")) entry.public = body.public;
    await route.fulfill({ json: { ok: true } });
  });
  await page.goto("/sprint/me");
  await expect(page.getByRole("heading", { level: 1, name: "A RAG app over 20 documents with a test set" })).toBeVisible();
  await expect(page.getByRole("heading", { name: /The lessons this project needs \(0 of \d+ done\)/ })).toBeVisible();

  await page.getByLabel("Demo link").fill("https://demo.example.com");
  await page.getByLabel("The problem and how you built it").fill("Support agents answer the same refund questions every day. I built an assistant over 20 policy pages and tested it on 20 questions.");
  await page.getByLabel("Number 1: what you measured").fill("Correct on 20 test questions");
  await page.getByLabel("Number 1: result").fill("17 of 20");
  await page.getByLabel("Number 2: what you measured").fill("Cost per answer");
  await page.getByLabel("Number 2: result").fill("$0.003");
  await page.getByRole("button", { name: "Ship it" }).click();
  await expect(page.getByRole("link", { name: "Talk it through in a mock interview" })).toBeVisible();
  expect(posts.find((p) => p.url.endsWith("/ship"))?.body).toMatchObject({ demoUrl: "https://demo.example.com", numbers: [{ label: "Correct on 20 test questions", value: "17 of 20" }, { label: "Cost per answer", value: "$0.003" }] });

  await page.getByRole("button", { name: "Turn on my proof page" }).click();
  await expect(page.getByRole("link", { name: "open and share it" })).toHaveAttribute("href", "/proof/abc123def456");
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
});
