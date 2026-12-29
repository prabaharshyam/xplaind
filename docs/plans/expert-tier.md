# Expert tier, labs, drills, paper club and the project builder (EX)

Written 2026-12-21 at the owner's request. The owner's analysis: "To get started with AI this is fine, but to gain deep knowledge this app will not be the right one. Our app should create experts." Decisions on 21 Dec: all ten roles, one at a time; AI system design depth allowed (FOCUS-1 amended); expert lessons free with an account; AI review is Pro with daily limits so AI never runs at a loss; translations and explainer videos after the pilot; gamification allowed ("ignore the rules": missions, stars, levels); labs, drills, papers and the builder are part of the expert pilot.

## Why the current roadmaps stop short

- The level ladder ends at P3, "explain trade-offs in an interview": job-ready, not expert.
- One lesson covers a whole field (trees and boosting, CNNs, transformers) in about 3,100 words.
- Our own reading time per role is 5 to 24 hours; the rest of each roadmap's months is outside courses.
- Practice is recall (three multiple-choice questions, flashcards, a small code task). Experts are made by building, debugging, reading primary sources and getting feedback.

## Shape

**No new level ids.** `LEVEL_IDS` drives the placement test, the GenAI level pages and the prep plan, so the ladder stays B1 to P3. Expert lessons sit in `content/stops/P3/` with `tier: expert`, and show as "Expert" wherever a lesson's level is shown.

**An expert track per role.** A goal file gains `expert:`, a list of modules after its stages. Each module has 4 to 8 lessons on one subject and ends with practice:

| Piece | What the learner does | Where it runs | Cost to us |
| --- | --- | --- | --- |
| Lab (`content/labs/`) | Hits a measured target in Python (for example recall@5 from 0.62 to 0.85) | The browser (Pyodide, as the playground) | Nothing |
| Drill (`content/drills/`) | Investigates a broken system from logs, traces, configs and metrics, names the root cause, picks the fixes, sees the system run again | The browser (a pure engine over a content file) | Nothing |
| Paper (`content/papers/`) | Reads a primary source with a guide, answers section questions, explains the idea in their own words | The browser; free marking by key points | Nothing; Pro AI feedback |
| Builder mission (`content/builder/`) | Picks one block for each stage of a pipeline so the system meets targets for quality, latency and cost; downloads a build plan | The browser (simulation from typical values, labelled as such) | Nothing; the learner's own free Codespaces or Colab hours for the real build |
| AI review | Feedback on an explanation, a drill write-up or a lab | Server, fast model | Pro only, daily limit (kind `practice`) |

**Gamification.** Each lab, drill, paper and mission gives 1 to 3 stars against its targets; a module is complete with every piece at one star or more; the role's expert track shows stars won out of stars possible. Stars are kept on the device (`xplaind.practice.v1`) like lesson parts; syncing them to the account is a later step with its own table and row-level security test.

**Expert lesson format.** The deep lesson rules, plus three required sections: "Under the hood" (the maths or the mechanism), "How it fails in production", and "Original sources" (papers, specifications, official docs). The validator enforces them when `tier: expert`.

## Modules per role (first draft, the order they are built in)

1. **Generative AI & LLM Engineer (pilot):** advanced retrieval; evaluation science; inference speed and cost; fine-tuning in depth; transformer internals; LLM systems at scale.
2. **AI Engineer:** shares the GenAI modules, plus production AI architecture and cost engineering.
3. **Agentic AI Expert:** planning and control loops; tool and MCP design; memory; multi-agent coordination; agent evaluation; long-running and durable agents; sandboxing.
4. **Machine Learning Engineer:** optimisation and training dynamics; boosting in depth; training at scale; recommenders in depth; causal inference and experiments; forecasting in depth.
5. **MLOps Engineer:** GPU serving and autoscaling; training infrastructure; CI/CD for models; drift statistics; feature stores; ML FinOps; platform design.
6. **AI Security Engineer:** LLM threat modelling; prompt injection in depth; red-team method; model supply chain; privacy attacks; agent security.
7. **Forward Deployed Engineer:** discovery and scoping; enterprise integration; private-cloud deploys; evaluation-driven delivery; incidents and stakeholders.
8. **AI Product Manager:** metrics for probabilistic products; evaluation-first specs; AI unit economics and pricing; build, buy or which model; AI UX patterns; launch reviews.
9. **AI Governance Specialist:** EU AI Act in depth; ISO 42001; NIST AI RMF in practice; model risk management; audits and impact assessments; incident reporting; India's DPDP Act.
10. **AI Automation Specialist:** workflow architecture; error handling and idempotency; integrations at scale; agents inside automations; ROI measurement; governing citizen automations.

Non-coding roles (8 to 10) get drills on documents (a flawed spec, a non-compliant model card, a risky automation) and builder missions on process blocks instead of code.

## Batches (one pull request and one production build each)

1. **Engines and the first GenAI module (built 21 Dec, pull request 285).** Schemas, validator rules, the drill and lab engines and pages, device stars, the expert track on the roadmap, the `practice` AI kind with limits, module 1 "Advanced retrieval" with its drill and lab. (EX-1 to EX-6)
2. **Paper club and the builder (built 21 Dec).** The guided paper reader with Pro feedback; the builder as a stage-by-stage pipeline with simulated numbers and a downloadable build plan. (EX-7, EX-8)
3. **GenAI modules 2 to 6 (first pass built 21 Dec, EX-9).** The first lesson, checks and a drill per module, and a statistics lab for evaluation.
4. **AI Engineer modules (EX-10, 21 Dec, pull request 290).** Production AI architecture and AI cost engineering, first lesson and drill each.
5. **Every remaining GenAI and AI Engineer lesson (EX-11, done 21 Dec, pull requests 292, 293 and 295).** 32 expert lessons in all, each with three checks. Two planned lessons were renamed so they did not repeat others: `ai-observability-practice` became `ai-release-engineering` and `ai-cost-observability` became `ai-spend-forecasting`.
6. **Roles 3 to 10**, one batch per role, in the order above. **Agentic AI is written** (EX-12, 22 Dec; pull request 297); see "Agentic AI: the agreed modules" below. **ML Engineer is live** (EX-13, 22 Dec; pull request 298); see "ML Engineer: the modules" below. **The last six roles are live** (EX-14, 22 Dec, pull request 299); see "The last six roles: the modules" below. With them, all ten roadmaps have an expert track.
7. **After the pilot:** translations and explainer videos for expert lessons; stars in the account.

## Cost

Engines run in the browser: no new Vercel functions except the AI review route, no new service. AI review uses the fast model with a Pro daily limit of 10 and the existing monthly cap; a free account gets two tries, like the other AI helpers. Lesson writing is done in sessions, not at run time. Translations (four per lesson) and videos (OpenAI narration) are the expensive part, and wait for the owner after the pilot.

## Status on 22 Dec

| Track | Modules | Expert lessons | Practice |
| --- | --- | --- | --- |
| Generative AI & LLM Engineer | 6 (advanced retrieval, evaluation science, inference speed and cost, fine-tuning in depth, transformer internals, LLM systems at scale) | 25, all written | 6 drills, 2 labs, 1 paper, 1 builder mission |
| AI Engineer | the 6 above, plus production AI architecture and AI cost engineering | 32, all written | the above plus 2 drills |
| Agentic AI Engineer | planning and control loops, tools and MCP design, agent memory, agent evaluation, multi-agent coordination, plus the shared evaluation science and production AI architecture | 28 (20 new), all written | 7 drills (5 new), 1 lab |
| Machine Learning Engineer | training dynamics, boosting, training at scale, recommenders, causal inference and experiments, forecasting, plus the shared evaluation science, transformer internals and fine-tuning in depth | 37 (25 new), all written (EX-13) | 9 drills (6 new), 1 lab |
| MLOps Engineer | CI/CD for models, Drift statistics, Feature stores in depth, GPU platforms and ML FinOps, plus the shared Evaluation science, Inference speed and cost, Training at scale, LLM systems at scale | 32 (16 new), all written (EX-14) | 8 drills (4 new), 1 lab |
| AI Security Engineer | Threat modelling and injection in depth, Red-team method, Model supply chain in depth, Privacy attacks and defences, Agent security in depth, plus the shared Production AI architecture | 24 (20 new), all written (EX-14) | 6 drills (5 new) |
| Forward Deployed Engineer (FDE) | Discovery and scoping in depth, Enterprise integration in depth, Private cloud deploys, Evaluation-driven delivery, plus the shared Advanced retrieval, Evaluation science, Production AI architecture | 29 (16 new), all written (EX-14) | 7 drills (4 new), 2 labs, 1 paper, 1 builder mission |
| AI Product Manager | Build, buy or which model, AI UX patterns in depth, Launch reviews and life after launch, plus the shared Metrics for probabilistic products, Evaluation-first specs, AI cost engineering | 22 (11 new), all written (EX-14) | 6 drills (3 new) |
| AI Governance & Compliance Specialist | The EU AI Act in depth, AI management systems, Model risk in depth, Audits and impact assessments, Incidents and data law | 20, all written (EX-14) | 5 drills |
| AI Automation Specialist | Workflow architecture in depth, Integrations at scale, Agents inside automations, Return and governance in depth | 16, all written (EX-14) | 4 drills |

Still thin: GenAI modules 2 to 6 have one drill each and only evaluation science has a lab; only advanced retrieval has a paper and a builder mission. Adding labs, papers and missions there is open work, lower priority than new roles.

## Playbook: building a role's expert modules

What worked for the GenAI and AI Engineer tracks, in order. One pull request per one or two modules keeps production builds down (CO rules).

1. **Plan the modules first, against what exists.** List the role's modules from "Modules per role" above, then search `content/stops/P3/` for expert lessons that already cover a planned topic (`grep -l "tier: expert" content/stops/P3/*.mdx`). Reuse a whole existing module by copying its entry into the role's goal file (the AI Engineer goal repeats the six GenAI modules this way) instead of writing a near copy. Check the role's own roadmap stages too, so an expert lesson goes deeper than a lesson the learner already had, rather than repeating it.
2. **Add the modules to the goal file.** `expert:` in `content/goals/<role>.yaml`, each module with `id`, `title`, `summary`, `lessons` (4 to 8 ids, may name lessons not yet written), and `drills`, `labs`, `papers`, `missions` (each listed id must exist). Edit YAML with an editor or `sed`, never with a script that opens the file for writing before reading it (gotcha, 21 Dec).
3. **Write a drill per module** in `content/drills/<id>.yaml` (copy `agent-refunded-twice.yaml`): `paths` lists roadmap ids from `content/goals/`; `lessons` names lessons that exist; exactly one correct cause; at least one needed fix, and no needed fix marked harmful; unique ids inside the file; result fields up to 40 characters; cause text up to 200; `reviewed_on` not in the future. A drill, lab, paper or mission that no module lists fails validation, so add it to the goal file in the same change.
4. **Write each lesson** in `content/stops/P3/<id>.mdx` (copy a recent one such as `ai-release-engineering.mdx`): `tier: expert`, `level: P3`, `format: deep`, a `theme` from `src/lib/themes.ts`, a `primary_resource` and `alternates` that exist in `content/resources/`, one or two YouTube `videos` on the lesson's exact topic and one or two `books` that fit it (EX-15, BK-5; a test fails without them), 2 or more `key_terms` from `content/glossary/`. Body: 1000 to 3000 words; the sections What it is, How it works, Under the hood, A worked example, How it fails in production, Common mistakes, Original sources, Practice; one `flow` diagram (one note per node: a node cannot carry two different notes) and one table; 6 to 10 flashcards; an exercise with answers; `answer` at most 200 characters; `explain_in_interview.follow_up_answer` at most 60 words. Mark it `drafted_with_ai: true`, `reviewed_by: "Pending owner review"`.
5. **Compute every number before writing it.** Run each worked example and exercise in Python first and paste the results. Mistakes caught this way on 21 Dec: an eval interval, a context size, a blended accuracy, a wrong answer key on a check question. Prices are illustrative and must say so, with a reminder to check current prices and their date (RM-6).
6. **Three checks per lesson** in `content/questions/checks/<lesson-id>-1..3.yaml`, listed in the lesson's `check.question_ids`. Make at least one a calculation, and recompute its answer key.
7. **Validate after every lesson:** `npm run content:validate`.
8. **Per pull request:** add the lesson ids to an e2e test in `e2e/expert.spec.ts` (the EX-11 tests list them per roadmap); update the PRD row, `docs/decisions.md` and the handover (Last updated, sections 8, 12, 13); run `npm run check`, `npm run build`, then `CI=1 PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test e2e/expert.spec.ts --trace off` against the build; scan with gitleaks; open the pull request **before** the first push (otherwise the preview is skipped); merge only when the owner says so.

## Agentic AI: what already existed

Planned modules (above): planning and control loops; tool and MCP design; memory; multi-agent coordination; agent evaluation; long-running and durable agents; sandboxing.

What already exists, so it is not written twice:

| Planned topic | Existing expert lesson to reuse or build on | Existing roadmap lesson the expert one must go beyond |
| --- | --- | --- |
| Long-running and durable agents | `agent-workflows-durable` (durable execution, signals, sagas) | `long-running-agent-harnesses`, `queues-async-work` |
| Sandboxing and agent security | `ai-security-architecture` (trust boundaries, lethal trifecta, quarantine) | `agent-permissions-sandboxing`, `prompt-injection`, `guardrails` |
| Agent evaluation | `eval-statistics`, `judge-calibration`, `eval-set-design`, `online-experiments` | `evaluating-agents`, `evals-test-sets` |
| Observability and incidents | `llm-observability-in-depth`, `llm-incident-response` | `agent-logs`, `agent-failures`, `agent-budgets-kill-switches` |
| Releases | `ai-release-engineering` | `deploy-and-monitor` |
| Planning, tools and MCP, memory, multi-agent | none yet | `agent-loop`, `planning-reflection`, `agent-tool-design`, `mcp-servers-clients`, `agent-memory`, `multi-agent-systems`, `agent-sdks-subagents` |

## Agentic AI: the agreed modules (owner, 22 Dec: "Build them")

Built in this order, one or two modules per pull request, each with 4 lessons, 12 checks and a drill. Evaluation science and Production AI architecture are shared from the first pull request.

| Module | Lessons (what each adds beyond the roadmap) | Drill | Status |
| --- | --- | --- | --- |
| 1. Planning and control loops | `agent-reliability-maths`, `plan-graphs-and-search`, `verifiers-and-self-correction`, `agent-stopping-and-escalation` | `migration-agent-false-done` | Written 22 Dec (EX-12) |
| 2. Tools and MCP design | Choosing among hundreds of tools (search recall, wrong-choice matrix); tool contracts that survive changes; agents that call tools through code; running MCP for many teams (sign-in, gateways, limits, logs): `tool-selection-at-scale`, `tool-contracts`, `code-as-tool-caller`, `mcp-in-production` | `second-server-wrong-tools` | Written 22 Dec (EX-12) |
| 3. Agent memory | Scoring what to recall; extracting and updating facts that change; what compaction loses; measuring memory and deletion: `memory-recall-scoring`, `memory-extraction-updates`, `context-compaction-in-depth`, `memory-evaluation` | `assistant-old-address` | Written 22 Dec (EX-12) |
| 4. Agent evaluation | Statistics for repeated runs; test environments an agent cannot game; finding the step that broke a run; simulated users you can trust: `agent-run-statistics`, `agent-test-environments`, `failure-attribution`, `simulated-users-in-depth` | `passed-on-old-work` | Written 22 Dec (EX-12) |
| 5. Multi-agent coordination | When more agents pay off; shared state without lost updates; voting and debate; agents across companies (A2A, identity, delegation): `when-more-agents-help`, `shared-state-for-agents`, `agent-voting-and-debate`, `agents-across-organisations` | `two-agents-one-booking` | Written 22 Dec (EX-12) |

## ML Engineer: the modules (EX-13, 22 Dec)

| Module | Lessons | Goes beyond | Drill |
| --- | --- | --- | --- |
| 1. Optimisation and training dynamics | `optimisers-in-depth`, `learning-rate-and-batch-size`, `signal-flow-and-initialisation`, `debugging-training-runs` | `neural-networks`, `pytorch-basics` | `loss-jumps-after-resume` |
| 2. Boosting in depth | `boosting-objective-maths`, `histogram-boosting-internals`, `categories-and-missing-values-in-boosting`, `boosting-custom-objectives` | `trees-boosting` | `credit-model-missing-values` |
| 3. Training at scale | `data-parallel-training-in-depth`, `training-memory-in-depth`, `input-pipelines-and-gpu-use`, `fault-tolerant-training` | `running-models-on-many-gpus` | `eight-gpus-twice-as-fast` |
| 4. Recommenders in depth | `two-tower-retrieval-in-depth`, `ranking-models-in-depth`, `learning-from-biased-clicks`, `exploration-and-feedback-loops` | `ranking-recommendation-systems` | `click-model-overpredicts` |
| 5. Causal inference and experiments | `causal-graphs-and-confounding`, `propensity-weighting-in-depth`, `natural-experiments`, `uplift-modelling`, `experiments-with-interference` | `statistics-for-ml`, `online-experiments` | `discount-that-paid-on-paper` |
| 6. Forecasting in depth | `probabilistic-forecasting`, `global-forecasting-models`, `hierarchies-and-slow-sellers`, `forecasts-in-production` | `time-series-forecasting` | `forecast-learned-empty-shelves` |

For MLOps, which is next in the order, `input-pipelines-and-gpu-use`, `training-memory-in-depth` and `fault-tolerant-training` already cover much of "training infrastructure", so consider sharing the training at scale module.

## The last six roles: the modules (EX-14, 22 Dec)

The owner said "complete the remaining lessons". 27 own modules, 105 lessons, 315 checks, 27 drills, in the agreed order of roles.

**MLOps Engineer** (shared: `evaluation-science`, `inference-speed-cost`, `training-at-scale`, `llm-systems-at-scale`)

| Module | Lessons | Drill |
| --- | --- | --- |
| CI/CD for models | `model-test-suites`, `model-promotion-gates`, `progressive-model-rollouts`, `retraining-policies` | `gate-passed-worse-model` |
| Drift statistics | `drift-tests-in-depth`, `drift-in-text-and-embeddings`, `estimating-quality-without-labels`, `monitoring-alerts-that-hold` | `drift-at-two-in-the-morning` |
| Feature stores in depth | `point-in-time-features`, `online-offline-consistency`, `streaming-features`, `feature-platform-operations` | `feature-from-the-future` |
| GPU platforms and ML FinOps | `gpu-autoscaling-in-depth`, `gpu-sharing-and-scheduling`, `ml-finops`, `ml-platform-design` | `idle-gpus-full-queue` |

**AI Security Engineer** (shared: `production-ai-architecture`)

| Module | Lessons | Drill |
| --- | --- | --- |
| Threat modelling and injection in depth | `ai-attack-trees`, `injection-detection-in-depth`, `information-flow-control`, `exfiltration-and-egress` | `summary-that-phoned-home` |
| Red-team method | `attack-success-statistics`, `automated-red-teaming`, `red-team-scope-and-findings`, `guardrail-tuning` | `red-team-says-zero` |
| Model supply chain in depth | `model-file-security`, `signing-and-provenance`, `poisoning-and-backdoors-in-depth`, `third-party-model-and-tool-risk` | `model-changed-overnight` |
| Privacy attacks and defences | `membership-inference-in-depth`, `differential-privacy-in-depth`, `memorisation-and-extraction`, `embedding-and-model-theft` | `private-model-that-remembered` |
| Agent security in depth | `agent-credentials-in-depth`, `sandboxes-in-depth`, `detecting-hijacked-agents`, `agent-containment-and-forensics` | `agent-used-old-token` |

**Forward Deployed Engineer (FDE)** (shared: `advanced-retrieval`, `evaluation-science`, `production-ai-architecture`)

| Module | Lessons | Drill |
| --- | --- | --- |
| Discovery and scoping in depth | `process-mining-for-discovery`, `value-models-with-ranges`, `estimating-uncertain-work`, `statistical-acceptance-tests` | `pilot-passed-client-refused` |
| Enterprise integration in depth | `change-data-capture-in-depth`, `acting-as-the-user-across-systems`, `legacy-system-integration`, `testing-and-cutover` | `orders-missing-after-cutover` |
| Private cloud deploys | `customer-cloud-architectures`, `air-gapped-releases`, `one-codebase-many-customers`, `supporting-systems-you-cannot-see` | `works-here-not-there` |
| Evaluation-driven delivery | `golden-sets-with-experts`, `weekly-error-analysis`, `customer-incidents-in-depth`, `adoption-and-renewal` | `accuracy-up-users-leaving` |

**AI Product Manager** (shared: `metrics-for-probabilistic-products`, `evaluation-first-specs`, `ai-cost-engineering`)

| Module | Lessons | Drill |
| --- | --- | --- |
| Build, buy or which model | `choosing-models-as-a-pm`, `vendor-and-model-lock-in`, `build-or-buy-as-staged-bets`, `roadmaps-when-models-change` | `cheaper-model-costlier-feature` |
| AI UX patterns in depth | `confidence-and-citations-in-depth`, `correction-and-undo`, `waiting-and-streaming`, `delegating-to-agents` | `users-accept-everything` |
| Launch reviews and life after launch | `ai-launch-reviews`, `staged-launches`, `post-launch-quality-loop` | `launch-review-missing-evidence` |

**AI Governance & Compliance Specialist** (nothing shared)

| Module | Lessons | Drill |
| --- | --- | --- |
| The EU AI Act in depth | `ai-act-scope-and-roles`, `ai-act-risk-classes`, `ai-act-high-risk-duties`, `ai-act-general-purpose-and-transparency` | `chatbot-became-high-risk` |
| AI management systems | `iso-42001-in-depth`, `nist-ai-rmf-in-practice`, `one-control-set`, `ai-inventory-and-tiering` | `audit-finding-no-owner` |
| Model risk in depth | `model-risk-management-in-depth`, `independent-validation`, `fairness-testing-in-depth`, `risk-limits-and-monitoring` | `fair-on-average` |
| Audits and impact assessments | `ai-impact-assessments`, `auditing-ai-systems`, `documentation-that-holds-up`, `assessing-ai-vendors` | `model-card-that-misled` |
| Incidents and data law | `serious-incident-reporting`, `dpdp-act-in-depth`, `personal-data-in-models`, `automated-decisions-and-explanations` | `deadline-already-running` |

**AI Automation Specialist** (nothing shared)

| Module | Lessons | Drill |
| --- | --- | --- |
| Workflow architecture in depth | `workflow-states-and-patterns`, `idempotency-in-depth`, `recovery-and-reconciliation`, `changing-live-workflows` | `invoices-paid-twice` |
| Integrations at scale | `rate-limits-and-backfills`, `webhooks-in-production`, `matching-and-master-records`, `running-n8n-at-scale` | `half-the-orders-missing` |
| Agents inside automations | `rules-model-or-agent`, `confidence-and-review-queues`, `extraction-accuracy-in-depth`, `safe-ai-steps-in-workflows` | `vendor-changed-its-bank` |
| Return and governance in depth | `roi-measurement-in-depth`, `automation-portfolios`, `governing-citizen-automations`, `finding-silent-failures` | `automation-owner-left` |

Facts in the governance, security and n8n lessons that will age, with what was read on 22 Dec 2026:

- **EU AI Act:** Regulation (EU) 2024/1689 as amended by Regulation (EU) 2026/1744. Dates from the Commission's AI Act Service Desk: bans since 2 Feb 2025, general application 2 Aug 2026, Annex III high-risk 2 Dec 2027, Annex I 2 Aug 2028. The Commission's guidelines on high-risk classification were still a draft, and no final guidance on Article 73 was found.
- **NIST:** AI RMF 1.0 is the published version; a draft of version 2.0 was open for comments until 8 Feb 2027.
- **Banks:** the US guidance SR 26-2 (17 Apr 2026) replaced SR 11-7; the Reserve Bank of India published its final model risk guidance on 3 Dec 2026, without a start date.
- **India's DPDP Act:** the main duties start on 13 May 2027 under the Rules of 13 Nov 2025; no list of significant data fiduciaries was found.
- **ISO/IEC 42001** is a paid text; the lesson uses its published structure only.
- **n8n** defaults (10 runs per worker, 336 hours, 10,000 executions, 30 seconds) come from its documentation.

The roadmap lessons `ai-risk-frameworks` and `agent-accountability` were brought up to date with the Reserve Bank's final guidance on 22 Dec (CQ-8).
