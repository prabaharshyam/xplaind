import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import path from "node:path";
import { loadContent } from "../src/lib/content/load";

const bank = loadContent(path.resolve(__dirname, "../content")).bundle.interview.map((q) => q.data);

// VI-1 to VI-7: the AI voice interviewer (Pro), hands-free. The AI and voice routes are mocked, as in the
// MB-12 tests: CI has no AI or voice key. A fake microphone "says" an answer, then goes quiet.

// Checked with reduced motion, so the page's entrance animations (VI-12) are not caught half-faded.
const wcag = async (page: Page) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  return new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
};
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
// AQ-1: the start button sits in #setup. On a phone a sticky copy can show at the bottom too, so tests use the setup's own.
const setup = (page: Page) => page.locator("#setup");
const startButton = (page: Page) => setup(page).getByRole("button", { name: "Start my interview" });
const planButton = (page: Page) => setup(page).getByRole("button", { name: "Plan and start my interview" });
// AQ-1: the source, level, round and company sit under "Interview options", closed until opened.
// RA-QF: the consent note is a summary too, so the options are found by their own words.
const optionsSummary = (page: Page) => setup(page).locator("summary", { hasText: "Interview options" });
const openOptions = (page: Page) => optionsSummary(page).click();

test.use({ viewport: { width: 360, height: 740 } });

const OPENING = "Hi, I'm your AI interviewer for today. Let's begin. What is RAG (retrieval-augmented generation)?";
const FOLLOW_UP = "You mentioned chunks. How would you choose the chunk size, and why?";

const SAVED_ID = "11111111-1111-4111-8111-111111111111";
const report = {
  report: {
    score: 72,
    answered: 1,
    summary: "You know the core idea and explain it clearly.",
    questions: [
      {
        questionId: "what-is-rag",
        question: "What is RAG (retrieval-augmented generation)?",
        answered: true,
        followUps: 1,
        points: [
          { point: "Retrieves relevant text from your documents", covered: true, evidence: "we retrieve relevant chunks" },
          { point: "Adds it to the prompt", covered: false, evidence: "" },
        ],
        coverage: 50,
        depth: 3,
        depthNote: "Correct, but no trade-offs.",
        modelAnswer: "RAG retrieves the passages most relevant to a question and adds them to the prompt.",
        score: 3,
        wentWell: ["A clear one-line definition"],
        gaps: ["No trade-off: a strong answer names chunk size against recall"],
        followUpHandling: "You answered the follow-up with a number, which helped.",
        delivery: { words: 40, wordsPerMinute: 120, fillers: 1, hedges: ["I think"] },
      },
    ],
    communication: { score: 70, structure: 4, clarity: 3, note: "A clear opening line.", fillers: { total: 1, perMinute: 1, top: [{ word: "basically", count: 1 }] }, words: 40, wordsPerMinute: 120 },
    improvements: ["Name a trade-off.", "Give a real example.", "Close with how you would measure it."],
    verdict: { key: "hire", label: "Hire", reason: "Solid basics, but thin on trade-offs." },
    competencies: [
      { name: "Retrieval design", score: 3, evidence: ["we retrieve relevant chunks"], note: "Knows the flow." },
      { name: "Communication", score: 4, evidence: [], note: "Clear and short." },
    ],
    strengths: [{ text: "Explains the core idea plainly", evidence: "we retrieve relevant chunks" }],
    risks: [{ text: "May not have built one in production", evidence: "" }],
    plan: [
      { week: 1, focus: "Chunking trade-offs", action: "Build two chunk sizes and compare recall." },
      { week: 2, focus: "Evaluation", action: "Write 20 test questions and score answers." },
    ],
  },
  readiness: { score: 72, change: null, sessions: 1 },
  pathId: "any",
};

/** Records what is read aloud by the browser's own voice (the fallback when our voice service sends no audio). */
const fakeSpeechOut = () => {
  const spoken: string[] = [];
  (window as unknown as { __spoken: string[] }).__spoken = spoken;
  class Utterance {
    text: string;
    lang = "";
    rate = 1;
    voice: unknown = null;
    onend: (() => void) | null = null;
    onerror: (() => void) | null = null;
    constructor(text: string) {
      this.text = text;
    }
  }
  Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance, configurable: true });
  Object.defineProperty(window, "speechSynthesis", {
    configurable: true,
    value: {
      speak: (u: Utterance) => {
        spoken.push(u.text);
        setTimeout(() => u.onend?.(), 50);
      },
      cancel: () => undefined,
      getVoices: () => [{ lang: "en-IN", localService: true, name: "India" }],
    },
  });
};

/** A microphone that hears one answer per start, then silence: the next answer each time it is opened. */
const fakeMicrophone = (answers: string[]) => {
  let n = 0;
  class Mic {
    lang = "";
    continuous = false;
    interimResults = false;
    onresult: ((e: unknown) => void) | null = null;
    onerror: ((e: unknown) => void) | null = null;
    onend: (() => void) | null = null;
    onaudiostart: (() => void) | null = null;
    private live = false;
    start() {
      this.live = true;
      const said = answers[Math.min(n++, answers.length - 1)];
      setTimeout(() => this.onaudiostart?.(), 20);
      setTimeout(() => {
        if (!this.live) return;
        const result = Object.assign([{ transcript: said }], { isFinal: true });
        this.onresult?.({ resultIndex: 0, results: [result] });
      }, 200);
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
    Object.defineProperty(window, name, { value: Mic, configurable: true, writable: true });
  }
};

/** The start route without a voice key: every line with no audio, so the browser's own voice reads it. */
const startRoute = (page: Page, calls: unknown[] = []) =>
  page.route("**/api/ai/voice/start", async (route) => {
    calls.push(route.request().postDataJSON());
    await route.fulfill({
      json: {
        questions: [{ text: OPENING, audio: null }],
        acks: [{ text: "Okay.", audio: null }, { text: "Mm-hm.", audio: null }],
        closing: { text: "That's the end of the interview.", audio: null },
      },
    });
  });

const spoken = (page: Page) => page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);

test("a call that runs itself (browser speech-to-text): the interviewer speaks, listens, sends on a pause, says okay, follows up and reports (VI-1, VI-2, VI-4, VI-7, VI-8)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, [
    "Basically we retrieve relevant chunks from documents and add them to the prompt.",
    "Small enough to stay on one idea, around 300 tokens, and I would test it.",
  ]);
  const sent: { url: string; body: unknown }[] = [];
  const starts: unknown[] = [];
  await startRoute(page, starts);
  let turns = 0;
  await page.route("**/api/ai/voice/turn", async (route) => {
    sent.push({ url: "turn", body: route.request().postDataJSON() });
    turns++;
    await new Promise((r) => setTimeout(r, 1500)); // long enough to see the "thinking" state
    await route.fulfill({ json: turns === 1 ? { follow_up: FOLLOW_UP, audio: null } : { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", async (route) => {
    sent.push({ url: "report", body: route.request().postDataJSON() });
    await route.fulfill({ json: { ...report, reportId: SAVED_ID } });
  });
  // VI-26: an earlier saved report with this question, so the report shows "Last time".
  await page.route("**/api/interview/reports", (route) =>
    route.fulfill({ json: { reports: [{ id: SAVED_ID, at: "2026-11-30T10:00:00Z", pathId: "any", trial: false, score: 72, verdict: "Hire", questions: [{ id: "what-is-rag", score: 4 }] }, { id: "older", at: "2026-11-20T10:00:00Z", pathId: "any", trial: false, score: 40, verdict: "Lean no", questions: [{ id: "what-is-rag", score: 2 }] }] } }),
  );

  await page.goto("/interview/simulator?question=what-is-rag");
  // VI-2, VI-18, VI-31: what the learner agrees to (a quiet place, what is sent where) sits by the start button,
  // and the start goes straight into the call. Nothing is sent before the tap.
  const agree = page.getByRole("note", { name: "Before you start" });
  await expect(agree).toContainText("Sit somewhere quiet");
  await expect(agree).toContainText(/Only the text goes to Anthropic/);
  await expect(agree).toContainText(/Xplaind does not keep the recordings/);
  await expect(agree).toContainText("Starting means you agree to how your voice is handled.");
  expect(starts).toEqual([]);
  await startButton(page).click();

  // The call: the interviewer's line is the focal text and is spoken (here by the browser's voice: no audio URL).
  const call = page.getByRole("dialog", { name: "Zarina" });
  await expect(call.getByText(/What is RAG/).first()).toBeVisible(); // the question, large; the full line is in the transcript
  await expect(call.getByRole("heading", { name: "Zarina" })).toBeFocused();
  expect(starts).toEqual([{ questionIds: ["what-is-rag"] }]);
  await expect.poll(() => spoken(page)).toContain(OPENING);

  // Hands-free: the microphone opens by itself, the caption shows the words, and a pause sends them. No taps.
  await expect(call.getByText("Basically we retrieve relevant chunks", { exact: false })).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  await expect(page.getByRole("status").filter({ hasText: "Thinking" })).toBeVisible({ timeout: 10_000 });
  // VI-8: an instant "Okay" while the follow-up is written. AQ-1, reduced motion: Zarina's thinking arc stays still.
  await expect.poll(() => spoken(page)).toContain("Okay.");
  expect(await call.locator('[data-zarina-state="thinking"] svg').first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");

  // A follow-up about what was said.
  await expect(call.getByText(FOLLOW_UP).first()).toBeVisible();
  await expect(call.getByText("Question 1 of 1 · follow-up 1")).toBeVisible();
  await expect.poll(() => spoken(page)).toContain(FOLLOW_UP);

  // The second answer is also sent on a pause, then the report.
  await expect(page.getByRole("heading", { level: 1, name: /Interview report/ })).toBeFocused({ timeout: 20_000 });
  await expect(page.getByRole("meter", { name: "Interview score" })).toHaveAttribute("aria-valuenow", "72");
  await expect(page.getByText("You said: “we retrieve relevant chunks”").first()).toBeVisible();
  // VI-10: a verdict, skills with scores and quotes, strengths and risks, a plan, and per-question detail.
  await expect(page.getByText("Verdict: Hire", { exact: true })).toBeVisible();
  await expect(page.getByRole("meter", { name: "Retrieval design score" })).toHaveAttribute("aria-valuenow", "3");
  await expect(page.getByRole("heading", { name: "What an interviewer may worry about" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Your 4-week plan" })).toBeVisible();
  await expect(page.getByText("Chunking trade-offs", { exact: true })).toBeVisible();
  await expect(page.getByText(/No trade-off: a strong answer/)).toBeVisible();
  await expect(page.getByText(/hedging: “I think”/)).toBeVisible();
  await expect.poll(() => spoken(page)).toContain("That's the end of the interview.");
  // VI-24, VI-26, VI-27: saved to the account, the earlier score, practise again, and the lesson for what was missed.
  await expect(page.getByText("Last time 2 / 5")).toBeVisible();
  await expect(page.getByRole("link", { name: "Practise this answer again" })).toHaveAttribute("href", "/interview/simulator?question=what-is-rag#setup");
  await expect(page.getByText("Learn what you missed:")).toBeVisible();
  await expect(page.getByRole("link", { name: "My interviews" }).last()).toHaveAttribute("href", "/interview/reports");
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);

  // Only text went to the server: each answer, in order, with the interviewer's follow-up. Never audio.
  const turnBodies = sent.filter((s) => s.url === "turn").map((s) => s.body as { exchanges: { asked: string; answer: string }[] });
  expect(turnBodies.map((b) => b.exchanges.length)).toEqual([1, 2]);
  expect(turnBodies[1].exchanges[1]).toMatchObject({ asked: FOLLOW_UP, answer: expect.stringMatching(/300 tokens/) });
  expect(JSON.stringify(sent)).not.toMatch(/audio|blob|base64/i);
});

test("trailing off waits longer, warns before sending, and Hold on waits for Done (VI-8)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["We split the documents into chunks and"]);
  await startRoute(page);
  const turns: { exchanges: { answer: string }[] }[] = [];
  await page.route("**/api/ai/voice/turn", (route) => {
    turns.push(route.request().postDataJSON());
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  const hold = page.getByRole("button", { name: "Hold on, I'm not done" });
  await expect(page.getByText("Sending in a moment…")).toBeVisible({ timeout: 10_000 });
  await hold.click();
  await expect(page.getByText("Take your time. Tap Done when you finish.")).toBeVisible();
  await page.waitForTimeout(4000);
  expect(turns).toEqual([]); // held: nothing was sent
  await page.getByRole("button", { name: "Done" }).click();
  await expect.poll(() => turns.length).toBe(1);
  expect(turns[0].exchanges[0].answer).toMatch(/chunks and$/);
});

test("a learner without Pro is told before answering anything (VI-3)", async ({ page }) => {
  let turns = 0;
  await page.route("**/api/ai/voice/start", (route) =>
    route.fulfill({ status: 403, json: { error: "The AI voice interviewer is part of Pro.", upgrade: "/pricing" } }),
  );
  await page.route("**/api/ai/voice/turn", (route) => {
    turns++;
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  const alert = page.getByRole("alert").filter({ hasText: "part of Pro" });
  await expect(alert).toBeVisible();
  await expect(alert.getByRole("link", { name: "See Pro" })).toHaveAttribute("href", "/pricing");
  expect(turns).toBe(0);
  await page.getByRole("button", { name: "Back to the mock interview" }).click();
  await expect(startButton(page)).toBeVisible();
});

test("when the microphone is blocked, the learner is told plainly and can type instead (VI-5)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(() => {
    class BlockedRecognition {
      lang = "";
      continuous = false;
      interimResults = false;
      onresult: unknown = null;
      onerror: ((e: { error: string }) => void) | null = null;
      onend: (() => void) | null = null;
      start() {
        setTimeout(() => {
          this.onerror?.({ error: "not-allowed" });
          this.onend?.();
        }, 20);
      }
      stop() {}
      abort() {}
    }
    for (const name of ["SpeechRecognition", "webkitSpeechRecognition"]) {
      Object.defineProperty(window, name, { value: BlockedRecognition, configurable: true, writable: true });
    }
  });
  const turns: unknown[] = [];
  await startRoute(page);
  await page.route("**/api/ai/voice/turn", (route) => {
    turns.push(route.request().postDataJSON());
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  await expect(page.getByRole("alert").filter({ hasText: "The microphone is blocked" })).toBeVisible();
  await page.getByLabel("Your answer").fill("I can still answer by typing.");
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: "Send answer" }).click();
  await expect.poll(() => turns.length).toBe(1);
  await expect(page.getByRole("heading", { level: 1, name: /Interview report/ })).toBeVisible();
});

/**
 * A microphone, recorder and audio graph for the Sarvam path (VI-9): each time the microphone is unmuted,
 * it is loud ("speech") from 0.5 s to 2.5 s, then quiet. The recorder hands over a small fake clip.
 */
const fakeRecordingMic = () => {
  const w = window as unknown as Record<string, unknown> & { __mic: { enabled: boolean; on: number } };
  const mic = { enabled: false, on: 0 };
  w.__mic = mic;
  const track = {
    get enabled() {
      return mic.enabled;
    },
    set enabled(v: boolean) {
      if (v && !mic.enabled) mic.on = Date.now();
      mic.enabled = v;
    },
    stop() {},
  };
  const stream = { getAudioTracks: () => [track], getTracks: () => [track] };
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: async () => stream } });
  class Ctx {
    createAnalyser() {
      return {
        fftSize: 1024,
        getFloatTimeDomainData(buf: Float32Array) {
          const t = Date.now() - mic.on;
          const level = mic.enabled && t > 500 && t < 2500 ? 0.2 : 0.002;
          buf.fill(level);
        },
      };
    }
    createMediaStreamSource() {
      return { connect() {} };
    }
    resume() {
      return Promise.resolve();
    }
    close() {
      return Promise.resolve();
    }
  }
  w.AudioContext = Ctx;
  class Recorder {
    static isTypeSupported = (t: string) => t.startsWith("audio/webm");
    state = "inactive";
    ondataavailable: ((e: { data: Blob }) => void) | null = null;
    onstop: (() => void) | null = null;
    start() {
      this.state = "recording";
    }
    stop() {
      this.state = "inactive";
      setTimeout(() => {
        this.ondataavailable?.({ data: new Blob(["fake audio"], { type: "audio/webm" }) });
        this.onstop?.();
      }, 10);
    }
  }
  w.MediaRecorder = Recorder;
};

test("with Sarvam, answers are recorded in pieces, transcribed as you talk, and sent after 5 seconds of real silence (VI-9)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeRecordingMic);
  await page.route("**/api/ai/voice/start", (route) =>
    route.fulfill({
      json: {
        questions: [{ text: OPENING, audio: null }],
        acks: [{ text: "Okay.", audio: null }],
        closing: { text: "That's the end of the interview.", audio: null },
        hear: "signed-token",
      },
    }),
  );
  const pieces: { url: string; type: string | undefined }[] = [];
  await page.route("**/api/ai/voice/hear**", (route) => {
    pieces.push({ url: route.request().url(), type: route.request().headers()["content-type"] });
    return route.fulfill({ json: { text: "Um, we retrieve relevant chunks and add them to the prompt." } });
  });
  const turns: { exchanges: { answer: string }[] }[] = [];
  await page.route("**/api/ai/voice/turn", (route) => {
    turns.push(route.request().postDataJSON());
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));

  await page.goto("/interview/simulator?question=what-is-rag");
  await expect(page.getByRole("note", { name: "Before you start" })).toContainText(/Your spoken answers go to Sarvam AI/);
  await startButton(page).click();
  const call = page.getByRole("dialog", { name: "Zarina" });

  // The piece is cut at the pause and transcribed while the learner is still "thinking"; the caption hides the "um".
  await expect(call.getByText("we retrieve relevant chunks and add them to the prompt.")).toBeVisible({ timeout: 8000 });
  await expect(call.getByText(/^Um,/)).toHaveCount(0);
  expect(pieces[0].url).toMatch(/\/api\/ai\/voice\/hear\?t=signed-token&q=what-is-rag$/);
  expect(pieces[0].type).toBe("audio/webm");
  // A thinking pause is not the end: nothing is sent for the first seconds of silence.
  await page.waitForTimeout(2000);
  expect(turns).toEqual([]);
  // After 5 seconds of real silence the answer is sent, with the words as said (the report counts fillers).
  await expect.poll(() => turns.length, { timeout: 8000 }).toBe(1);
  expect(turns[0].exchanges[0].answer).toBe("Um, we retrieve relevant chunks and add them to the prompt.");
  // The microphone is muted while it is not the learner's turn, so the interviewer's voice is never recorded.
  expect(await page.evaluate(() => (window as unknown as { __mic: { enabled: boolean } }).__mic.enabled)).toBe(false);
  await expect(page.getByRole("heading", { level: 1, name: /Interview report/ })).toBeVisible({ timeout: 10_000 });
});

test("a transcription request that never answers cannot freeze the call: it says so and listens again (VI-9)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeRecordingMic);
  await page.route("**/api/ai/voice/start", (route) =>
    route.fulfill({
      json: {
        questions: [{ text: OPENING, audio: null }],
        acks: [{ text: "Okay.", audio: null }],
        closing: { text: "That's the end of the interview.", audio: null },
        hear: "signed-token",
      },
    }),
  );
  await page.route("**/api/ai/voice/hear**", () => new Promise(() => {})); // never answers
  const turns: unknown[] = [];
  await page.route("**/api/ai/voice/turn", (route) => {
    turns.push(route.request().postDataJSON());
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  // 2.5 s of speech, 5 s of silence, then at most 8 s waiting for the text: then a clear message, not a frozen screen.
  await expect(page.getByRole("alert").filter({ hasText: "We couldn't catch that answer" })).toBeVisible({ timeout: 25_000 });
  expect(turns).toEqual([]); // not sent as an empty, skipped answer
  await expect(page.getByRole("button", { name: "Type" })).toBeEnabled();
});

test("a finished answer is sent after a short pause: the fast AI checks it sounds complete (VI-10)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeRecordingMic);
  await page.route("**/api/ai/voice/start", (route) =>
    route.fulfill({
      json: {
        questions: [{ text: OPENING, audio: null }],
        acks: [{ text: "Okay.", audio: null }],
        closing: { text: "That's the end of the interview.", audio: null },
        hear: "signed-token",
      },
    }),
  );
  await page.route("**/api/ai/voice/hear**", (route) => route.fulfill({ json: { text: "We retrieve relevant chunks and add them to the prompt, then the model answers." } }));
  const checks: { questionId: string; asked: string; answer: string }[] = [];
  await page.route("**/api/ai/voice/end", (route) => {
    checks.push(route.request().postDataJSON());
    return route.fulfill({ json: { finished: true } });
  });
  const turns: { t: number }[] = [];
  await page.route("**/api/ai/voice/turn", (route) => {
    turns.push({ t: Date.now() });
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  await expect(page.getByText("then the model answers.")).toBeVisible({ timeout: 8000 });
  const heardAt = Date.now();
  // Sent well before the patient 5 seconds, because the check said the answer was finished.
  await expect.poll(() => turns.length, { timeout: 5000 }).toBe(1);
  expect(turns[0].t - heardAt).toBeLessThan(4000);
  expect(checks.length).toBe(1); // asked once per answer text, not every 200 ms
  expect(checks[0]).toMatchObject({ questionId: "what-is-rag", asked: expect.stringMatching(/What is RAG/), answer: expect.stringMatching(/^We retrieve/) });
});

test("Answer now stops the interviewer mid-sentence and starts listening (VI-10)", async ({ page }) => {
  // The interviewer's voice never finishes on its own, so only Answer now can move the call on.
  await page.addInitScript(() => {
    const spoken: string[] = [];
    (window as unknown as { __spoken: string[]; __cancelled: number }).__spoken = spoken;
    (window as unknown as { __cancelled: number }).__cancelled = 0;
    class Utterance {
      text: string;
      lang = "";
      rate = 1;
      voice: unknown = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(text: string) {
        this.text = text;
      }
    }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: Utterance, configurable: true });
    Object.defineProperty(window, "speechSynthesis", {
      configurable: true,
      value: {
        speak: (u: Utterance) => spoken.push(u.text),
        cancel: () => (window as unknown as { __cancelled: number }).__cancelled++,
        getVoices: () => [{ lang: "en-IN", localService: true, name: "India" }],
      },
    });
  });
  await page.addInitScript(fakeMicrophone, ["I would start with retrieval."]);
  await startRoute(page);
  await page.route("**/api/ai/voice/turn", (route) => route.fulfill({ json: { follow_up: null } }));
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  const call = page.getByRole("dialog", { name: "Zarina" });
  const now = call.getByRole("button", { name: "Answer now" });
  await expect(now).toBeVisible();
  await now.click();
  await expect(call.getByText("I would start with retrieval.")).toBeVisible();
  await expect(call.getByRole("button", { name: "Done" })).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __cancelled: number }).__cancelled)).toBeGreaterThan(0);
});

/** VI-13: "free" has used its free AI interview; "trial" still has it; "signin" is signed out. */
const usage = (page: Page, tier: "pro" | "free" | "trial" | "signin") =>
  page.route("**/api/ai/usage**", (route) =>
    route.fulfill({
      json:
        tier === "signin"
          ? { show: false, signin: true }
          : tier === "trial"
            ? { show: true, tier: "free", trial: true, used: 0, limit: 1 }
            : { show: true, tier, trial: tier === "free", used: tier === "free" ? 1 : 0, limit: tier === "pro" ? 40 : 1 },
    }),
  );

test("one mock interview: a Pro learner picks role, experience and company, and the interviewer gets them (VI-11)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["Answer."]);
  await usage(page, "pro");
  const starts: { questionIds: string[]; setup?: unknown }[] = [];
  await startRoute(page, starts);
  await page.goto("/interview/simulator?path=genai-engineer");
  // A choice made before hydration is reset when React takes over the form (seen as a flaky "experience" missing in CI):
  // the start button is enabled only once React is ready, so wait for it before choosing.
  await expect(startButton(page)).toBeEnabled();
  await expect(page.getByRole("heading", { name: "Start your interview" })).toBeVisible();
  // VI-12: the page sells the AI interviewer; the free warm-up sits lower, marked as the lesser option.
  await expect(page.getByRole("heading", { level: 1, name: "An AI mock interview that gets you ready for the real one" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Free warm-up" })).toBeVisible();
  // NV-14: no opening-line preview any more; the setup choices still go to the call.
  await openOptions(page);
  await page.getByLabel("Experience needed").selectOption("mid");
  await page.getByLabel("Kind of questions").selectOption("scenarios");
  await page.getByLabel("Company (optional)").fill("Acme");
  await expect(page.getByLabel("Experience needed")).toHaveValue("mid");
  await expect(page.getByText(/^“Hi, I'm your AI interviewer/)).toHaveCount(0);
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  await startButton(page).click();
  await expect.poll(() => starts.length).toBe(1);
  expect(starts[0].setup).toEqual({ pathId: "genai-engineer", experience: "mid", company: "Acme" });
  expect(starts[0].questionIds).toHaveLength(3);
});

test("a pasted job description plans the interview: bank questions plus one written for the job, sent back sealed (VI-11)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["We would use Bedrock with a private VPC endpoint and log every call."]);
  await usage(page, "pro");
  const plans: { jd: string; count: number; company?: string; experience?: string }[] = [];
  await page.route("**/api/ai/voice/plan", (route) => {
    plans.push(route.request().postDataJSON());
    return route.fulfill({
      json: {
        plan: "sealed-plan",
        looksLikeJd: true,
        role: "GenAI Engineer",
        pathId: "genai-engineer",
        focus: ["RAG on AWS Bedrock"],
        questions: [
          { id: "what-is-rag", question: "What is RAG (retrieval-augmented generation)?", custom: false },
          { id: "jd-1", question: "How would you deploy a RAG app on AWS Bedrock for a bank?", custom: true },
        ],
      },
    });
  });
  const starts: { questionIds: string[]; plan?: string }[] = [];
  await startRoute(page, starts);
  const turns: { plan?: string; questionId: string }[] = [];
  await page.route("**/api/ai/voice/turn", (route) => {
    turns.push(route.request().postDataJSON());
    return route.fulfill({ json: { follow_up: null } });
  });
  await page.goto("/interview/simulator");
  await expect(startButton(page)).toBeEnabled(); // hydrated, so choices count
  await openOptions(page);
  await page.getByRole("radio", { name: "Paste a job description" }).check({ force: true });
  const plan = planButton(page);
  const box = page.getByRole("textbox", { name: /^Job description/ });
  await box.fill("GenAI Engineer, Bengaluru.");
  await expect(plan).toBeDisabled(); // too short to plan from
  await box.fill("GenAI Engineer, Bengaluru. You will build RAG systems on AWS Bedrock for banking clients, evaluate LLM output and ship agents to production. 3+ years of Python.");
  await page.getByLabel("Company (optional)").fill("Acme");
  // Practising alone cannot use a job description; it says so instead of offering a broken start.
  await expect(page.getByText("Practising from a job description or resume needs the AI interviewer.")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  await plan.click();
  await expect.poll(() => plans.length).toBe(1);
  expect(plans[0]).toMatchObject({ count: 3, company: "Acme", jd: expect.stringMatching(/AWS Bedrock/) });
  expect(plans[0].experience).toBeUndefined(); // "as the job description says"
  await expect.poll(() => starts.length).toBe(1);
  expect(starts[0]).toMatchObject({ questionIds: ["what-is-rag", "jd-1"], plan: "sealed-plan" });
  await expect.poll(() => turns.length, { timeout: 15_000 }).toBeGreaterThan(0);
  expect(turns[0]).toMatchObject({ plan: "sealed-plan", questionId: "what-is-rag" });
});

test("with the free AI interview used, the AI interviewer offers Pro and the free warm-up stays one tap away (VI-11, VI-12, VI-13)", async ({ page }) => {
  await usage(page, "free");
  await page.goto("/interview/simulator");
  await expect(setup(page).getByRole("link", { name: "Get Pro to start" })).toHaveAttribute("href", "/pricing");
  await expect(page.getByText("You have had your free AI interview.", { exact: false })).toBeVisible();
  await expect(startButton(page)).toHaveCount(0);
  await page.getByRole("link", { name: "Or warm up free" }).click();
  await expect(page.getByRole("button", { name: /Type my answers instead|Start, typing my answers/ })).toBeVisible();
  await openOptions(page); // AQ-1: the source tabs sit under "Interview options"
  await page.getByRole("radio", { name: "Paste a job description" }).dispatchEvent("click"); // after the scroll to #warm-up, a forced click can land mid-scroll
  await expect(page.getByText(/Practising from a job description or resume needs the AI interviewer/)).toBeVisible();
  await page.getByRole("button", { name: "choose a role instead" }).click();
  await expect(page.getByRole("button", { name: /Type my answers instead|Start, typing my answers/ })).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
});

test("a free account gets one free AI interview of 2 questions, for a role; a job post stays Pro (VI-13)", async ({ page }) => {
  await usage(page, "trial");
  const starts: { questionIds: string[] }[] = [];
  await startRoute(page, starts);
  await page.goto("/interview/simulator?path=genai-engineer");
  await expect(page.getByRole("link", { name: "Try a 2-question interview" })).toBeVisible();
  await expect(setup(page).getByText(/Your first interview is free: 2 questions/)).toBeVisible();
  // There is no 3-or-5 choice in the free interview.
  await expect(page.getByLabel("Questions with the AI interviewer")).toHaveCount(0);
  // Planning from a job post is Pro, with the way back to the free interview.
  await expect(startButton(page)).toBeEnabled();
  await openOptions(page);
  await page.getByRole("radio", { name: "Paste a job description" }).check({ force: true });
  await expect(page.getByRole("link", { name: "Get Pro to plan from a job post" })).toHaveAttribute("href", "/pricing");
  await page.getByRole("button", { name: "Choose a role instead", exact: true }).click();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  await expect(startButton(page)).toContainText("about 10 minutes");
  await startButton(page).click();
  await expect.poll(() => starts.length).toBe(1);
  expect(starts[0].questionIds).toHaveLength(2);
});

test("after the free AI interview, the report offers Pro (VI-13)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["Basically we retrieve relevant chunks from documents and add them to the prompt."]);
  await usage(page, "trial");
  await startRoute(page);
  await page.route("**/api/ai/voice/turn", (route) => route.fulfill({ json: { follow_up: null } }));
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: { ...report, trial: true } }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  await expect(page.getByRole("heading", { level: 1, name: /Interview report/ })).toBeFocused({ timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "This report covers 2 questions" })).toBeVisible();
  await expect(page.getByRole("link", { name: "See passes" })).toHaveAttribute("href", "/pricing");
  expect((await wcag(page)).violations).toEqual([]);
});

test("signed out, the page offers the free AI interview, which starts with an account (VI-13, AQ-1)", async ({ page }) => {
  await usage(page, "signin");
  await page.goto("/interview/simulator");
  await expect(page.getByRole("link", { name: "Try a 2-question interview" })).toBeVisible();
  // AQ-1: one tap opens the sign-up prompt; the choices are kept for after it.
  const signUp = setup(page).getByRole("button", { name: "Sign up free to start" });
  await expect(signUp).toBeVisible();
  await expect(startButton(page)).toHaveCount(0);
  await signUp.click();
  await expect(page.getByRole("dialog", { name: "Sign in or sign up" })).toBeVisible();
  await expect(page.getByText("The AI mock interview starts with a free account.")).toBeVisible();
});

test("asked to explain her question, she explains it and asks again, without using up a follow-up (VI-14)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, [
    "I don't understand the question at all. Could you please explain this?",
    "Oh I see. We retrieve relevant chunks and add them to the prompt.",
  ]);
  await startRoute(page);
  const EXPLAINED = "Sure. It is about giving a model facts it was not trained on. How would you do that for a company's own documents?";
  const turns: { exchanges: { asked: string; answer: string; clarify?: boolean }[] }[] = [];
  await page.route("**/api/ai/voice/turn", async (route) => {
    turns.push(route.request().postDataJSON());
    await route.fulfill({ json: turns.length === 1 ? { follow_up: EXPLAINED, audio: null, clarify: true } : { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  const call = page.getByRole("dialog", { name: "Zarina" });
  await expect(call.getByText(EXPLAINED).first()).toBeVisible({ timeout: 15_000 });
  await expect.poll(() => spoken(page)).toContain(EXPLAINED);
  // An explanation is not a follow-up: the browser marks it so, and the server does not count it.
  await expect.poll(() => turns.length, { timeout: 20_000 }).toBe(2);
  expect(turns[1].exchanges[1]).toMatchObject({ asked: EXPLAINED, clarify: true, answer: expect.stringMatching(/retrieve relevant chunks/) });
});

test("an answer in Tamil is brought back to English, without using up a follow-up (VI-15)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["நான் தமிழில் பதில் சொல்கிறேன்", "RAG retrieves relevant chunks and adds them to the prompt."]);
  await startRoute(page);
  const BACK = "Let's keep this interview in English, as it would be in a real interview. Could you answer in English, please? What is RAG?";
  const turns: { exchanges: { asked: string; answer: string; redirect?: string }[] }[] = [];
  await page.route("**/api/ai/voice/turn", async (route) => {
    turns.push(route.request().postDataJSON());
    await route.fulfill({ json: turns.length === 1 ? { follow_up: BACK, audio: null, redirect: "language" } : { follow_up: null } });
  });
  await page.route("**/api/ai/voice/report", (route) => route.fulfill({ json: report }));
  await page.goto("/interview/simulator?question=what-is-rag");
  await startButton(page).click();
  await expect.poll(() => spoken(page), { timeout: 15_000 }).toContain(BACK);
  await expect.poll(() => turns.length, { timeout: 20_000 }).toBe(2);
  expect(turns[1].exchanges[1]).toMatchObject({ asked: BACK, redirect: "language", answer: expect.stringMatching(/retrieves relevant chunks/) });
});

test("when the plan is refused, the reason and the way to Pro are shown (VI-11)", async ({ page }) => {
  await page.route("**/api/ai/voice/plan", (route) => route.fulfill({ status: 403, json: { error: "The AI voice interviewer is part of Pro.", upgrade: "/pricing" } }));
  await page.goto("/interview/simulator");
  await expect(startButton(page)).toBeEnabled();
  await openOptions(page);
  await page.getByRole("radio", { name: "Paste a job description" }).check({ force: true });
  await page.getByRole("textbox", { name: /^Job description/ }).fill("x".repeat(200));
  await planButton(page).click();
  const alert = page.getByRole("alert").filter({ hasText: "The AI voice interviewer is part of Pro." });
  await expect(alert).toBeVisible();
  await expect(alert.getByRole("link", { name: "See Pro" })).toHaveAttribute("href", "/pricing");
});

test("how it works: the slider walks through the four stages to a sample report (VI-12)", async ({ page }) => {
  await page.goto("/interview/simulator");
  // AQ-2: "See a sample report" now opens its own page (e2e/product-shots.spec.ts), so the slider is reached directly.
  const slider = page.getByRole("slider", { name: "Step of the interview" });
  await slider.focus();
  await page.keyboard.press("End");
  await expect(page.getByText("Verdict: Lean hire")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(page.getByText("Zarina asks the question aloud")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("You answer, she waits for you")).toBeVisible();
  await page.getByRole("button", { name: "She digs in" }).click();
  await expect(page.getByText(/Which evals exactly/)).toBeVisible();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
});

test("My interviews lists saved reports with the change in score, opens one and deletes it after asking (VI-24)", async ({ page }) => {
  const deleted: string[] = [];
  await page.route("**/api/interview/reports", (route) =>
    route.fulfill({
      json: {
        reports: [
          { id: SAVED_ID, at: "2026-11-30T10:00:00Z", pathId: "genai-engineer", trial: false, score: 72, verdict: "Hire", questions: [{ id: "what-is-rag", score: 4 }] },
          { id: "22222222-2222-4222-8222-222222222222", at: "2026-11-20T10:00:00Z", pathId: "genai-engineer", trial: true, score: 50, verdict: "Lean no", questions: [{ id: "what-is-rag", score: 2 }] },
        ],
      },
    }),
  );
  await page.route(`**/api/interview/reports/${SAVED_ID}`, (route) => {
    if (route.request().method() === "DELETE") {
      deleted.push(SAVED_ID);
      return route.fulfill({ json: { deleted: true } });
    }
    return route.fulfill({ json: { saved: { id: SAVED_ID, trial: false, report: report.report } } });
  });
  await page.goto("/interview/reports");
  await expect(page.getByRole("heading", { level: 1, name: "My interviews" })).toBeVisible();
  await expect(page.getByText("Up 22 on the one before")).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  await page.getByRole("button", { name: /Open the report from 30 Nov 2026/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Interview report/ })).toBeVisible();
  await expect(page.getByText("Saved in your account until you delete it.")).toBeVisible();
  expect(await overflow(page)).toBe(false);
  await page.getByRole("button", { name: "Delete this report" }).click();
  await page.getByRole("group", { name: "Delete this report?" }).getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "My interviews" })).toBeVisible();
  expect(deleted).toEqual([SAVED_ID]);
  await expect(page.getByText("Up 22 on the one before")).toHaveCount(0);
});

test("My interviews asks a signed-out visitor to sign in (VI-24)", async ({ page }) => {
  await page.goto("/interview/reports");
  await expect(page.getByRole("link", { name: "Sign in" }).first()).toBeVisible();
  await expect(page.getByText("to see the reports of your AI interviews")).toBeVisible();
});

test("the setup offers a round, a kind of company, a tough interviewer and an interview from the resume (VI-28 to VI-30)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["I led a resume parser project with spaCy and cut review time by half."]);
  await usage(page, "pro");
  const starts: { questionIds: string[]; setup?: Record<string, unknown> }[] = [];
  await startRoute(page, starts);
  await page.route("**/api/ai/voice/turn", (route) => route.fulfill({ json: { follow_up: null } }));
  await page.goto("/interview/simulator");
  await expect(startButton(page)).toBeEnabled(); // hydrated, so choices count
  await openOptions(page);
  await page.getByLabel("Round").selectOption("behavioural");
  await page.getByLabel("Kind of company").selectOption("service");
  await page.getByLabel(/Tough interviewer/).check();
  expect(await overflow(page)).toBe(false);
  expect((await wcag(page)).violations).toEqual([]);
  await startButton(page).click();
  await expect.poll(() => starts.length).toBe(1);
  expect(starts[0].setup).toMatchObject({ round: "behavioural", companyType: "service", tough: true });
  const behavioural = new Set(bank.filter((q) => q.topic === "behavioral").map((q) => q.id));
  expect(starts[0].questionIds.every((id) => behavioural.has(id))).toBe(true);
});

test("an interview planned from the resume sends the resume, not a job description (VI-28)", async ({ page }) => {
  await page.addInitScript(fakeSpeechOut);
  await page.addInitScript(fakeMicrophone, ["I built it with FastAPI."]);
  await usage(page, "pro");
  const plans: Record<string, unknown>[] = [];
  await page.route("**/api/ai/voice/plan", (route) => {
    plans.push(route.request().postDataJSON());
    return route.fulfill({ json: { plan: "sealed", looksLikeJd: true, role: "AI Engineer", pathId: "ai-engineer", focus: [], questions: [{ id: "jd-1", question: "Tell me how you built your resume parser.", custom: true }] } });
  });
  await startRoute(page);
  await page.route("**/api/ai/voice/turn", (route) => route.fulfill({ json: { follow_up: null } }));
  await page.goto("/interview/simulator");
  await expect(startButton(page)).toBeEnabled();
  await openOptions(page);
  await page.getByRole("radio", { name: "Use my resume" }).check({ force: true });
  await page.getByRole("textbox", { name: /^Your resume/ }).fill("Priya, AI engineer. Projects: a resume parser with spaCy and FastAPI that cut review time by half; a RAG bot on company policies with 80 test questions.");
  await planButton(page).click();
  await expect.poll(() => plans.length).toBe(1);
  expect(plans[0]).toMatchObject({ resume: expect.stringMatching(/resume parser/) });
  expect(plans[0].jd).toBeUndefined();
});

test("a saved report's score can be shared by link and the link turned off again (VI-32)", async ({ page }) => {
  const shares: unknown[] = [];
  await page.route("**/api/interview/reports", (route) => route.fulfill({ json: { reports: [{ id: SAVED_ID, at: "2026-11-30T10:00:00Z", pathId: "genai-engineer", trial: false, score: 72, verdict: "Hire", questions: [] }] } }));
  await page.route(`**/api/interview/reports/${SAVED_ID}`, (route) => route.fulfill({ json: { saved: { id: SAVED_ID, trial: false, shared: false, report: report.report } } }));
  await page.route(`**/api/interview/reports/${SAVED_ID}/share`, (route) => {
    shares.push(route.request().postDataJSON());
    return route.fulfill({ json: route.request().postDataJSON() });
  });
  await page.goto("/interview/reports");
  await page.getByRole("button", { name: /Open the report/ }).click();
  await page.getByRole("button", { name: "Share my score card" }).click();
  await expect(page.getByLabel("Share link")).toHaveValue(new RegExp(`/interview/share/${SAVED_ID}$`));
  await expect(page.getByRole("link", { name: /Share on LinkedIn/ })).toHaveAttribute("href", /linkedin\.com\/sharing/);
  await page.getByRole("button", { name: "Stop sharing" }).click();
  await expect(page.getByRole("button", { name: "Share my score card" })).toBeVisible();
  expect(shares).toEqual([{ shared: true }, { shared: false }]);
});

test("a share link that is not shared shows nothing (VI-32)", async ({ page }) => {
  await page.goto(`/interview/share/${SAVED_ID}`);
  await expect(page.getByRole("heading", { level: 1 })).not.toContainText("/ 100");
  await expect(page.getByText(/AI mock interview (·|on) Xplaind/)).toHaveCount(0);
});

test("the score card picture is a 1200 by 630 PNG, even for a link that is not shared (VI-32, AQ-1)", async ({ request }) => {
  const res = await request.get(`/interview/share/${SAVED_ID}/opengraph-image`);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("image/png");
  const png = await res.body();
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

for (const width of [390, 1280]) {
  test(`at ${width} px the setup shows one role choice and folds the rest under Interview options (AQ-1)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await usage(page, "pro");
    await page.goto("/interview/simulator");
    await expect(startButton(page)).toBeEnabled();
    await expect(setup(page).locator("select:visible")).toHaveCount(1);
    await expect(setup(page).getByLabel("Role", { exact: true })).toBeVisible();
    await expect(optionsSummary(page)).toBeVisible();
    await expect(setup(page).locator("summary")).toHaveCount(2); // Interview options and the consent note
    for (const name of ["Experience needed", "Round", "Kind of questions"]) await expect(page.getByLabel(name)).toBeHidden();
    await openOptions(page);
    for (const name of ["Experience needed", "Round", "Kind of questions"]) await expect(page.getByLabel(name)).toBeVisible();
    // Zarina is an orb, never a letter.
    await expect(page.locator("#zarina-name")).toHaveText("Zarina");
    await expect(page.locator("[data-zarina-state]").first()).toHaveAttribute("aria-hidden", "true");
    expect(await overflow(page)).toBe(false);
    expect((await wcag(page)).violations).toEqual([]);
  });
}
