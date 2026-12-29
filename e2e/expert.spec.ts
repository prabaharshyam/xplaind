import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const wcag = (page: import("@playwright/test").Page) =>
  new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
const overflow = (page: import("@playwright/test").Page) =>
  page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);

// EX-1 to EX-4: the expert track on a roadmap, a debugging drill played to three stars, and a lab page.

test("the GenAI roadmap shows its expert track with the drill, the lab and their stars (EX-1)", async ({ page }) => {
  await page.goto("/roadmap/genai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  await expect(track).toBeVisible();
  await expect(track.getByRole("link", { name: /How retrieval scores work, from the inside/ })).toHaveAttribute("href", "/stop/retrieval-scoring-internals");
  await expect(track.getByRole("link", { name: /quotes last year's leave policy/ })).toHaveAttribute("href", "/drills/stale-policy-answers");
  await expect(track.getByRole("link", { name: /from 0.42 to 0.97/ })).toHaveAttribute("href", "/labs/lexical-retrieval-lab");
  await expect(track.getByRole("link", { name: /Read the paper behind reciprocal rank fusion/ })).toHaveAttribute("href", "/papers/reciprocal-rank-fusion");
  await expect(track.getByRole("link", { name: /Build a card-support assistant/ })).toHaveAttribute("href", "/build/card-support-assistant");
  await expect(track.getByText("0 of 30 stars")).toBeVisible();
});

test("a drill: read the evidence, name the cause, apply the needed fixes, win three stars, and see them on the roadmap (EX-2, EX-4)", async ({ page }) => {
  await page.goto("/drills/stale-policy-answers");
  await expect(page.getByRole("heading", { level: 1, name: "The HR assistant quotes last year's leave policy" })).toBeVisible();
  const run = page.getByRole("button", { name: "Run the system again" });
  await expect(run).toBeDisabled();
  await page.getByText("Superseded 2025 documents are still in the index").click();
  await page.getByText("Make the sync remove chunks of files that left the source").click();
  await page.getByText("Store effective and expiry dates on each chunk").click();
  await run.click();
  await expect(page.getByRole("heading", { name: "Fixed. The cause is gone and nothing else broke." })).toBeVisible();
  await expect(page.getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
  await expect(page.getByText("114/120")).toBeVisible();
  await page.goto("/roadmap/genai-engineer");
  await expect(page.getByRole("region", { name: "Expert track" }).getByText("3 of 30 stars")).toBeVisible();
});

test("a harmful fix makes it worse and costs the stars for fixing (EX-2)", async ({ page }) => {
  await page.goto("/drills/stale-policy-answers");
  await page.getByText("The model is making the number up").click();
  await page.getByText("Switch generation to the largest model available.").click();
  await page.getByRole("button", { name: "Run the system again" }).click();
  await expect(page.getByRole("heading", { name: /^Worse\./ })).toBeVisible();
  await expect(page.getByRole("img", { name: "0 of 3 stars" }).first()).toBeVisible();
});

test("a lab shows its task, targets and editor (EX-3)", async ({ page }) => {
  await page.goto("/labs/lexical-retrieval-lab");
  await expect(page.getByRole("heading", { level: 1, name: "Get the policy search from 0.42 to 0.97" })).toBeVisible();
  await expect(page.getByLabel("Your code")).toHaveValue(/def retrieve\(question, k=3\)/);
  await expect(page.getByText(/0.7 for one star, 0.9 for two, 0.97 for three/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Run and score" })).toBeEnabled();
});

for (const path of ["/drills/stale-policy-answers", "/labs/lexical-retrieval-lab"]) {
  test(`${path} meets WCAG 2.1 AA and fits a 360 px phone (EX-2, EX-3)`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.locator("main details").first().locator("summary").click();
    expect((await wcag(page)).violations).toEqual([]);
    expect(await overflow(page)).toBe(false);
  });
}

test("a guided paper: answer every part, explain it, and win three stars (EX-7)", async ({ page }) => {
  await page.goto("/papers/reciprocal-rank-fusion");
  await expect(page.getByRole("link", { name: "Open the paper (PDF)" })).toHaveAttribute("href", "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf");
  const right = [
    "As a baseline while searching for an unsupervised fusion method",
    "It reduces the impact of a very high rank given by one outlier system",
    "CombMNZ",
    "MAP changes little across a wide range of k, so 60 is a safe default rather than a magic number",
    "TREC 9, where the best run used a human in the loop",
    "CombMNZ is slightly higher, but the difference is not significant (p about 0.2)",
    "One or two systems that rank a document highly can lift it, while Condorcet lets a majority of weak preferences win",
  ];
  for (const text of right) await page.getByText(text, { exact: true }).click();
  await expect(page.getByText("Right.")).toHaveCount(right.length);
  await page.getByLabel("Your explanation").fill(
    "RRF adds 1/(k + rank) from each list, so it uses ranks only and needs no calibration. k = 60 came from a pilot and is not critical. It beat Condorcet and the best single system on TREC, though CombMNZ edged it on LETOR.",
  );
  await page.getByRole("button", { name: "Check my reading" }).click();
  await expect(page.getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "What an expert takes away" })).toBeVisible();
});

test("the builder: the default system fails, the expert design wins three stars, and the plan downloads (EX-8)", async ({ page }) => {
  await page.goto("/build/card-support-assistant");
  const result = page.getByRole("complementary", { name: "How your system performs" });
  await expect(result.getByRole("img", { name: "0 of 3 stars" })).toBeVisible();
  for (const [stage, block] of [
    ["1. Documents", "Cleaned, with metadata"],
    ["2. Chunking", "By section heading"],
    ["3. Retrieval", "Hybrid with rank fusion"],
    ["4. Filter", "In force today, by product"],
    ["5. Reranker", "Cross-encoder on the top 30"],
    ["6. Model", "Mid-sized model"],
    ["7. Answer check", "Citation check, refuse if unsure"],
  ])
    await page.getByRole("group", { name: stage }).getByText(block).click();
  await expect(result.getByText("90%")).toBeVisible();
  await expect(result.getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download my build plan" }).click();
  expect((await download).suggestedFilename()).toBe("card-support-assistant-build-plan.md");
  await page.getByRole("group", { name: "6. Model" }).getByText("Largest model").click();
  await expect(result.getByRole("img", { name: "0 of 3 stars" }).first()).toBeVisible();
});

for (const path of ["/papers/reciprocal-rank-fusion", "/build/card-support-assistant"]) {
  test(`${path} meets WCAG 2.1 AA and fits a 360 px phone (EX-7, EX-8)`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect((await wcag(page)).violations).toEqual([]);
    expect(await overflow(page)).toBe(false);
  });
}

test("the GenAI expert track lists all six modules, each with its written lesson and drill (EX-6)", async ({ page }) => {
  await page.goto("/roadmap/genai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const title of ["Advanced retrieval", "Evaluation science", "Inference speed and cost", "Fine-tuning in depth", "Transformer internals", "LLM systems at scale"])
    await expect(track.getByRole("heading", { name: title, exact: true })).toBeVisible();
  for (const [lesson, drill] of [
    ["/stop/eval-statistics", "/drills/eval-gain-vanished"],
    ["/stop/llm-inference-performance", "/drills/context-upgrade-latency"],
    ["/stop/preference-tuning", "/drills/fine-tune-made-it-worse"],
    ["/stop/attention-mechanics", "/drills/whole-contract-prompts"],
    ["/stop/llm-gateway-routing", "/drills/provider-outage"],
  ]) {
    await expect(track.locator(`a[href="${lesson}"]`)).toBeVisible();
    await expect(track.locator(`a[href="${drill}"]`)).toBeVisible();
  }
});

test("an expert lesson says Expert in its header and meets WCAG 2.1 AA (EX-1)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/stop/eval-statistics");
  await expect(page.getByRole("heading", { level: 1, name: "Evaluation statistics: when a better score is real" })).toBeVisible();
  await expect(page.getByText(/^Expert · About/i).first()).toBeVisible();
  expect((await wcag(page)).violations).toEqual([]);
  expect(await overflow(page)).toBe(false);
});

test("expert lessons show their own videos and books (EX-15, BK-5)", async ({ page }) => {
  for (const [id, video, book] of [
    ["when-more-agents-help", "Should You Build Single Agents or Multi Agent Systems?", "Designing Multi-Agent Systems"],
    ["legacy-system-integration", "Strangler Pattern: The Migration Strategy Every Senior Developer Should Know", "Enterprise Integration Patterns"],
    ["differential-privacy-in-depth", "Differential Privacy - Simply Explained", "Hands-On Differential Privacy"],
  ]) {
    await page.goto(`/stop/${id}`);
    await expect(page.getByText(video).first()).toBeAttached();
    await expect(page.locator("#books").getByText(book).first()).toBeAttached();
  }
});

test("the AI Engineer expert track adds its own two modules after the six shared ones (EX-10)", async ({ page }) => {
  await page.goto("/roadmap/ai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const title of ["Advanced retrieval", "LLM systems at scale", "Production AI architecture", "AI cost engineering"])
    await expect(track.getByRole("heading", { name: title, exact: true })).toBeVisible();
  await expect(track.locator('a[href="/stop/ai-system-architecture"]')).toBeVisible();
  await expect(track.locator('a[href="/drills/agent-refunded-twice"]')).toBeVisible();
  await expect(track.locator('a[href="/stop/ai-unit-economics"]')).toBeVisible();
  await expect(track.locator('a[href="/drills/feature-cost-over-revenue"]')).toBeVisible();
  await expect(track.getByText("0 of 36 stars")).toBeVisible();
  // The GenAI roadmap does not show the AI Engineer-only modules.
  await page.goto("/roadmap/genai-engineer");
  await expect(page.getByRole("region", { name: "Expert track" }).getByRole("heading", { name: "AI cost engineering" })).toHaveCount(0);
});

test("the finished GenAI modules show all their expert lessons (EX-11)", async ({ page }) => {
  await page.goto("/roadmap/genai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const id of [
    "retrieval-scoring-internals",
    "embedding-models-in-depth",
    "rerankers-in-depth",
    "index-freshness-and-versioning",
    "retrieval-evaluation-in-depth",
    "eval-statistics",
    "judge-calibration",
    "eval-set-design",
    "online-experiments",
    "quantisation-in-depth",
    "serving-capacity-planning",
    "self-hosting-economics",
    "fine-tuning-data-quality",
    "distillation-in-depth",
    "reasoning-model-training",
    "attention-mechanics",
    "transformer-block-in-depth",
    "tokenisation-in-depth",
    "long-context-in-depth",
    "llm-gateway-routing",
    "multi-tenant-llm-platforms",
    "llm-observability-in-depth",
    "llm-incident-response",
  ])
    await expect(track.locator(`a[href="/stop/${id}"]`)).toBeVisible();
});

test("the AI Engineer modules show all their expert lessons (EX-11)", async ({ page }) => {
  await page.goto("/roadmap/ai-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const id of [
    "ai-system-architecture",
    "agent-workflows-durable",
    "ai-security-architecture",
    "ai-release-engineering",
    "ai-unit-economics",
    "capacity-and-pricing-plans",
    "ai-spend-forecasting",
  ])
    await expect(track.locator(`a[href="/stop/${id}"]`)).toBeVisible();
});

test("the Agentic AI expert track shows its five own modules and the two shared ones (EX-12)", async ({ page }) => {
  await page.goto("/roadmap/agentic-ai-expert");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const title of [
    "Planning and control loops",
    "Tools and MCP design",
    "Agent memory",
    "Evaluation science",
    "Agent evaluation",
    "Multi-agent coordination",
    "Production AI architecture",
  ])
    await expect(track.getByRole("heading", { name: title, exact: true })).toBeVisible();
  for (const id of [
    "agent-reliability-maths",
    "plan-graphs-and-search",
    "verifiers-and-self-correction",
    "agent-stopping-and-escalation",
    "tool-selection-at-scale",
    "tool-contracts",
    "code-as-tool-caller",
    "mcp-in-production",
    "memory-recall-scoring",
    "memory-extraction-updates",
    "context-compaction-in-depth",
    "memory-evaluation",
    "agent-run-statistics",
    "agent-test-environments",
    "failure-attribution",
    "simulated-users-in-depth",
    "when-more-agents-help",
    "shared-state-for-agents",
    "agent-voting-and-debate",
    "agents-across-organisations",
    "eval-statistics",
    "judge-calibration",
    "eval-set-design",
    "online-experiments",
    "ai-system-architecture",
    "agent-workflows-durable",
    "ai-security-architecture",
    "ai-release-engineering",
  ])
    await expect(track.locator(`a[href="/stop/${id}"]`)).toBeVisible();
  for (const id of [
    "migration-agent-false-done",
    "second-server-wrong-tools",
    "assistant-old-address",
    "eval-gain-vanished",
    "passed-on-old-work",
    "two-agents-one-booking",
    "agent-refunded-twice",
  ])
    await expect(track.locator(`a[href="/drills/${id}"]`)).toBeVisible();
  await expect(track.getByText("0 of 24 stars")).toBeVisible();
});

test("the false-done drill: name the cause, apply both fixes, win three stars (EX-12)", async ({ page }) => {
  await page.goto("/drills/migration-agent-false-done");
  await expect(page.getByRole("heading", { level: 1, name: "The migrations that were not done" })).toBeVisible();
  await page.getByText("The reviewer judges the agent's summary, never the test result").click();
  await page.getByText("Mark a repository done in code only when a fresh test run").click();
  await page.getByText("Make run_tests return a clear 'did not finish: not a pass' status").click();
  await page.getByRole("button", { name: "Run the system again" }).click();
  await expect(page.getByRole("heading", { name: "Fixed. The cause is gone and nothing else broke." })).toBeVisible();
  await expect(page.getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
});

for (const id of [
  "agent-reliability-maths",
  "plan-graphs-and-search",
  "verifiers-and-self-correction",
  "agent-stopping-and-escalation",
  "tool-selection-at-scale",
  "tool-contracts",
  "code-as-tool-caller",
  "mcp-in-production",
  "memory-recall-scoring",
  "memory-extraction-updates",
  "context-compaction-in-depth",
  "memory-evaluation",
  "agent-run-statistics",
  "agent-test-environments",
  "failure-attribution",
  "simulated-users-in-depth",
  "when-more-agents-help",
  "shared-state-for-agents",
  "agent-voting-and-debate",
  "agents-across-organisations",
]) {
  test(`/stop/${id} meets WCAG 2.1 AA and fits a 360 px phone (EX-12)`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/stop/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect((await wcag(page)).violations).toEqual([]);
    expect(await overflow(page)).toBe(false);
  });
}

const ML_EXPERT_LESSONS = [
  "optimisers-in-depth",
  "learning-rate-and-batch-size",
  "signal-flow-and-initialisation",
  "debugging-training-runs",
  "boosting-objective-maths",
  "histogram-boosting-internals",
  "categories-and-missing-values-in-boosting",
  "boosting-custom-objectives",
  "data-parallel-training-in-depth",
  "training-memory-in-depth",
  "input-pipelines-and-gpu-use",
  "fault-tolerant-training",
  "two-tower-retrieval-in-depth",
  "ranking-models-in-depth",
  "learning-from-biased-clicks",
  "exploration-and-feedback-loops",
  "causal-graphs-and-confounding",
  "propensity-weighting-in-depth",
  "natural-experiments",
  "uplift-modelling",
  "experiments-with-interference",
  "probabilistic-forecasting",
  "global-forecasting-models",
  "hierarchies-and-slow-sellers",
  "forecasts-in-production",
];

test("the ML Engineer expert track shows its six own modules and the three shared ones (EX-13)", async ({ page }) => {
  await page.goto("/roadmap/ml-engineer");
  const track = page.getByRole("region", { name: "Expert track" });
  for (const title of [
    "Optimisation and training dynamics",
    "Boosting in depth",
    "Evaluation science",
    "Training at scale",
    "Transformer internals",
    "Fine-tuning in depth",
    "Recommenders in depth",
    "Causal inference and experiments",
    "Forecasting in depth",
  ])
    await expect(track.getByRole("heading", { name: title, exact: true })).toBeVisible();
  for (const id of [
    ...ML_EXPERT_LESSONS,
    "eval-statistics",
    "judge-calibration",
    "eval-set-design",
    "online-experiments",
    "attention-mechanics",
    "transformer-block-in-depth",
    "tokenisation-in-depth",
    "long-context-in-depth",
    "preference-tuning",
    "fine-tuning-data-quality",
    "distillation-in-depth",
    "reasoning-model-training",
  ])
    await expect(track.locator(`a[href="/stop/${id}"]`)).toBeVisible();
  for (const id of [
    "loss-jumps-after-resume",
    "credit-model-missing-values",
    "eval-gain-vanished",
    "eight-gpus-twice-as-fast",
    "whole-contract-prompts",
    "fine-tune-made-it-worse",
    "click-model-overpredicts",
    "discount-that-paid-on-paper",
    "forecast-learned-empty-shelves",
  ])
    await expect(track.locator(`a[href="/drills/${id}"]`)).toBeVisible();
  await expect(track.getByText("0 of 30 stars")).toBeVisible();
});

test("the coupon drill: name the cause, apply both fixes, win three stars (EX-13)", async ({ page }) => {
  await page.goto("/drills/discount-that-paid-on-paper");
  await expect(page.getByRole("heading", { level: 1, name: "The coupon that paid for itself on paper" })).toBeVisible();
  await page.getByText("The report compares users of the coupon with non-users").click();
  await page.getByText("Report every campaign as coupon group against randomised holdout").click();
  await page.getByText("Stop coupons for likely buyers.").click();
  await page.getByRole("button", { name: "Run the system again" }).click();
  await expect(page.getByRole("heading", { name: "Fixed. The cause is gone and nothing else broke." })).toBeVisible();
  await expect(page.getByRole("img", { name: "3 of 3 stars" }).first()).toBeVisible();
});

for (const id of ML_EXPERT_LESSONS) {
  test(`/stop/${id} meets WCAG 2.1 AA and fits a 360 px phone (EX-13)`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/stop/${id}`);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect((await wcag(page)).violations).toEqual([]);
    expect(await overflow(page)).toBe(false);
  });
}
