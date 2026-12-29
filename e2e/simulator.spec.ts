import AxeBuilder from "@axe-core/playwright";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { loadContent } from "../src/lib/content/load";

const { bundle } = loadContent(path.resolve(__dirname, "../content"));
const questionByText = new Map(bundle.interview.map((q) => [q.data.question, q.data]));

// With reduced motion, so the mock interview page's entrance animations (VI-12) are not caught half-faded.
const wcag = async (page: import("@playwright/test").Page) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  return new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
};

test.use({ viewport: { width: 360, height: 740 } });

test("a typed mock interview ends with a report on key points", async ({ page }) => {
  // The simulator seeds its question pick from Math.random. Fix it so the same three questions come up
  // every run: with random questions the canned answer sometimes matched no key point, so no
  // "You said" quote appeared and the test failed at random.
  await page.addInitScript(() => {
    Math.random = () => 0.42;
  });
  await page.goto("/interview/simulator?path=genai-engineer");
  await expect(page.getByRole("heading", { level: 1, name: "An AI mock interview that gets you ready for the real one" })).toBeVisible();
  await expect(page.getByRole("combobox").first()).toHaveValue("genai-engineer"); // the Role list
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("radio", { name: "3" }).check({ force: true });
  // Headless Chromium has no speech service, so start in typing mode.
  await page.getByRole("button", { name: /Type my answers instead|Start, typing my answers/ }).click();

  for (let i = 1; i <= 3; i++) {
    await expect(page.getByText(`Question ${i} of 3`)).toBeVisible();
    if (i === 1) expect((await wcag(page)).violations).toEqual([]);
    const answer = page.getByLabel(/Your answer/);
    if (i === 3) {
      await page.getByRole("button", { name: "Skip this question" }).click();
    } else {
      // Answer with words from the question's own key points, so the report always quotes a covered point
      // whichever questions the pool holds as content grows.
      const asked = (await page.getByRole("heading", { level: 2 }).first().textContent())?.trim() ?? "";
      const rubric = questionByText.get(asked)?.rubric ?? [];
      const words = rubric.slice(0, 2).map((p) => p.keywords[0]).join(" and ");
      await answer.fill(`I would start with ${words}, then explain the trade-offs and how I would test it.`);
      await answer.press("Enter");
    }
  }

  await expect(page.getByRole("heading", { name: "Your interview report" })).toBeFocused();
  await expect(page.getByText("Answered", { exact: true }).locator("..")).toContainText("2 of 3");
  await expect(page.getByRole("heading", { name: "Fix these first" })).toBeVisible();
  // the analysis: overall and per-concept understanding, evidence from the answer, closeness and structure
  await expect(page.getByRole("meter", { name: "Overall understanding" })).not.toHaveAttribute("aria-valuenow", "0");
  await expect(page.getByRole("heading", { name: "Concept by concept" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you covered" }).first()).toBeVisible();
  await expect(page.getByText(/^You said: “/).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /^Compared with the model answer: \d+% of its key terms$/ }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "How you built the answer" }).first()).toBeVisible();
  await expect(page.getByText("Not answered").first()).toBeVisible(); // the skipped question
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("a single question can be practiced from its page", async ({ page }) => {
  await page.goto("/interview/what-is-rag");
  await expect(page.getByRole("heading", { name: "What a strong answer covers" })).toBeVisible();
  await page.getByRole("link", { name: "Answer it out loud in the mock interview" }).click();
  await expect(page.locator("p", { hasText: "One question:" })).toContainText("What is RAG");
});

test("each role has its own interview page", async ({ page }) => {
  await page.goto("/interview/for/forward-deployed-engineer");
  await expect(page.getByRole("heading", { level: 1, name: "Forward Deployed Engineer (FDE) interview questions" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Start a Forward Deployed Engineer \(FDE\) mock interview/ })).toHaveAttribute(
    "href",
    "/interview/simulator?path=forward-deployed-engineer",
  );
  // The questions, and (CR-2) the breadcrumb the page shows.
  const types = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => JSON.parse(e.textContent!)["@type"]));
  expect(types.sort()).toEqual(["BreadcrumbList", "FAQPage"]);
  expect((await wcag(page)).violations).toEqual([]);
});

test("Space turns a (fake) microphone on and off and the words land in the answer", async ({ page }) => {
  // A stand-in for the browser's speech service: says one sentence each time it starts.
  await page.addInitScript(() => {
    class FakeRecognition {
      lang = "";
      continuous = false;
      interimResults = false;
      onresult: ((e: unknown) => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      onend: (() => void) | null = null;
      private live = false;
      start() {
        this.live = true;
        setTimeout(() => {
          if (!this.live) return;
          const result = Object.assign([{ transcript: "We retrieve relevant chunks and cite the source" }], { isFinal: true });
          this.onresult?.({ resultIndex: 0, results: [result] });
        }, 100);
      }
      stop() {
        this.live = false;
        setTimeout(() => this.onend?.(), 10);
      }
      abort() {
        this.stop();
      }
    }
    for (const name of ["SpeechRecognition", "webkitSpeechRecognition"]) {
      Object.defineProperty(window, name, { value: FakeRecognition, configurable: true, writable: true });
    }
  });
  await page.goto("/interview/simulator?question=what-is-rag");
  await page.getByRole("button", { name: "Allow the microphone and start" }).click();
  const mic = page.getByRole("button", { name: /Start speaking/ });
  await expect(mic).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: /Stop the microphone/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel(/Your answer/)).toHaveValue(/retrieve relevant chunks/);
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: /Speak more/ })).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Your interview report" })).toBeVisible();
  await expect(page.getByRole("listitem").filter({ hasText: "Retrieves relevant text from your documents" }).filter({ hasText: "You said:" })).toBeVisible();
});

// VS-1: iPhone browsers all use Safari's speech engine, which runs one recognition at a time and gives
// a second recogniser no audio. This stand-in does the same: only the first one ever created hears.
const iphoneLikeSpeech = (deaf = false) => {
  class PhoneRecognition {
    static made = 0;
    lang = "";
    continuous = false;
    interimResults = false;
    onresult: ((e: unknown) => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    onend: (() => void) | null = null;
    onaudiostart: (() => void) | null = null;
    private live = false;
    private hears: boolean;
    constructor() {
      PhoneRecognition.made++;
      this.hears = !deaf && PhoneRecognition.made === 1;
    }
    start() {
      this.live = true;
      if (!this.hears) return; // starts without error, but never hears anything
      setTimeout(() => {
        if (!this.live) return;
        this.onaudiostart?.();
        const result = Object.assign([{ transcript: "We retrieve relevant chunks and cite the source" }], { isFinal: true });
        this.onresult?.({ resultIndex: 0, results: [result] });
      }, 100);
    }
    stop() {
      this.live = false;
      setTimeout(() => this.onend?.(), 10);
    }
    abort() {
      this.stop();
    }
  }
  for (const name of ["SpeechRecognition", "webkitSpeechRecognition"]) {
    Object.defineProperty(window, name, { value: PhoneRecognition, configurable: true, writable: true });
  }
};

test("on a phone-like speech engine, every question of a voice interview still hears the answer (VS-1)", async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0.42;
  });
  await page.addInitScript(iphoneLikeSpeech, false);
  await page.goto("/interview/simulator?path=genai-engineer");
  await page.getByRole("radio", { name: "3" }).check({ force: true });
  await page.getByRole("button", { name: "Allow the microphone and start" }).click();
  for (let i = 1; i <= 3; i++) {
    await expect(page.getByText(`Question ${i} of 3`)).toBeVisible();
    await page.getByRole("button", { name: /Start speaking/ }).click();
    await expect(page.getByLabel(/Your answer/)).toHaveValue(/retrieve relevant chunks/);
    await page.getByRole("button", { name: /Stop the microphone/ }).click();
    await page.getByLabel(/Your answer/).press("Enter");
  }
  await expect(page.getByRole("heading", { name: "Your interview report" })).toBeVisible();
  await expect(page.getByText("Answered", { exact: true }).locator("..")).toContainText("3 of 3");
});

test("when the microphone hears nothing, the learner is told and the microphone turns off (VS-1)", async ({ page }) => {
  await page.addInitScript(iphoneLikeSpeech, true);
  await page.goto("/interview/simulator?question=what-is-rag");
  await page.getByRole("button", { name: "Allow the microphone and start" }).click();
  await page.getByRole("button", { name: /Start speaking/ }).click();
  await expect(page.getByRole("button", { name: /Stop the microphone/ })).toBeVisible();
  await expect(page.getByText(/isn't picking up any sound/)).toBeVisible({ timeout: 8000 });
  await expect(page.getByRole("button", { name: /Start speaking/ })).toHaveAttribute("aria-pressed", "false");
});

test("the daily drill picks one question, a typed answer counts for today, and the streak shows (DR-1)", async ({ page }) => {
  // Yesterday's drill on this device, so today's makes a 2-day streak.
  const today = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);
  const yesterday = new Date(Date.parse(`${today}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  await page.addInitScript((d) => localStorage.setItem("xplaind.drills.v1", JSON.stringify([{ day: d, questionId: "what-is-rag", score: 90 }])), yesterday);
  await page.goto("/interview/drill");
  await expect(page.getByRole("heading", { level: 1, name: "Today's interview question" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "1-day streak" })).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  // DR-2: the realistic interview leads; the free self-check is the second, clearly different option.
  await expect(page.getByRole("heading", { name: "An AI mock interview with Zarina" })).toBeVisible(); // HD-11
  await expect(page.getByRole("link", { name: "Start the AI mock interview" })).toHaveAttribute("href", /drill=1#setup$/);
  const go = page.getByRole("link", { name: "Do a quick self-check" });
  await expect(go).toHaveAttribute("href", /\/interview\/simulator\?question=[a-z0-9-]+&drill=1#warm-up$/);
  const id = new URL((await go.getAttribute("href"))!, "http://x").searchParams.get("question")!;
  await go.click();
  await page.getByRole("button", { name: /Type my answers instead|Start, typing my answers/ }).click();
  const rubric = bundle.interview.find((q) => q.data.id === id)!.data.rubric;
  await page.getByLabel(/Your answer/).fill(`I would start with ${rubric.slice(0, 2).map((p) => p.keywords[0]).join(" and ")}, then the trade-offs.`);
  await page.getByLabel(/Your answer/).press("Enter");
  await expect(page.getByText("Today's drill is done.")).toBeVisible({ timeout: 15_000 });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("xplaind.drills.v1")!));
  expect(saved.map((d: { day: string; questionId: string }) => [d.day, d.questionId])).toContainEqual([today, id]);
  await page.getByRole("link", { name: "See your streak" }).click();
  await expect(page.getByRole("heading", { name: "2-day streak" })).toBeVisible();
  await expect(page.getByText(/Done today: \d+ \/ 100/)).toBeVisible();
});

test("the owner metrics page is not found for anyone not on the owner list (MX-1)", async ({ page }) => {
  await page.goto("/owner/metrics");
  await expect(page.getByRole("heading", { level: 1, name: "Metrics" })).toHaveCount(0);
});

test("the mock interview page is in the HTML, with its title and guide, and the guide leaves once an interview starts (CR-1)", async ({ page, request }) => {
  // Before CR-1 the server sent only "Loading the mock interview", so search engines saw an empty page.
  const html = (await (await request.get("/interview/simulator")).text()).replace(/<script[\s\S]*?<\/script>/g, "");
  expect(html).toMatch(/<h1[^>]*>An AI mock interview that gets you ready for the real one<\/h1>/);
  expect(html).toContain("What is an AI mock interview?");
  await page.goto("/interview/simulator");
  const guide = page.getByRole("region", { name: "Knowing the answer is not the same as saying it" });
  await expect(guide).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  await page.getByRole("button", { name: /Type my answers instead|Start, typing my answers/ }).click();
  await expect(page.getByText(/Question 1 of/)).toBeVisible();
  await expect(guide).toHaveCount(0);
});
