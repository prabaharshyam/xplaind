import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { jsPDF } from "jspdf";

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

test.use({ viewport: { width: 360, height: 740 } });

const prose = (topic: string) =>
  Array.from({ length: 14 }, (_, i) => `${topic} sentence ${i + 1} describes how ${topic.toLowerCase()} matters to a student preparing for the exam.`).join(" ");

/** A small PDF with real text and a bookmark per chapter, as a learner's book would have. */
function bookPdf(): Buffer {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  doc.setProperties({ title: "Biology for Class 11" });
  const chapters = ["Cell structure", "Photosynthesis", "Respiration"];
  chapters.forEach((title, i) => {
    if (i > 0) doc.addPage();
    doc.setFontSize(18).text(title, 48, 60);
    doc.setFontSize(11).text(doc.splitTextToSize(prose(title), 480) as string[], 48, 90);
    doc.outline.add(null, title, { pageNumber: i + 1 });
  });
  return Buffer.from(doc.output("arraybuffer"));
}

const saved = {
  version: 1,
  tests: [
    {
      id: "t1",
      createdOn: "2026-10-26",
      book: "Biology for Class 11",
      difficulty: "medium",
      minutes: 10,
      questions: [
        { id: "q1", question: "Where does photosynthesis happen?", options: ["Chloroplast", "Nucleus", "Ribosome", "Vacuole"], answer: 0, explanation: "The chapter places it in the chloroplast.", quote: "Photosynthesis takes place in the chloroplasts of green plant cells", page: 12, section: "Photosynthesis" },
        { id: "q2", question: "What does respiration release?", options: ["Oxygen only", "Energy from glucose", "Chlorophyll", "Starch"], answer: 1, explanation: "Respiration releases energy stored in glucose.", quote: "Respiration releases the energy stored in glucose", page: 20, section: "Respiration" },
        { id: "q3", question: "Which organelle releases that energy?", options: ["Golgi body", "Lysosome", "Mitochondrion", "Cell wall"], answer: 2, explanation: "The mitochondrion is where respiration happens.", quote: "The mitochondrion is the site of aerobic respiration", page: 21, section: "Respiration" },
      ],
    },
  ],
};

test("a PDF opens in a browser without the newest JavaScript, as on an iPhone (MB-11)", async ({ page }) => {
  // iPhone Safari cannot loop over a stream with `for await` and lacks Map.getOrInsertComputed and
  // Uint8Array.fromBase64, which PDF.js's modern build uses. Remove them to stand in for Safari.
  await page.addInitScript(() => {
    const strip = (o: object, k: PropertyKey) => {
      try {
        Object.defineProperty(o, k, { value: undefined, configurable: true, writable: true });
      } catch {}
    };
    strip(ReadableStream.prototype, Symbol.asyncIterator);
    strip(ReadableStream.prototype, "values");
    strip(Map.prototype, "getOrInsertComputed");
    strip(Map.prototype, "getOrInsert");
    strip(Uint8Array, "fromBase64");
    strip(Uint8Array.prototype, "toHex");
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  await expect(page.getByRole("heading", { level: 2, name: "Biology for Class 11" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/3 pages · 3 sections/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("a PDF is read in the browser and its chapters can be chosen before any AI call (MB-1)", async ({ page }) => {
  await page.goto("/ai/book");
  await expect(page.getByRole("heading", { level: 1, name: "Turn your notes into tests and flashcards" })).toBeVisible();
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  await expect(page.getByRole("heading", { level: 2, name: "Biology for Class 11" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/3 pages · 3 sections/)).toBeVisible();
  await page.getByRole("tab", { name: "Tests" }).click(); // MB-14: Notes is the first tab
  for (const c of ["Cell structure", "Photosynthesis", "Respiration"]) await expect(page.getByRole("checkbox", { name: c })).toBeChecked();
  await page.getByRole("checkbox", { name: "Respiration" }).uncheck();
  await expect(page.getByText("2 chosen")).toBeVisible();
  await page.getByRole("radio", { name: "Hard: apply and compare" }).check();
  await page.getByLabel("Number of questions").selectOption("5");
  await page.getByLabel("Time allowed").selectOption("10");
  await expect(page.getByRole("tabpanel", { name: "Tests" }).getByText("AI features are paused right now")).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("a file with no text is refused with a clear reason", async ({ page }) => {
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("too short") });
  await expect(page.getByRole("alert").filter({ hasText: "could not find enough text" })).toBeVisible();
});

test("a saved test is timed, scored and explained from the book, and the report downloads as a PDF (MB-3, MB-4)", async ({ page }) => {
  await page.addInitScript((s) => localStorage.setItem("xplaind.book.v1", JSON.stringify(s)), saved);
  await page.goto("/ai/book");
  await page.getByRole("button", { name: /Take the test: Biology for Class 11/ }).click();
  await expect(page.getByRole("timer", { name: "Time left" })).toHaveText(/^(10:00|9:5\d)$/);
  await page.getByRole("radio", { name: "Chloroplast" }).check();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("radio", { name: "Oxygen only" }).check();
  await page.getByRole("button", { name: "Next question" }).click();
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Finish the test" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "1 question is not answered yet" })).toBeVisible();
  await page.getByRole("button", { name: "Yes, finish" }).click();

  await expect(page.getByRole("heading", { name: "1 of 3 right (33%)" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Where you are strong" })).toContainText("No section scored 80% or more");
  await expect(page.getByRole("region", { name: "Focus on these next" })).toContainText("Respiration: 0 of 2 right. Reread pp. 20–21.");
  await expect(page.getByText("From your book: Photosynthesis, page 12")).toBeVisible();
  await expect(page.getByText("“Respiration releases the energy stored in glucose”")).toBeVisible();
  await expect(page.getByText("Your answer: Oxygen only")).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the report (PDF)" }).click();
  expect((await download).suggestedFilename()).toBe("xplaind-Biology-for-Class-11-report.pdf");

  await page.getByRole("button", { name: "New test" }).click();
  await expect(page.getByRole("button", { name: /See the report: Biology for Class 11/ })).toBeVisible();
});

test("the book API refuses when AI is off and checks what it is sent", async ({ request }) => {
  const ok = { book: "Bio", difficulty: "easy", count: 5, excerpts: [{ id: "c1", page: 1, section: "One", text: "Some text." }] };
  expect((await request.post("/api/ai/book", { data: ok })).status()).toBe(503);
  expect((await request.post("/api/ai/book", { data: { ...ok, count: 500 } })).status()).toBe(400);
});

test("flashcards made from a file flip, remember 'Again' and download as CSV (MB-5)", async ({ page }) => {
  await page.addInitScript(() => {
    const deck = {
      id: "d1",
      createdOn: "2026-11-06",
      book: "Biology for Class 11",
      marks: {},
      cards: [
        { id: "c1", front: "Where does photosynthesis happen?", back: "In the chloroplast.", quote: "Photosynthesis takes place in the chloroplast", page: 12, section: "Photosynthesis" },
        { id: "c2", front: "What does respiration release?", back: "Energy stored in glucose.", quote: "Respiration releases the energy stored in glucose", page: 20, section: "Respiration" },
      ],
    };
    localStorage.setItem("xplaind.bookcards.v1", JSON.stringify({ version: 1, decks: [deck] }));
  });
  await page.goto("/ai/book");
  await page.getByRole("button", { name: /^Study the flashcards: Biology for Class 11/ }).click();
  await expect(page.getByText("Where does photosynthesis happen?")).toBeVisible();
  await page.getByRole("button", { name: "Flip the card" }).click();
  await expect(page.getByText("In the chloroplast.")).toBeVisible();
  await expect(page.getByText("From your file: Photosynthesis, page 12")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Again" }).click();
  await page.getByRole("button", { name: "Flip the card" }).click();
  await page.getByRole("button", { name: "I knew it" }).click();
  await expect(page.getByText("You knew 1 of 2")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download the cards (CSV)" }).click();
  expect((await download).suggestedFilename()).toMatch(/flashcards\.csv$/);
  expect(await overflow(page)).toBe(false);
  // "Again" is saved, so that card comes first next time.
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("xplaind.bookcards.v1")!).decks[0]);
  expect(saved.marks).toEqual({ c1: "again", c2: "knew" });
  // MB-10: "Again" comes back tomorrow (box 0); a known card waits longer (box 1).
  expect(saved.schedule.c1.box).toBe(0);
  expect(saved.schedule.c2.box).toBe(1);
  expect(saved.schedule.c2.due > saved.schedule.c1.due).toBe(true);
});

test("after reading a file, the learner can choose flashcards instead of a test (MB-5)", async ({ page }) => {
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  await expect(page.getByRole("heading", { level: 2, name: "Biology for Class 11" })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("tab", { name: "Flashcards" }).click(); // MB-14: a tab in the study set
  await expect(page.getByLabel("Number of cards")).toBeVisible();
  await expect(page.getByLabel("Time allowed")).toBeHidden();
  expect((await wcag(page)).violations).toEqual([]);
});

test("Zarina's band on the home page is the path to the paid step; Study from my notes has its own section and stays in the menu (MB-6, PS-1, HD-6, CR-1)", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#interview").getByRole("link", { name: "Try 2 questions" })).toHaveAttribute("href", "/interview/simulator");
  const notes = page.getByRole("region", { name: "Stop rereading your notes. Test yourself." });
  await expect(notes.getByRole("link", { name: "Study from my notes" })).toHaveAttribute("href", "/ai/book");
  await expect(page.locator('header a[href="/ai/book"], nav a[href="/ai/book"]').first()).toBeAttached();
});

test("ask your notes is one of the three choices, and its API checks input and needs AI (MB-8)", async ({ page, request }) => {
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  await expect(page.getByRole("heading", { level: 2, name: "Biology for Class 11" })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("tab", { name: "Ask your notes" }).click(); // MB-14
  await expect(page.getByRole("heading", { name: "Ask your notes" })).toBeVisible();
  await expect(page.getByLabel("Number of questions")).toBeHidden();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);

  const ok = { book: "Bio", question: "Where does photosynthesis happen?", excerpts: [{ id: "c1", page: 1, section: "One", text: "Photosynthesis happens in the chloroplast." }] };
  expect((await request.post("/api/ai/book-ask", { data: ok })).status()).toBe(503);
  expect((await request.post("/api/ai/book-ask", { data: { ...ok, question: "x".repeat(600) } })).status()).toBe(400);
  // Nothing in the file matched: a plain "not in your notes", with no AI call.
  const none = await request.post("/api/ai/book-ask", { data: { ...ok, excerpts: [] } });
  expect(none.status()).toBe(200);
  expect(await none.json()).toMatchObject({ found: false, citations: [] });
});

test("a report offers a retest of the weak sections and turns misses into review cards that come due (MB-9, MB-10)", async ({ page }) => {
  const done = { ...saved, tests: [{ ...saved.tests[0], result: { answers: [0, 0, null], seconds: 120, finishedOn: "2026-10-26" } }] };
  await page.addInitScript((s) => localStorage.setItem("xplaind.book.v1", JSON.stringify(s)), done);
  await page.goto("/ai/book");
  await page.getByRole("button", { name: /See the report: Biology for Class 11/ }).click();
  const retest = page.getByRole("region", { name: "Test me on what I missed" });
  await expect(retest).toContainText("5 new questions on the section you found hardest: Respiration");
  // The file is not kept, so the retest asks for it again.
  await expect(retest.getByText("Open the file again")).toBeVisible();

  await page.getByRole("button", { name: "Add to my review cards" }).click();
  await page.getByRole("button", { name: "Review them now" }).click();
  await expect(page.getByRole("heading", { name: "Missed questions: Biology for Class 11" })).toBeVisible();
  await expect(page.getByText("What does respiration release?")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Flip the card" }).click();
  await expect(page.getByText("Energy from glucose. Respiration releases energy stored in glucose.")).toBeVisible();
  await page.getByRole("button", { name: "I knew it" }).click();
  await page.getByRole("button", { name: "Flip the card" }).click();
  await page.getByRole("button", { name: "Again" }).click();
  await page.getByRole("button", { name: "Done for today" }).click();

  // Both cards are scheduled for later, so nothing is due today.
  await expect(page.getByRole("heading", { name: "No cards due today" })).toBeVisible();
  await expect(page.getByText(/2 cards · .* · next review \d{4}-\d{2}-\d{2}/)).toBeVisible();
  expect(await overflow(page)).toBe(false);
});

test("cards that are due today are counted and reviewed first (MB-10)", async ({ page }) => {
  await page.addInitScript(() => {
    const card = (id: string, front: string) => ({ id, front, back: "b", quote: "q", page: 1, section: "S" });
    const deck = {
      id: "d1",
      createdOn: "2026-11-01",
      book: "Economics notes",
      marks: {},
      schedule: { c1: { box: 1, due: "2026-11-02" }, c2: { box: 3, due: "2099-01-01" } },
      cards: [card("c1", "Overdue card"), card("c2", "Later card"), card("c3", "New card")],
    };
    localStorage.setItem("xplaind.bookcards.v1", JSON.stringify({ version: 1, decks: [deck] }));
  });
  await page.goto("/ai/book");
  await expect(page.getByRole("heading", { name: "2 cards due today" })).toBeVisible();
  await page.getByRole("button", { name: "Review now" }).click();
  await expect(page.getByText("Card 1 of 2")).toBeVisible();
  await expect(page.getByText("Overdue card")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
});

/** A scanned book: every page is a drawing, with no text to select. */
function scannedPdf(): Buffer {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  for (let i = 0; i < 3; i++) {
    if (i > 0) doc.addPage();
    doc.setFillColor(40, 40, 40).rect(60, 80 + i * 10, 300, 120, "F");
  }
  return Buffer.from(doc.output("arraybuffer"));
}

test("picture pages ask before anything is sent, and Pro reads them into the book (MB-12)", async ({ page }) => {
  const sent: number[][] = [];
  await page.route("**/api/ai/book-pictures", async (route) => {
    const { images } = route.request().postDataJSON() as { images: { id: number; data: string }[] };
    sent.push(images.map((i) => i.id));
    expect(images.every((i) => i.data.startsWith("/9j/"))).toBe(true); // JPEG only
    await route.fulfill({ json: { pages: images.map((i) => ({ id: i.id, text: `# Chapter ${i.id}\n${prose(`Topic ${i.id}`)}` })) } });
  });
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "scanned.pdf", mimeType: "application/pdf", buffer: scannedPdf() });
  await expect(page.getByRole("heading", { level: 2, name: /3 pages in “scanned” are pictures/ })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/will be sent to our AI to read/)).toBeVisible();
  expect(sent).toEqual([]); // nothing left the device before the learner agreed
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Read the pictures (Pro)" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "scanned" })).toBeVisible({ timeout: 20_000 });
  expect(sent).toEqual([[1, 2, 3]]);
});

test("a free account is told picture reading is Pro, and can carry on without it (MB-12)", async ({ page }) => {
  await page.route("**/api/ai/book-pictures", (route) =>
    route.fulfill({ status: 403, json: { error: "Reading pictures in your notes is part of Pro.", upgrade: "/pricing" } }),
  );
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "scanned.pdf", mimeType: "application/pdf", buffer: scannedPdf() });
  await page.getByRole("button", { name: "Read the pictures (Pro)" }).click({ timeout: 20_000 });
  const alert = page.getByRole("alert").filter({ hasText: "part of Pro" });
  await expect(alert).toBeVisible();
  await expect(alert.getByRole("link", { name: "See Pro" })).toHaveAttribute("href", "/pricing");
  await page.getByRole("button", { name: "Skip, use the text only" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "could not find enough text" })).toBeVisible();
});

test("a file opened once stays as a study set: back later it opens without the file, and Remove takes it off the device (MB-13, MB-14)", async ({ page }) => {
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  await expect(page.getByRole("heading", { level: 2, name: "Biology for Class 11" })).toBeVisible({ timeout: 20_000 });
  const tabs = page.getByRole("tablist", { name: "Study Biology for Class 11" });
  await expect(tabs.getByRole("tab")).toHaveText(["Notes", "Tests", "Flashcards", "Ask your notes"]);
  // Back to the start, then into the set again: the chapters are there with no file chosen.
  await page.getByRole("button", { name: "← All study sets" }).click();
  await page.reload();
  await page.getByRole("button", { name: /Biology for Class 11/ }).click();
  await expect(page.getByRole("checkbox", { name: "Photosynthesis" })).toBeChecked({ timeout: 10_000 });
  await expect(page.getByText("Open the file again")).toHaveCount(0);
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  // Remove asks first, then the set is gone from this device.
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByRole("heading", { name: "Your study sets" })).toHaveCount(0);
});

test("notes from a file: summary or detailed, every point with its page, kept on the device (MB-15)", async ({ page, request }) => {
  const notes = {
    version: 1,
    notes: [
      {
        id: "n1",
        book: "Biology for Class 11",
        createdOn: "2026-11-27",
        depth: "summary",
        sections: [
          { heading: "Photosynthesis", points: [{ term: "Chloroplast", text: "Where green plants make food from light.", quote: "Photosynthesis takes place in the chloroplasts of green plant cells", page: 2, section: "Photosynthesis" }] },
        ],
      },
    ],
  };
  await page.addInitScript((n) => localStorage.setItem("xplaind.book-notes.v1", JSON.stringify(n)), notes);
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  const panel = page.getByRole("tabpanel", { name: "Notes" });
  await expect(panel.getByRole("heading", { name: "Summary notes" })).toBeVisible({ timeout: 20_000 });
  await expect(panel.getByText("Where green plants make food from light.")).toBeVisible();
  await panel.getByText("page 2").click();
  await expect(panel.getByText(/Photosynthesis takes place in the chloroplasts/)).toBeVisible();
  await expect(panel.getByRole("radio", { name: /Detailed/ })).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);

  const ok = { book: "Bio", depth: "summary", excerpts: [{ id: "c1", page: 1, section: "One", text: "Photosynthesis happens in the chloroplast." }] };
  expect((await request.post("/api/ai/book-notes", { data: ok })).status()).toBe(503);
  expect((await request.post("/api/ai/book-notes", { data: { ...ok, depth: "everything" } })).status()).toBe(400);
});

test("the study set workspace: stats, a next step, folders, and select text to highlight or ask (APP-4)", async ({ page }) => {
  const notes = {
    version: 1,
    notes: [
      {
        id: "n1",
        book: "Biology for Class 11",
        createdOn: "2026-11-27",
        depth: "summary",
        sections: [{ heading: "Photosynthesis", points: [{ term: "Chloroplast", text: "Where green plants make food from light.", quote: "Photosynthesis takes place in the chloroplasts of green plant cells", page: 2, section: "Photosynthesis" }] }],
      },
    ],
  };
  await page.addInitScript((n) => localStorage.setItem("xplaind.book-notes.v1", JSON.stringify(n)), notes);
  await page.goto("/ai/book");
  await page.locator('input[type="file"]').setInputFiles({ name: "biology.pdf", mimeType: "application/pdf", buffer: bookPdf() });
  const panel = page.getByRole("tabpanel", { name: "Notes" });
  await expect(panel.getByRole("heading", { name: "Summary notes" })).toBeVisible({ timeout: 20_000 });
  // The stats strip and one next step: notes exist and no test yet, so make a test (it opens the Tests tab).
  await expect(page.getByText("Test average")).toBeVisible();
  const next = page.getByRole("region", { name: "Do this next" });
  await next.getByRole("button", { name: "Make a test" }).click();
  await expect(page.getByRole("tab", { name: "Tests" })).toHaveAttribute("aria-selected", "true");
  // The make form is three numbered steps.
  await expect(page.getByRole("tabpanel", { name: "Tests" }).getByRole("group", { name: "Which chapters?" })).toBeVisible();
  // Select text in a point: a bar offers Ask and highlights; a highlight stays on the device.
  await page.getByRole("tab", { name: "Notes", exact: true }).click();
  const point = panel.locator("[data-point='0-0']");
  await point.scrollIntoViewIfNeeded();
  await point.evaluate((li) => {
    const range = document.createRange();
    range.selectNodeContents(li.childNodes[1] ?? li);
    const sel = window.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);
  });
  const bar = page.getByRole("toolbar", { name: "Selected text" });
  await expect(bar.getByRole("button", { name: "Ask" })).toBeVisible();
  await bar.getByRole("button", { name: "Highlight in amber" }).click();
  await expect(point.getByText("Highlighted:")).toBeAttached();
  expect(await page.evaluate(() => localStorage.getItem("xplaind.highlights.v1"))).toContain('"0-0":"amber"');
  expect((await wcag(page)).violations).toEqual([]);
  // The study set shows as a folder on the tool's home.
  await page.getByRole("button", { name: "← All study sets" }).click();
  await expect(page.getByRole("button", { name: /Biology for Class 11/ }).locator(".xp-folder")).toBeVisible();
});

test("cards come as question and answer, fill in the blank or multiple choice (MB-16)", async ({ page }) => {
  const decks = {
    version: 1,
    decks: [
      {
        id: "d1",
        createdOn: "2026-11-27",
        book: "Biology for Class 11",
        cards: [
          { id: "c1", kind: "cloze", front: "Photosynthesis takes place in the _____ of green plant cells.", back: "chloroplasts. That is where light becomes food.", quote: "Photosynthesis takes place in the chloroplasts of green plant cells", page: 2, section: "Photosynthesis" },
          { id: "c2", kind: "mcq", front: "What does respiration release?", options: ["Oxygen only", "Energy from glucose", "Chlorophyll", "Starch"], answer: 1, back: "Respiration releases the energy stored in glucose.", quote: "Respiration releases the energy stored in glucose", page: 3, section: "Respiration" },
        ],
        marks: {},
        schedule: {},
        source: "ai",
      },
    ],
  };
  await page.addInitScript((d) => localStorage.setItem("xplaind.bookcards.v1", JSON.stringify(d)), decks);
  await page.goto("/ai/book");
  await page.getByRole("button", { name: /Study the flashcards: Biology for Class 11/ }).click();
  await expect(page.getByText("blank", { exact: true })).toHaveCount(1);
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Flip the card" }).click();
  await expect(page.getByText("chloroplasts. That is where light becomes food.")).toBeVisible();
  await page.getByRole("button", { name: "I knew it" }).click();
  // A multiple-choice card turns over when an option is picked, and marks the right one.
  await expect(page.getByRole("button", { name: "Flip the card" })).toHaveCount(0);
  await page.getByRole("button", { name: /Oxygen only/ }).click();
  await expect(page.getByText("Right answer")).toBeVisible();
  await expect(page.getByText("Respiration releases the energy stored in glucose.")).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("each answer can be marked sure or not sure, and the report says what that means (MB-17)", async ({ page }) => {
  await page.addInitScript((s) => localStorage.setItem("xplaind.book.v1", JSON.stringify(s)), saved);
  await page.goto("/ai/book");
  await page.getByRole("button", { name: /Take the test: Biology for Class 11/ }).click();
  const sure = page.getByRole("group", { name: "How sure are you?" });
  await expect(sure).toHaveCount(0); // asked only once there is an answer
  await page.getByRole("radio", { name: "Nucleus" }).check();
  await sure.getByRole("button", { name: "Sure", exact: true }).click();
  await expect(sure.getByRole("button", { name: "Sure", exact: true })).toHaveAttribute("aria-pressed", "true");
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("radio", { name: "Energy from glucose" }).check();
  await sure.getByRole("button", { name: "Not sure" }).click();
  await page.getByRole("button", { name: "Next question" }).click();
  await page.getByRole("radio", { name: "Mitochondrion" }).check();
  await page.getByRole("button", { name: "Finish the test" }).click();

  const panel = page.getByRole("region", { name: "How sure you were" });
  await expect(panel).toContainText("1 wrong while you were sure");
  await expect(panel).toContainText("Where does photosynthesis happen?");
  await expect(panel).toContainText("1 right but not sure");
  await expect(page.getByRole("heading", { name: "Keep the 2 you missed or were not sure of coming back" })).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("the notes page says what the tool does and what leaves the device, for people and search engines (CR-1)", async ({ page, request }) => {
  const html = await (await request.get("/ai/book")).text();
  for (const s of ["From file to first test in three steps", "How do I turn a PDF into flashcards?", "The file itself stays on your device."]) expect(html).toContain(s);
  await page.goto("/ai/book");
  await expect(page.getByText("Never uploaded")).toHaveCount(0); // passages do go to the AI
  await page.getByText("Is my file uploaded?").click();
  await expect(page.getByText(/only the passages it needs are sent to the AI/)).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});
