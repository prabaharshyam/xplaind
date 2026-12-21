// EX-8: the builder's simulation. One option per slot; quality, latency and cost add up from the options'
// effects, an option missing what it needs loses its quality effect, and boosts add when both are chosen.
// The numbers are typical, not measured: the page says so. Pure.
import type { BuilderMission } from "@/lib/content/schema";

export type Choices = Record<string, string>;
export type Simulated = { quality: number; latency_ms: number; cost: number; warnings: string[] };

/** The first option of every slot: where a mission starts. */
export const defaultChoices = (m: Pick<BuilderMission, "slots">): Choices => Object.fromEntries(m.slots.map((s) => [s.id, s.options[0].id]));

export function simulate(m: Pick<BuilderMission, "base" | "slots">, choices: Choices): Simulated {
  const chosen = m.slots.map((s) => s.options.find((o) => o.id === choices[s.id]) ?? s.options[0]);
  const ids = new Set(chosen.map((o) => o.id));
  const label = new Map(m.slots.flatMap((s) => s.options.map((o) => [o.id, o.label] as const)));
  let quality = m.base.quality;
  let latency = m.base.latency_ms;
  let cost = m.base.cost;
  const warnings: string[] = [];
  for (const o of chosen) {
    latency += o.latency_ms;
    cost += o.cost;
    const missing = o.needs.filter((n) => !ids.has(n));
    if (missing.length) warnings.push(`${o.label} needs ${missing.map((n) => label.get(n) ?? n).join(" and ")}, so it adds no quality here.`);
    else quality += o.quality;
    for (const b of o.boosts) if (ids.has(b.with)) quality += b.quality;
  }
  const round = (n: number, d: number) => Math.round(n * 10 ** d) / 10 ** d;
  return { quality: round(Math.min(100, Math.max(0, quality)), 0), latency_ms: round(Math.max(0, latency), 0), cost: round(Math.max(0, cost), 2), warnings };
}

/** Stars, 0 to 3: every limit met; then better quality; then lower cost too. */
export function missionStars(m: Pick<BuilderMission, "limits" | "better">, r: Pick<Simulated, "quality" | "latency_ms" | "cost">): number {
  const meets = r.quality >= m.limits.quality && r.latency_ms <= m.limits.latency_ms && r.cost <= m.limits.cost;
  if (!meets) return 0;
  if (r.quality < m.better.quality) return 1;
  return r.cost <= m.better.cost ? 3 : 2;
}

/** The best stars any combination reaches, for the validator: a mission must be winnable. */
export function bestStars(m: Pick<BuilderMission, "base" | "slots" | "limits" | "better">): number {
  let best = 0;
  const walk = (i: number, picked: Choices) => {
    if (best === 3) return;
    if (i === m.slots.length) {
      best = Math.max(best, missionStars(m, simulate(m, picked)));
      return;
    }
    for (const o of m.slots[i].options) walk(i + 1, { ...picked, [m.slots[i].id]: o.id });
  };
  walk(0, {});
  return best;
}

/**
 * The learner's design as a README to start the real build from: the blocks chosen, the simulated numbers
 * against the targets, and the steps to build and measure it for real. Pure.
 */
export function buildPlan(m: Pick<BuilderMission, "title" | "slots" | "limits" | "better">, choices: Choices, r: Simulated): string {
  const rows = m.slots.map((s) => {
    const o = s.options.find((x) => x.id === choices[s.id]) ?? s.options[0];
    return `| ${s.title} | ${o.label} | ${o.note} |`;
  });
  return [
    `# ${m.title}`,
    "",
    "Designed on Xplaind's builder. The numbers below are a simulation with typical values, not measurements: build it and measure it on your own evaluation set.",
    "",
    "## The design",
    "",
    "| Stage | Block | Why |",
    "| --- | --- | --- |",
    ...rows,
    "",
    "## Targets and the simulated result",
    "",
    "| Measure | Target | Simulated |",
    "| --- | --- | --- |",
    `| Quality (answers right) | at least ${m.limits.quality}% (${m.better.quality}% for better) | ${r.quality}% |`,
    `| Latency per answer | under ${m.limits.latency_ms} ms | ${r.latency_ms} ms |`,
    `| Cost per 1,000 questions | under $${m.limits.cost} ($${m.better.cost} for better) | $${r.cost.toFixed(2)} |`,
    "",
    "## Build it",
    "",
    "1. Collect 50 to 200 real questions with checked answers: your evaluation set. Nothing else matters until it exists.",
    "2. Build the stages above one at a time, starting from the documents, and measure quality, latency and cost after each one.",
    "3. Log every retrieval (the chunks found and their scores) so you can see which stage lost an answer.",
    "4. Keep the change only if your evaluation set says it helped. Write down each result.",
    "",
    "Run it for free in Google Colab (colab.research.google.com) or a GitHub Codespace on your own account.",
    "",
  ].join("\n");
}
