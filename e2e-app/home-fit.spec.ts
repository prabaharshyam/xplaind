import { expect, test } from "./signed-in";

// UX-30 (owner, 17 Dec, phone screenshot): a long next-lesson title stretched the Home grid past the screen.
test("the signed-in Home fits a phone with a long next-lesson title (UX-30)", async ({ page }) => {
  await page.addInitScript(() => {
    const t = new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
    localStorage.setItem("xplaind.progress.v1", JSON.stringify({ version: 1, freeOnly: false, path: "genai-engineer", stops: { "gpus-and-quantization": { status: "in_progress", updatedOn: t } }, last: { stopId: "gpus-and-quantization", at: new Date().toISOString() } }));
  });
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: /Continue where you left off|Up next|Start here/ })).toBeVisible();
  const wide = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    return [...document.querySelectorAll("main *")].filter((el) => el.getBoundingClientRect().right > vw + 1).map((el) => el.tagName).slice(0, 5);
  });
  expect(wide).toEqual([]);
});
