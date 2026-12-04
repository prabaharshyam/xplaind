# Content audit, November 2026 (CQ-1)

27 to 28 Nov 2026. Owner: "act as a top 1% AI educational content writer, audit the entire platform content and improve it; the reader should feel it is very useful, informative, world class. Then make sure the translations match the English."

Ten read-only reviewers scored every lesson (with its three check questions) against one rubric, and read every interview question, pattern, design, project, blog post, glossary term, placement question, roadmap, book and certification, plus a spread of 130 resources. Raw findings with exact quotes and suggested fixes were kept outside the repo during the work; this file is the summary.

## Lessons (231)

| Dimension | Average (1 to 5) |
|---|---|
| accuracy | 3.92 |
| depth | 3.50 |
| example | 3.89 |
| clarity | 4.26 |
| practical | 4.04 |
| assessment | 2.58 |
| no filler | 3.62 |
| **overall** | **3.68** |

Factual or code errors: 87 in 64 lessons. Lessons below 3.5: 50.

By level: B1 3.58, B2 3.79, B3 3.68, I1 3.72, I2 3.75, I3 3.69, P1 3.74, P2 3.52, P3 3.42.

### What holds lessons back

1. **Check questions (assessment 2.58, the weakest everywhere).** Most test recall of the lesson's own wording, the right answer is usually the longest option and often b, and wrong options are jokes ("Nothing", "The colour of the user interface"), so a learner passes by elimination. The exercises are often good scenarios that never reach the scored checks.
2. **Worked examples, code and numbers that contradict the text.** Code that does not run or does not do what the text says, arithmetic that does not add up, a cache example that could show one patient's answer to another, results presented as measured that are invented.
3. **Repetition and filler.** Duplicate bullets in Common mistakes (often split by a stray blank line), tables that restate the paragraph, near-duplicate lessons (company-ai-policy and use-ai-safely; tracing-llm-apps and agent-logs).
4. **Depth missing for 2026 and for India.** Reasoning-token cost, mixture-of-experts serving, semantic caching; DPDP duties, CERT-In reporting, GST (still the old slabs in places), Indian-language handling.
5. **Stale or unsourced facts.** Old GST slabs, ₹84 to the dollar, n8n called open source and a Google Forms trigger it does not have, Helm 4 and MLflow 3 changes, unlabelled AI-tool claims.

### Lowest-scoring lessons

| Lesson | Level | Overall | Errors | Main fix |
|---|---|---|---|---|
| latency-load-testing | P2 | 3.0 | 0 | Fix the internal number contradictions (1.5 s vs 2 s budget, 1 s vs 1.3 s result) and the ambiguous check question 2, then add open-workload testing so the method matches results-day traffic. |
| executive-communication | P3 | 3.0 | 1 | Fix the model memo's business case (₹9 lakh a month cost against ₹50 lakh a year value), because the lesson currently presents a loss-making recommendation as the example to copy. |
| ai-careers-india | B1 | 3.1 | 0 | Add a worked job-description breakdown and dated salary bands per role, and rewrite the three checks as role-classification scenarios with realistic distractors. |
| history-of-ai | B1 | 3.1 | 0 | Fix the 2017 era contradiction and extend the story past 2022 to the reasoning and agent tools learners use today. |
| images-voice-tools | B1 | 3.1 | 0 | Update the tool capability claims to November 2026 (text, hands and video) and add a dated tools box plus India's 2026 AI-content labelling rule. |
| rpa-basics | B3 | 3.1 | 0 | Rewrite the three check questions as realistic design scenarios and add the missing idempotency and exception-handling section that the key terms promise. |
| cloud-fundamentals | I1 | 3.1 | 0 | Make it actually one cloud end to end (Azure, matching the worked example), with the cross-region inference residency warning, instead of mixing commands from three providers. |
| mcp-servers-clients | I3 | 3.1 | 0 | Replace the asserted SSO claim in the worked example with real code that maps the signed-in user's OAuth identity to a permission-filtered query, and remove the duplicated sections. |
| model-merging | P2 | 3.1 | 1 | Fix the worked example's motive (merging LoRA adapters does not save meaningful memory) and make multi-adapter serving the first alternative, so readers learn when merging is really worth it. |
| security-privacy | P2 | 3.1 | 0 | Replace the three trivial check questions with scenario questions and add a real section on indirect prompt injection, the risk the lesson's answer promises to cover. |
| statistics-for-ml | B3 | 3.2 | 1 | Correct the confidence-interval definition and replace the "do the intervals overlap" rule with a paired bootstrap of the difference between two models on the same test set. |
| ai-and-jobs | B1 | 3.3 | 0 | Fix the Meena exercise arithmetic and ambiguous key, and replace the three recall checks with scenario questions that make the learner apply task analysis to a new job. |
| n8n-automation | B2 | 3.3 | 2 | Fix the non-existent Google Forms trigger and the outdated 'activate' wording, and refocus the lesson on safe AI Agent design (tool limits, prompt injection, structured output) instead of repeating first-n8n-workflow. |
| writing-ai-policy | B3 | 3.3 | 0 | Add the external legal duties (CERT-In 6-hour reporting and DPDP breach notification) and a vendor approval checklist, so the policy a learner writes is actually defensible in a client security review. |
| ai-pm-interviews | I1 | 3.3 | 0 | Teach cost-per-request and a concrete launch bar inside the worked answer, and rewrite the three giveaway checks as metric and trade-off judgement items. |
| cicd-github-actions | I1 | 3.3 | 1 | Make the "complete workflow" actually match the lesson (staging, smoke test, approval, timeouts, SHA-pinned actions) and fix the impossible eval scores, so the code learners copy is the pipeline the lesson describes. |
| ml-feature-engineering | I1 | 3.3 | 0 | Replace the three trivial check questions with scenario items whose distractors are plausible, including one on preprocessing fitted before the split. |
| long-context-vs-rag | I2 | 3.3 | 0 | Add agentic search as a third option and deepen the accuracy section with what context-rot research shows, replacing the single planted-fact test with multi-fact and distractor tests. |
| transformers-explained | I2 | 3.3 | 2 | Fix the attention table to respect the causal mask and update position encoding to rotary embeddings, then add a short section on current variations (KV cache, GQA, MoE) so learners can read a 2026 model card. |
| ml-interviews | P1 | 3.3 | 0 | Turn the syllabus into teaching: add short model answers for the top fundamentals questions and a GenAI system design section, since that is what 2026 interview loops test. |
| batching-model-tiering | P2 | 3.3 | 0 | Show the worked example's cost arithmetic lever by lever, so readers learn to predict savings rather than accept a ₹14 lakh to ₹5 lakh headline. |
| cost-control | P2 | 3.3 | 0 | Add reasoning-token cost and show the worked example's arithmetic line by line, so the reader can reproduce the ₹6 lakh to ₹2.7 lakh drop. |
| running-models-on-many-gpus | P2 | 3.3 | 1 | Correct the pipeline-parallelism explanation (it does not add stage delay; it just does not reduce latency) and add expert parallelism for mixture-of-experts models, which is how many 2026 open models are served. |
| design-interview | P3 | 3.3 | 0 | Put real back-of-envelope numbers into the electricity-board model answer, because the lesson tells candidates to use numbers and then shows a strong answer with none. |
| fde-case-study | P3 | 3.3 | 1 | Fix the cost-versus-value contradiction and make the Chennai lender's timeline and numbers identical across all P3 lessons, since this capstone is the model learners will copy. |
| fde-interview-loop | P3 | 3.3 | 0 | Ground the lesson in sourced, real FDE interview loops and add a scripted role-play dialogue, since the current content is generic and the example only lists what Arjun practised. |
| kpi-that-matters | P3 | 3.3 | 0 | Make the KPI numbers consistent (41 to 22 in ten weeks) and measure the baseline on the pilot group itself, so the lesson about precise KPIs practises what it teaches. |
| prompt-rag-or-finetune | P3 | 3.3 | 0 | Add long context with caching as a fourth option and put real break-even numbers into the fine-tuning case, so the lesson reflects 2026 choices and shows the trade-off it claims to teach. |
| ai-for-research | B1 | 3.4 | 0 | Make the worked example concrete with the real prompts, the wrong figure and the sourced correct figure, and replace the common-sense checks with scenarios where a citation does not support the claim. |
| bias-fairness | B1 | 3.4 | 0 | Add a practical 'how to test by group in India' section covering the missing-group-data problem and a simple gap threshold, with the loan exercise worked through numerically. |
| use-an-assistant | B1 | 3.4 | 0 | Replace the sections duplicated from other B1 lessons with a dated 'getting set up' guide and a sample project write-up with pass criteria. |
| automation-tools-compared | B2 | 3.4 | 1 | Correct the 'open source' claim for n8n and add one fully worked, dated cost comparison so learners can actually do the costing the lesson asks for. |
| build-vs-buy | B3 | 3.4 | 0 | Add a real (illustrative) two-year TCO table to the worked example and correct the differentiation reasoning, so the lesson actually teaches how to make the build-or-buy call with numbers. |
| web-apis-json | B3 | 3.4 | 2 | Fix the two wrong error claims (TypeError not KeyError; KeyError not 401 when the env var is missing) and make the retry loop catch timeouts and check the final status. |
| writing-tests | B3 | 3.4 | 2 | Fix the floating-point story and money handling (Decimal or pytest.approx from the start) and update the GST slabs, since the lesson's central example currently teaches both a wrong float claim and stale tax rates. |
| chat-assistants-whatsapp | I1 | 3.4 | 0 | Move emergency detection into code that runs before anything else and works in Tamil and Hinglish, because the current keyword list would let a chest-pain message reach the FAQ bot. |
| pricing-ai-features | I1 | 3.4 | 0 | Add a step-by-step calculation of cost per request from tokens and a dated model price, and make the checks require computing a margin. |
| experiment-tracking | I2 | 3.4 | 2 | Rewrite promote_if_better to score champion and candidate on the same fresh holdout, matching the metric and threshold described in the worked example. |
| langgraph-basics | I3 | 3.4 | 1 | Rebuild the code around the single Chennai broadband credit example so the state, flow diagram, interrupt and resume all match, and update the prebuilt-agent API to the current LangGraph 1.x one. |
| agent-budgets-kill-switches | P1 | 3.4 | 1 | Fix the budget code so the check and the reservation are one atomic statement, since the lesson claims race-safety the code does not provide. |
| ai-risk-frameworks | P1 | 3.4 | 0 | Add a dated EU AI Act timeline and a provider-versus-deployer breakdown for the resume-screening example, since those decide what the company must actually deliver. |
| llm-gateways | P1 | 3.4 | 0 | Remove the duplicated mistakes and add the missing rate-limit and fallback-edge-case material, since the outcome promises rate limits and fallbacks are where gateways fail in production. |
| security-questionnaires | P1 | 3.4 | 0 | Replace the duplicated AI and library sections with a sourced table of the Indian regulatory questions banks ask vendors and the evidence to prepare for each. |
| ai-cost-of-ownership | P2 | 3.4 | 2 | Recompute the crossover from the lesson's own numbers (adding a GPU utilisation input) and fix the 'checked' price block, because the recommendation and its review trigger currently rest on figures that do not add up. |
| caching-and-speed | P2 | 3.4 | 0 | Rewrite the three check questions as debugging and design scenarios (why is cache read zero, which answer is safe to share) instead of recall of the lesson's own sentences. |
| vllm-open-weights | P2 | 3.4 | 1 | Update the pinned vLLM version and example model to current releases, and add the GPU choice and cost comparison the outcome promises. |
| ai-system-design | P3 | 3.4 | 0 | Run the lesson's own estimate() in the worked example and show cost per user and the rate-limit result, since the project check requires cost per user and the example never computes it. |
| portfolio-job-search | P3 | 3.4 | 0 | Add the India-specific job search content the outcome promises (platforms, notice periods, salary research, remote roles) and label the worked example's results as illustrative with realistic expectations. |
| quality-cost-speed | P3 | 3.4 | 0 | Add a short section on whether a quality difference is real for the test-set size used, since the worked example's 86% vs 88% vs 89% choice on 150 questions is within noise. |
| scope-of-work | P3 | 3.4 | 0 | Add the commercial and legal sections an AI SOW needs (pricing, IP, data protection, model-cost ownership, liability), since a scope of work without them is the part clients will push back on first. |

## Other content

| Kind | Items | Average |
|---|---|---|
| blog | 7 | 3.66 |
| design | 10 | 3.99 |
| interview-pattern | 28 | 3.66 |
| project | 26 | 3.92 |
| interview-question | 500 | 4.36 |

Problems found in glossary, placement, roadmaps, levels, jobs, certifications, books and resources (error / weak / minor): book 0/2/5; certification 0/1/4; glossary 2/4/20; goal 0/9/5; job 0/0/4; level 0/0/3; placement 1/6/5; resource 0/4/9.

Notable: interview questions are the strongest content (4.36). A blog post says speech-to-text happens in the browser, which is false for the AI voice interviewer (privacy wording). In the placement test the right answer is the longest option in 44 of 54 questions. 342 of 904 resources carry a template blurb and 759 share the same editor score. The ML Engineer roadmap has almost no engineering (no Git, SQL, Docker, ranking or forecasting lessons); most roadmaps have no portfolio or interview stage.

## Translations

No drift: since the translations were made, the English lessons only gained the interview explanation, which LS-4 translated. 25 lessons (the AI Security path and the two harness lessons) have no translations.

## Plan (owner decisions 28 Nov: re-check each batch on the preview; include the roadmap gaps)

CQ-2 fix every error; CQ-3 rewrite check questions to scenario questions with real-mistake distractors; CQ-4 lift the weakest lessons; CQ-5 keep translations matching and translate the 25 missing lessons; CQ-6 roadmap gaps; CQ-7 non-lesson content. A 3-lesson pilot first.

## Progress (updated 2026-11-29)

104 of 231 lessons rewritten, fact-checked, retranslated and translation-checked. Pilot and batch 1 (79):

ai-and-jobs, statistics-for-ml, mcp-servers-clients, agent-budgets-kill-switches, agent-failures, ai-careers-india, ai-cost-of-ownership, ai-for-research, ai-pm-interviews, ai-risk-frameworks, ai-rules-india-abroad, ai-system-design, animation-videos-with-claude, automation-error-handling, automation-tools-compared, batching-model-tiering, bias-fairness, build-vs-buy, caching-and-speed, chat-assistants-whatsapp, checking-ai-answers, choosing-your-path, cicd-github-actions, cinematic-video-with-veo-and-flow, cloud-fundamentals, company-ai-policy, cost-control, design-interview, design-principles, enterprise-connectors, environments-secrets-terraform, executive-communication, experiment-tracking, fde-case-study, fde-interview-loop, first-n8n-workflow, gpus-quantization, history-of-ai, images-voice-tools, kpi-that-matters, langgraph-basics, latency-load-testing, llm-gateways, long-context-vs-rag, ml-feature-engineering, ml-interviews, model-merging, model-size-and-scaling, n8n-automation, n8n-in-depth, portfolio-job-search, pricing-ai-features, project-tooling, prompt-rag-or-finetune, python-setup, quality-cost-speed, reasoning-models, regression-models, retrieval-metadata, rpa-basics, running-models-on-many-gpus, scope-of-work, scoping-automation, security-privacy, security-questionnaires, serving-ai-apps, sorting-and-searching, terminal-and-git, tracing-llm-apps, transformers-explained, use-an-assistant, ux-uncertain-output, versioning-prompts-models, vibe-coding-with-claude-code, vllm-open-weights, web-apis-json, webhooks-basics, writing-ai-policy, writing-tests

Batch 2 (25, 29 Nov):

agent-logs, agent-loop, agent-memory, agent-sdks-subagents, ai-compliance, ai-data-strategy, catching-hallucinations, choosing-ai-problem, classification-models, clean-code-refactoring, computer-use-agents, deployment-models, email-ticket-triage, first-llm-api-call, graph-rag, llm-judges, llms-in-the-soc, monitoring-drift, multimodal-rag, serving-ml-models, shaping-json, unsupervised-learning, use-ai-safely, vector-search, vectorless-retrieval

## Progress (updated 2026-12-04): English done

The other 127 lessons were rewritten and fact-checked from 1 to 4 Dec, 231 of 231 in all (CQ-2 to CQ-4). Each lesson had a writer agent and a separate fact-check agent; check questions are scenarios, keys checked by the fact-checker. Translations of these lessons are not yet updated (CQ-5): plan in docs/plans/translation-sync.md.

advanced-retrieval, agent-accountability, agent-permissions-sandboxing, agent-tool-design, agent-tool-security, ai-app-in-layers, ai-for-writing, ai-image-generation, ai-in-indian-languages, ai-incident-response, ai-powered-attacks, ai-red-teaming, ai-security-program, ai-supply-chain, ai-threat-modeling, arrays-strings-hashing, audit-logs, big-o-complexity, building-training-data, caching-cdns, change-management, check-retrieval, choosing-a-metric, choosing-a-model, chunking, client-discovery, cloud-security-basics, cnns-images, code-review-practice, context-engineering, cross-validation-leakage, cryptography-basics, data-model-poisoning, data-pipelines-ai, data-quality-pii, data-versioning, databases-replication-sharding, debugging-systematically, deepfakes-misinformation, demos-risk-escalation, deploy-and-monitor, design-url-shortener, docker-basics, document-extraction-automation, document-parsing-ocr, documentation-handover, dynamic-programming, embeddings, errors-retries-cost, evals-test-sets, evaluating-agents, fastapi-rest-apis, files-tables-pdfs, fine-tuning-in-practice, git-branches-merging, git-undo-and-history, git-with-a-team, grounding-citations, guardrails, harness-engineering, hitl-product-design, how-ai-products-work, how-attacks-work, how-chat-models-are-made, how-fine-tuning-works, how-llm-inference-works, how-models-pick-words, human-approval, hybrid-search-reranking, identity-and-access, incident-response-basics, kubernetes-helm-basics, linux-for-security, linux-shell-ssh, llm-app-threats, logs-and-siem, long-running-agent-harnesses, lora-and-memory-maths, managing-scope-creep, mapping-a-process, maths-for-ml, measuring-roi, ml-threat-detection, model-privacy-attacks, multi-agent-systems, networking-for-security, neural-networks, numpy-plotting, online-evals-feedback, packages-and-venv, pandas-tables, permission-aware-rag, perplexity-and-cross-entropy, phishing-social-engineering, planning-reflection, poc-pilot-production, prompt-design, prompt-injection, prompting-without-jargon, python-basics, python-data-structures, python-files-errors, python-for-production, python-functions, pytorch-basics, queues-async-work, rag-app, regression-tests, scaling-load-balancing, scoring-open-ended-answers, security-testing-ci, single-sign-on, sql-for-engineers, stacks-queues-linked-lists, structured-output, synthetic-data-distillation, system-design-basics, threat-detection-attack, tokens-and-context, tool-calling, trees-and-graphs, trees-boosting, voice-agents-with-vapi, web-app-security, what-ai-cannot-do, what-is-ai, what-is-automation

### December: for the owner

Owner decisions:
- git-undo-and-history and git-branches-merging: the audit asked for multiple-choice checks instead of the project check they have today.
- human-approval: is the extra Python too long for I3 learners?
- ai-red-teaming names its own category "System prompt leakage"; OWASP 2026 calls the risk Hidden Context Exposure (LLM08:2026). Align or keep.
- mapping-a-process uses "cycle time" for total elapsed time; Lean writing calls that "lead time".
- Earlier flags still open: the gratuity limit, the project-to-quiz decisions, the python-files-errors refunds example, the empty Tamil phrase list in online-evals-feedback.

Facts confirmed only from search quotes or secondary sources, because the primary site is blocked from the build sandbox (check before relying on them):
- RBI cyber directions of 31 Jul 2026 (6 hours on DAKSH); RBI authentication directions 2025 (identity-and-access); CERT-In email and phone (incident-response-basics); DPDP Rules start date (13 May 2027 used everywhere; some sources count 12 or 14 May).
- Vapi and Plivo: +91 numbers cannot reach Vapi through Plivo (TRAI rule).
- 2026 Verizon DBIR figures (how-attacks-work); whether its 43-day median patch time covers all flaws or only KEV ones.
- CA/B Forum ballot SC-081v3 dates and browsers' post-quantum defaults (cryptography-basics).
- Indian mobile numbers starting with 6 (python-functions); PowerShell `-ec` and `/` forms (threat-detection-attack); LINDDUN and OWASP agentic threat names (ai-threat-modeling); SPF lookup-limit reading of RFC 7208 (phishing-social-engineering).
- Chip Huyen chapter references in check-retrieval and human-approval were written from memory.
- logs-and-siem: the Wazuh rule was checked against the docs source, not run; whether Wazuh counts reset after each alert; Wazuh ingesting Google Workspace logs; the QRadar to Cortex XSIAM line.
- perplexity-and-cross-entropy: snippets ran on a tiny random GPT-2 only, because Hugging Face is blocked.

Worth knowing:
- Anthropic API version 2026-10-21 rejects `temperature`, `top_p` and `top_k` with a 400 (how-models-pick-words, from Anthropic's migration guide).
- OWASP Top 10 for LLM apps 2026 edition (released 4 Aug 2026) and MITRE ATLAS v2026.11 (27 Nov 2026, Poison AI Model now AML.T0147) are confirmed; older lessons still cite the old IDs (CQ-7 list in HANDOVER §12).
- Ubuntu 24.04's socket-activated ssh needs a daemon-reload and an ssh.socket restart for port changes; linux-for-security does not cover it.
- The nearest real rule to the made-up "Hybrid Workplace Rules, 2023" in what-is-ai is the SEZ (Fourth Amendment) Rules, 2023 (G.S.R. 824(E)).

## Re-score of a sample (2026-12-04)

To check the effect of the rewrite, five fresh reviewers scored 10 rewritten lessons against the same rubric, without seeing the old scores. The sample leaned towards lessons that were weak before, plus one strong lesson as a control.

| Lesson | Nov | Dec |
|---|---|---|
| fde-case-study | 3.3 | 4.1 |
| ai-for-research | 3.4 | 4.3 |
| writing-tests | 3.4 | 4.4 |
| langgraph-basics | 3.4 | 4.4 |
| client-discovery | 3.6 | 4.0 |
| ai-app-in-layers | 3.6 | 4.1 |
| structured-output | 3.7 | 4.3 |
| data-versioning | 3.7 | 4.4 |
| agent-permissions-sandboxing | 3.7 | 4.4 |
| how-attacks-work (control) | 4.3 | 4.3 |
| **Average** | **3.61** | **4.27** |

By dimension (Nov to Dec): accuracy 3.7 to 4.3, depth 3.5 to 4.4, example 3.8 to 4.5, clarity 4.0 to 4.1, practical 4.2 to 4.6, assessment 2.5 to 4.0, no filler 3.7 to 4.1. Clarity barely moved: reviewers found some rewritten lessons long and dense.

The reviewers found small slips the fact-checkers had missed, about one per lesson; these were fixed the same day:
- writing-tests: a wrong "exactly 18.045", and a practice step that raised a NameError;
- data-versioning: `.dvc/config` was not committed;
- structured-output: its code gave up on `max_tokens`, against its own check question;
- how-attacks-work: "four kinds" of threat actor against a table of five;
- agent-permissions-sandboxing: the diagram said untrusted text is "always treated as data";
- fde-case-study: the security-review week, and the scope line against the Tamil change request.

The langgraph-basics `recursion_limit` defaults were confirmed against LangGraph's released source: 25 up to 1.0.5, 10,000 from 1.0.6 and 10,007 from 1.1.4.

Expect the same rate of small slips in the other lessons. Further improvements the reviewers suggested (for example property-based testing in writing-tests, and cache invalidation and indirect injection in ai-app-in-layers) are not done.
