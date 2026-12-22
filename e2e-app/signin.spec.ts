import { expect, test } from "@playwright/test";

// AQ-11: the sign-up page, signed out, on the accounts-on build. Sign-in itself is unchanged; these check the layout,
// the equal provider buttons and that Google still posts to /auth/oauth.
test.describe("the sign-up page (AQ-11)", () => {
  test("at desktop width the provider buttons match and the product panel shows", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/signin");
    await expect(page.getByRole("heading", { level: 1, name: "Create your free account" })).toBeVisible();
    const google = page.getByRole("button", { name: "Continue with Google" });
    const github = page.getByRole("button", { name: "Continue with GitHub" });
    const [g, h] = [await google.boundingBox(), await github.boundingBox()];
    expect(g && h).toBeTruthy();
    expect(Math.round(g!.height)).toBe(48);
    expect(Math.round(h!.height)).toBe(48);
    expect(Math.round(g!.width)).toBe(Math.round(h!.width));
    const panel = page.getByRole("complementary", { name: "Your free account opens" });
    await expect(panel).toBeVisible();
    await expect(panel).toContainText("Every roadmap, and the basics lessons in full");
  });

  test("on a phone the form comes first and the list sits under it, with no panel", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/signin");
    await expect(page.getByRole("complementary", { name: "Your free account opens" })).toBeHidden();
    const list = page.getByRole("region", { name: "What you get" });
    await expect(list).toBeVisible();
    const form = await page.getByRole("button", { name: "Continue with GitHub" }).boundingBox();
    const under = await list.boundingBox();
    expect(under!.y).toBeGreaterThan(form!.y);
  });

  test("the line under the heading follows the reason", async ({ page }) => {
    await page.goto("/signin?reason=interview");
    await expect(page.getByText("Start your free practice interview with Zarina.")).toBeVisible();
    await page.getByRole("main").getByRole("link", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Welcome back" })).toBeVisible();
    await expect(page).toHaveURL(/mode=signin/);
  });

  test("Continue with Google posts to /auth/oauth with provider google", async ({ page }) => {
    let body = "";
    await page.route("**/auth/oauth", async (route) => {
      body = route.request().postData() ?? "";
      await route.fulfill({ status: 200, contentType: "text/html", body: "<p>stopped before Google</p>" });
    });
    await page.goto("/signin");
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect.poll(() => body).toContain("provider=google");
  });
});
