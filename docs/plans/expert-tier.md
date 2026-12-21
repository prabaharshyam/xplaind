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
3. **GenAI modules 2 to 6 (first pass built 21 Dec, EX-9).** The first lesson, checks and a drill per module, and a statistics lab for evaluation; the remaining 15 lessons, more labs, papers and missions follow.
4. **Roles 2 to 10**, one batch per role, in the order above.
5. **After the pilot:** translations and explainer videos for expert lessons; stars in the account.

## Cost

Engines run in the browser: no new Vercel functions except the AI review route, no new service. AI review uses the fast model with a Pro daily limit of 10 and the existing monthly cap; a free account gets two tries, like the other AI helpers. Lesson writing is done in sessions, not at run time. Translations (four per lesson) and videos (OpenAI narration) are the expensive part, and wait for the owner after the pilot.
