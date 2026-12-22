# AI System Architect: the final plan (SA)

Written 2026-12-22; approved by the owner the same day ("Approve and build it") and built as SA-1 to SA-6. Differences from the plan: the path is about 168 hours by the hours on its lessons, so 8 months at 5 hours a week and not 3; the three free lessons come first in stage 1, and salaries show India only, because no readable US or UK source gives a band by experience. The owner agreed: a dedicated career path named AI System Architect, for people with some experience, mostly from existing lessons, three business cases, and a final project on either our brief or the learner's own problem.

## 1. The path in one page

- **Name:** AI System Architect. The page also names the titles job posts use: AI Architect, AI Solutions Architect, Generative AI Architect, Agentic AI Architect.
- **Promise:** "Turn a messy business problem into an AI system design you can defend."
- **Who it is for:** developers, data and ML engineers, cloud and solution architects, technical leads, and people who finished AI Engineer.
- **Before you start:** can read code, knows what an API and a database do, has used a language model in a project. Not there yet: the page points to AI Engineer. Nobody is blocked.
- **Said plainly on the page:** architect job posts usually want many years of experience (a small sample on 22 Dec mostly asked for 8 to 12 or more). The path builds the skill and the portfolio; it does not replace those years. For someone earlier in their career it helps with senior engineer, AI engineer and forward deployed engineer interviews.
- **Coding:** reading code, plus one small prototype in the final project.
- **Size:** 55 lessons, about 11 hours of reading at 200 words a minute, plus the cases and the final project. Shown as 3 months at about 5 hours a week.

| Path | The question it answers |
| --- | --- |
| AI Engineer | How do I build it? |
| Forward Deployed Engineer | How do I get it working inside this client's business? |
| AI System Architect | What should be built, why this way, and what happens when it fails? |

## 2. The roadmap: six stages, 55 existing lessons

Every lesson below exists today (checked against `content/stops/`).

**Stage 1. Understand the problem (7).** Find the real problem and agree what success means.
`client-discovery`, `process-mining-for-discovery`, `kpi-that-matters`, `value-models-with-ranges`, `scope-of-work`, `writing-eval-first-specs`, `cost-of-errors-and-thresholds`

**Stage 2. Choose the approach (8).** Rule, model or agent; build or buy; which model and where it runs.
`rules-model-or-agent`, `prompt-rag-or-finetune`, `choosing-a-model`, `long-context-vs-rag`, `build-or-buy-as-staged-bets`, `vendor-and-model-lock-in`, `self-hosting-economics`, `deployment-models`

**Stage 3. Design the system (12).** The parts, the data and how they connect.
`system-design-basics`, `scaling-load-balancing`, `caching-cdns`, `databases-replication-sharding`, `queues-async-work`, `ai-app-in-layers`, `ai-system-design`, `advanced-retrieval`, `agent-tool-design`, `ai-system-architecture`, `agent-workflows-durable`, `legacy-system-integration`

**Stage 4. Make it safe and reliable (12).** Tests, limits, people in the loop, and bad days.
`evals-test-sets`, `eval-set-design`, `guardrails`, `prompt-injection`, `ai-security-architecture`, `permission-aware-rag`, `human-approval`, `delegating-to-agents`, `confidence-and-review-queues`, `agent-failures`, `llm-incident-response`, `ai-compliance`

**Stage 5. Make it fast and affordable (8).** Cost per user, speed and capacity.
`quality-cost-speed`, `ai-unit-economics`, `capacity-and-pricing-plans`, `caching-and-speed`, `batching-model-tiering`, `latency-load-testing`, `llm-gateway-routing`, `ai-cost-of-ownership`

**Stage 6. Defend and deliver (8).** Win agreement, launch in steps, hand over.
`poc-pilot-production`, `ai-launch-reviews`, `staged-launches`, `executive-communication`, `demos-risk-escalation`, `documentation-handover`, `design-interview`, `portfolio-job-search`

**After the stages:** the three cases, then three expert modules shared with other paths (Production AI architecture, LLM systems at scale, Evaluation science), then the final project.

## 3. The three cases (the new part)

Each case has five steps, about 45 minutes in all:

1. **The brief.** A vague message from a client, with something important missing.
2. **Ask.** The learner picks 5 of 9 questions. Some answers change the design; some waste a question.
3. **Design.** One block per stage in the existing system builder; quality, speed and cost change as they choose.
4. **The twist.** Something goes wrong after launch, and they change one part.
5. **Defend.** They write the decision in five lines: what, why, what was rejected, the main risk, how we will know. Then the expert's version is shown.

Stars as in today's builder missions. The numbers are typical values, not measurements, and the page says so.

| Case | The brief | What a good question uncovers | The hard decision | The twist |
| --- | --- | --- | --- | --- |
| Bank customer support | "Our call centre is overloaded. We want an AI that answers everything." | Many calls are about the customer's own account, not policy | What the AI may answer, and when a person takes over | A fee changes overnight and old answers keep coming |
| Hospital documents | "Doctors lose hours to paperwork. Can AI read the files?" | Scans are poor, and a wrong dose is far worse than a slow answer | What a person must check, and where patient data may go | One clinic's forms look different and errors stay hidden |
| Retail returns and refunds | "Refunds take five days. Automate them." | A small share of refunds holds most of the money and the fraud | How much an agent may do alone | A customer's message tells the agent to refund more |

The bank case differs from the existing mission `card-support-assistant`, which tunes a RAG pipeline; this one decides the scope and the handover. The hospital case links to `dpdp-act-in-depth` for India and `ai-act-risk-classes` for the EU.

## 4. The final project

One guided project, two ways in:

- **Our brief:** a logistics company whose support, tracking and claims teams each want their own AI.
- **Your own problem:** from work, a family business or a public service. The first step removes company names, people and private data, and checks that the employer allows it.

They finish with a design document of 4 to 6 pages (problem and KPI, options compared, architecture diagram, data and privacy, failure plan, tests, cost per month, launch steps), one small prototype of the riskiest part, and a mock design review.

The mock design review reuses the Proof Sprint project defence, where the interviewer already questions a learner on their own project. No new AI feature.

## 5. Free and Pro: one decision for the owner

We agreed "roadmap and lessons free". Since then PAY-23 (22 Dec) put every lesson above B3 in Pro, and **all 55 lessons here are above B3**. Without a change, a free learner could read no full lesson on this path.

**Recommended:** keep PAY-23 and open a small taste.

| Free with an account | Pro |
| --- | --- |
| The roadmap page, and every lesson's quick answer and video | The other 52 lessons in full |
| 3 lessons in stage 1: `client-discovery`, `kpi-that-matters`, `scope-of-work` | AI feedback on case write-ups: 10 a day, as now |
| All three cases, with the expert's version | The mock design review |
| 2 tries of AI feedback, as now | |

Those three lessons also sit on Forward Deployed Engineer, which has few free lessons, so opening them helps both paths.

## 6. What gets built, in order

One pull request and one production build for all of it.

| ID | Piece | New or reused |
| --- | --- | --- |
| SA-1 | The path file, roadmap page, menu and path chooser, "next step" link from AI Engineer, artwork | Reused screens, new content |
| SA-2 | The Ask, Twist and Defend steps in the builder | New, small: optional parts of a builder mission, so the current mission is unchanged |
| SA-3 | The three cases | New content |
| SA-4 | The final project with both ways in, and its design review | New content, reused review |
| SA-5 | The three free lessons | One short list beside the B1 to B3 rule, with tests |
| SA-6 | Top 25 interview questions and the salary band | Questions from the bank; a salary is shown only for a region with published sources and a check date |

Checks: validator, unit tests, browser tests at 360 and 1280 px with axe, the paywall tests, and the full CI run.

**Later, only if the path is used:** three new lessons (writing architecture decision records, planning for failure before launch, reviewing someone else's design), more cases, translations, videos. The first estimate was 8 new lessons; the library already covers most of them.

## 7. Cost

- No new service and nothing new that runs on the server.
- One Vercel production build, plus a preview build if the pull request triggers one.
- AI feedback uses the existing `practice` limits and monthly cap; the design review counts as a normal mock interview.
- No translations or narrated videos at launch, as those cost money per lesson.

## 8. How we decide whether to grow it

Look 30 days after launch, using the counts we already keep:

- **Interest:** the path is among the five most opened roadmaps.
- **Value:** at least 30% of people who start a case finish it.
- **Money:** passes bought by people who opened this path, compared with the other paths.

If interest and value both hold, write the three lessons and two more cases. If not, keep the path as it is; it costs nothing to leave up. These targets are starting guesses, and SA-1 checks that each can be counted without new tracking.
