# Explainer videos for the 182 expert lessons: the batch plan

Written 25 Dec 2026. The owner asked for the new lessons' videos "batch by batch", inside the 5-hour and weekly usage limits. On 24 Dec (19:43 UTC) he asked for all of them: finish each batch, put it live and go on to the next without waiting for him; if the OpenAI voice credit runs out, use the best free voice and note which lessons have it; and nothing may cost him Vercel processing.

## Where each batch stands

One session writes the scripts in the plan's order and another voices, renders and publishes them. The writer marks a batch here when it starts it, so the same batch is never written twice.

| Batch | Scripts |
| --- | --- |
| 1 | live |
| 2 | live (25 Dec) |
| 3 | live (25 Dec) |
| 4 | live (26 Dec) |
| 5 | live (26 Dec) |
| 6 | live (26 Dec) |
| 7 | live (26 Dec) |
| 8 | live (26 Dec) |
| 9 | live (26 Dec) |
| 10 | live (26 Dec) |
| 11 | live (26 Dec) |
| 12 | live (26 Dec) |
| 13 | live (26 Dec) |
| 14 | live (26 Dec) |
| 15 | written in the making session (26 Dec); live |
| 16 | written in the making session (26 Dec); live |
| 17 | written in the making session (26 Dec); live |
| 18 | written in the making session (26 Dec); live |
| 19 | written in the making session (26 Dec); live |
| 20 | written in the making session (26 Dec); uploaded |
| 21 | written in the making session (26 Dec); half uploaded, rendering |
| 22 | written in the making session (26 Dec); voiced, rendering |
| 23 | written in the making session (26 Dec); voiced, queued |
| 24 | written in the making session (26 Dec); voiced, queued |

progress.md has the state of each video.

## How the batches are sized

- **Batch 1 is four lessons on purpose.** It set the teaching style. It is one whole module, Evaluation science, which sits on seven roadmaps, more than any other module, with two of its lessons on the AI Product Manager's too.
- **From batch 2, two modules a batch, 7 to 9 lessons** (4 in the last). Writing and checking is what uses his limits. Voicing and rendering run mostly unattended, up to about 20 minutes of rendering a video. This is a judgment, since his usage meter can't be read from a task: if batch 2 uses more than about half a 5-hour window, go back to one module a batch.
- **Order:** the roadmaps in their own order, module by module, each lesson once. A module is never split, so each batch finishes something a learner can work through.
- One pull request and one production build per batch (CO rules).

## The batches

| Batch | For | Modules and lessons | Lessons |
| --- | --- | --- | --- |
| 1 | 7 of 11 roadmaps | **Evaluation science:** eval-statistics, judge-calibration, eval-set-design, online-experiments | 4 |
| 2 | AI Engineer | **Advanced retrieval:** retrieval-scoring-internals, embedding-models-in-depth, rerankers-in-depth, index-freshness-and-versioning, retrieval-evaluation-in-depth<br>**Inference speed and cost:** llm-inference-performance, quantisation-in-depth, serving-capacity-planning, self-hosting-economics | 9 |
| 3 | AI Engineer | **Fine-tuning in depth:** preference-tuning, fine-tuning-data-quality, distillation-in-depth, reasoning-model-training<br>**Transformer internals:** attention-mechanics, transformer-block-in-depth, tokenisation-in-depth, long-context-in-depth | 8 |
| 4 | AI Engineer | **LLM systems at scale:** llm-gateway-routing, multi-tenant-llm-platforms, llm-observability-in-depth, llm-incident-response<br>**Production AI architecture:** ai-system-architecture, agent-workflows-durable, ai-security-architecture, ai-release-engineering | 8 |
| 5 | AI Engineer and Forward Deployed Engineer (FDE) | **AI cost engineering:** ai-unit-economics, capacity-and-pricing-plans, ai-spend-forecasting<br>**Discovery and scoping in depth:** process-mining-for-discovery, value-models-with-ranges, estimating-uncertain-work, statistical-acceptance-tests | 7 |
| 6 | Forward Deployed Engineer (FDE) | **Enterprise integration in depth:** change-data-capture-in-depth, acting-as-the-user-across-systems, legacy-system-integration, testing-and-cutover<br>**Private cloud deploys:** customer-cloud-architectures, air-gapped-releases, one-codebase-many-customers, supporting-systems-you-cannot-see | 8 |
| 7 | Forward Deployed Engineer (FDE) and AI Product Manager | **Evaluation-driven delivery:** golden-sets-with-experts, weekly-error-analysis, customer-incidents-in-depth, adoption-and-renewal<br>**Metrics for probabilistic products:** ai-metric-trees, cost-of-errors-and-thresholds, measuring-trust-and-reliance | 7 |
| 8 | AI Product Manager | **Evaluation-first specs:** writing-eval-first-specs, rubrics-and-error-taxonomies, quality-bars-and-launch-thresholds<br>**Build, buy or which model:** choosing-models-as-a-pm, vendor-and-model-lock-in, build-or-buy-as-staged-bets, roadmaps-when-models-change | 7 |
| 9 | AI Product Manager | **AI UX patterns in depth:** confidence-and-citations-in-depth, correction-and-undo, waiting-and-streaming, delegating-to-agents<br>**Launch reviews and life after launch:** ai-launch-reviews, staged-launches, post-launch-quality-loop | 7 |
| 10 | Agentic AI Engineer | **Planning and control loops:** agent-reliability-maths, plan-graphs-and-search, verifiers-and-self-correction, agent-stopping-and-escalation<br>**Tools and MCP design:** tool-selection-at-scale, tool-contracts, code-as-tool-caller, mcp-in-production | 8 |
| 11 | Agentic AI Engineer | **Agent memory:** memory-recall-scoring, memory-extraction-updates, context-compaction-in-depth, memory-evaluation<br>**Agent evaluation:** agent-run-statistics, agent-test-environments, failure-attribution, simulated-users-in-depth | 8 |
| 12 | Agentic AI Engineer and AI Automation Specialist | **Multi-agent coordination:** when-more-agents-help, shared-state-for-agents, agent-voting-and-debate, agents-across-organisations<br>**Workflow architecture in depth:** workflow-states-and-patterns, idempotency-in-depth, recovery-and-reconciliation, changing-live-workflows | 8 |
| 13 | AI Automation Specialist | **Integrations at scale:** rate-limits-and-backfills, webhooks-in-production, matching-and-master-records, running-n8n-at-scale<br>**Agents inside automations:** rules-model-or-agent, confidence-and-review-queues, extraction-accuracy-in-depth, safe-ai-steps-in-workflows | 8 |
| 14 | AI Automation Specialist and AI Governance & Compliance Specialist | **Return and governance in depth:** roi-measurement-in-depth, automation-portfolios, governing-citizen-automations, finding-silent-failures<br>**The EU AI Act in depth:** ai-act-scope-and-roles, ai-act-risk-classes, ai-act-high-risk-duties, ai-act-general-purpose-and-transparency | 8 |
| 15 | AI Governance & Compliance Specialist | **AI management systems:** iso-42001-in-depth, nist-ai-rmf-in-practice, one-control-set, ai-inventory-and-tiering<br>**Model risk in depth:** model-risk-management-in-depth, independent-validation, fairness-testing-in-depth, risk-limits-and-monitoring | 8 |
| 16 | AI Governance & Compliance Specialist | **Audits and impact assessments:** ai-impact-assessments, auditing-ai-systems, documentation-that-holds-up, assessing-ai-vendors<br>**Incidents and data law:** serious-incident-reporting, dpdp-act-in-depth, personal-data-in-models, automated-decisions-and-explanations | 8 |
| 17 | Machine Learning Engineer | **Optimisation and training dynamics:** optimisers-in-depth, learning-rate-and-batch-size, signal-flow-and-initialisation, debugging-training-runs<br>**Boosting in depth:** boosting-objective-maths, histogram-boosting-internals, categories-and-missing-values-in-boosting, boosting-custom-objectives | 8 |
| 18 | Machine Learning Engineer | **Training at scale:** data-parallel-training-in-depth, training-memory-in-depth, input-pipelines-and-gpu-use, fault-tolerant-training<br>**Recommenders in depth:** two-tower-retrieval-in-depth, ranking-models-in-depth, learning-from-biased-clicks, exploration-and-feedback-loops | 8 |
| 19 | Machine Learning Engineer | **Causal inference and experiments:** causal-graphs-and-confounding, propensity-weighting-in-depth, natural-experiments, uplift-modelling, experiments-with-interference<br>**Forecasting in depth:** probabilistic-forecasting, global-forecasting-models, hierarchies-and-slow-sellers, forecasts-in-production | 9 |
| 20 | MLOps Engineer | **CI/CD for models:** model-test-suites, model-promotion-gates, progressive-model-rollouts, retraining-policies<br>**Drift statistics:** drift-tests-in-depth, drift-in-text-and-embeddings, estimating-quality-without-labels, monitoring-alerts-that-hold | 8 |
| 21 | MLOps Engineer | **Feature stores in depth:** point-in-time-features, online-offline-consistency, streaming-features, feature-platform-operations<br>**GPU platforms and ML FinOps:** gpu-autoscaling-in-depth, gpu-sharing-and-scheduling, ml-finops, ml-platform-design | 8 |
| 22 | AI Security Engineer | **Threat modelling and injection in depth:** ai-attack-trees, injection-detection-in-depth, information-flow-control, exfiltration-and-egress<br>**Red-team method:** attack-success-statistics, automated-red-teaming, red-team-scope-and-findings, guardrail-tuning | 8 |
| 23 | AI Security Engineer | **Model supply chain in depth:** model-file-security, signing-and-provenance, poisoning-and-backdoors-in-depth, third-party-model-and-tool-risk<br>**Privacy attacks and defences:** membership-inference-in-depth, differential-privacy-in-depth, memorisation-and-extraction, embedding-and-model-theft | 8 |
| 24 | AI Security Engineer | **Agent security in depth:** agent-credentials-in-depth, sandboxes-in-depth, detecting-hijacked-agents, agent-containment-and-forensics | 4 |
If the AI System Architect roadmap is promoted soon, its lessons deserve to move up: 21 of the 182 sit in its main stages, not only in its expert track.

## Cost

| | Batch 1 (4) | All 182 | Based on |
| --- | --- | --- | --- |
| OpenAI voice and word timing | about US$0.35 | about US$16 | US$0.50 for the last six videos (docs/decisions.md, 18 Dec). By list price it is less: whisper-1 is US$0.006 a minute and gpt-4o-mini-tts US$12 per million audio tokens (OpenAI's price page, read 25 Dec) |
| Video storage | about 80 MB | about 3.6 GB, near US$0.08 a month | 20 MB a video (docs/HANDOVER.md) at US$0.023 a GB a month, the US rate in Vercel's own example (read 25 Dec); Mumbai's rate may differ |
| Viewing | | about US$1 for every 1,000 full views | 20 MB a view at US$0.05 a GB, the same example's US rate |

Re-recorded parts add a little. An edit only pays for the parts it changes.

## Each batch

1. Read the lessons; write the scripts with quality-checklist.md; put any computed numbers in `docs/plans/explainer-videos/batch-N-numbers.py`.
2. Layout check, `npm run content:validate`, look at the sheets.
3. Voice, stills, render, upload (make-a-batch.md), on the batch's branch.
4. Put it live once the checks pass, and go on to the next (his ask, 24 Dec).
