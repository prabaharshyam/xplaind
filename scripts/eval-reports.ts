// npm run eval:reports
// VS-5: scores the 20 sample answers in scripts/evals/report-cases.json with the real report prompt and
// model (as /api/ai/voice/report does), checks that each stronger answer beats its weaker pair, and writes
// a review sheet (scripts/evals/out/report-review.html and .csv) for a person to mark each report fair or
// unfair. The target is under 10% marked unfair. Needs ANTHROPIC_API_KEY; about 20 main-model calls.
// Not part of `npm run check`: it costs money and the model's answers vary a little.
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { DEFAULT_MODEL } from "@/lib/ai/limits";
import { buildVoiceReport, voiceReportPrompt, type VoiceQuestion, type VoiceReport } from "@/lib/ai/voice-interview";
import { loadContent } from "@/lib/content/load";

type Case = { id: string; questionId: string; quality: "strong" | "weak"; answer: string };
const { cases } = JSON.parse(fs.readFileSync(path.resolve("scripts/evals/report-cases.json"), "utf8")) as { cases: Case[] };
const apiKey = process.env.ANTHROPIC_API_KEY;
if (!apiKey) {
  console.error("Set ANTHROPIC_API_KEY to run the report review.");
  process.exit(2);
}
const model = process.env.AI_MODEL?.trim() || DEFAULT_MODEL;
const client = new Anthropic({ apiKey, baseURL: process.env.EVAL_ANTHROPIC_BASE_URL ?? "https://api.anthropic.com", maxRetries: 2, timeout: 120_000 });
const { bundle } = loadContent(path.resolve("content"));
const bank = new Map(bundle.interview.map((x) => [x.data.id, x.data as VoiceQuestion]));

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const results: { c: Case; report: VoiceReport }[] = [];
for (const c of cases) {
  const q = bank.get(c.questionId);
  if (!q) throw new Error(`No interview question ${c.questionId}`);
  const items = [{ q, exchanges: [{ asked: "", answer: c.answer, seconds: 60 }] }];
  const prompt = voiceReportPrompt(items);
  const res = await client.beta.messages.create({
    model,
    max_tokens: 12_000,
    system: prompt.system,
    messages: prompt.messages,
    output_config: { effort: "low", format: betaZodOutputFormat(prompt.schema) },
  });
  const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  const report = buildVoiceReport(prompt.schema.parse(JSON.parse(text)), items);
  results.push({ c, report });
  console.log(`${c.id}: ${report.score}/100, ${report.verdict.label}`);
}

let failed = 0;
for (const strong of results.filter((r) => r.c.quality === "strong")) {
  const weak = results.find((r) => r.c.questionId === strong.c.questionId && r.c.quality === "weak");
  if (weak && weak.report.score >= strong.report.score) {
    failed++;
    console.log(`CHECK: ${weak.c.id} (${weak.report.score}) did not score below ${strong.c.id} (${strong.report.score})`);
  }
}

const out = path.resolve("scripts/evals/out");
fs.mkdirSync(out, { recursive: true });
const rows = results
  .map(({ c, report }) => {
    const q = report.questions[0];
    return `<tr><td>${c.id}<br><small>${c.quality}</small></td><td><b>${esc(q.question)}</b><p>${esc(c.answer)}</p></td><td><b>${report.score}/100 · ${esc(report.verdict.label)}</b><p>${esc(report.verdict.reason)}</p><p>Went well: ${esc(q.wentWell.join("; ") || "none")}</p><p>Missing: ${esc(q.gaps.join("; ") || "none")}</p></td><td>Fair / Unfair / Unsure<br><br>Note:</td></tr>`;
  })
  .join("\n");
fs.writeFileSync(
  path.join(out, "report-review.html"),
  `<!doctype html><meta charset="utf-8"><title>Report review</title><style>body{font:14px system-ui;margin:24px}td{border:1px solid #ccc;padding:8px;vertical-align:top}table{border-collapse:collapse}</style><h1>AI interview report review (VS-5)</h1><p>Model ${esc(model)}, ${new Date().toISOString().slice(0, 10)}. Mark each report Fair, Unfair or Unsure. Target: under 10% unfair.</p><table>${rows}</table>`,
);
fs.writeFileSync(path.join(out, "report-review.csv"), ["case,quality,score,verdict,fair (yes/no/unsure),note", ...results.map(({ c, report }) => `${c.id},${c.quality},${report.score},${report.verdict.label},,`)].join("\n"));
console.log(`\nReview sheet: scripts/evals/out/report-review.html (and .csv). Pairs out of order: ${failed} of ${results.length / 2}.`);
process.exit(failed ? 1 : 0);
