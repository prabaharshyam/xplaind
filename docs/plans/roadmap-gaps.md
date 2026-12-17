# Roadmap gaps (CQ-6): plan

Written 2026-12-17 at the owner's request ("Plan the roadmap gaps (CQ-6) next"). Nothing here is built yet.

## Where the gaps come from

The November content audit (docs/review/content-audit-2026-11.md) found: "The ML Engineer roadmap has almost no engineering (no Git, SQL, Docker, ranking or forecasting lessons); most roadmaps have no portfolio or interview stage", and 9 weak findings on roadmaps.

A check of the ten roadmaps on 17 Dec confirms it:

| Roadmap | Lessons | Missing that the role needs |
|---|---|---|
| ML Engineer | 31 | Git, SQL, Docker, tests, APIs; ranking and forecasting (no lesson exists); portfolio |
| Agentic AI Expert | 27 | Git, tests, APIs, Docker, SQL; portfolio; an interview lesson |
| AI Automation Specialist | 25 | testing AI output, security basics; portfolio; an interview lesson; the n8n and voice-agent lessons sit on no roadmap |
| AI Security Engineer | 40 | Docker; portfolio; an interview lesson |
| AI Governance Specialist | 26 | portfolio; an interview lesson |
| AI Product Manager | 19 | portfolio (has ai-pm-interviews) |
| MLOps Engineer | 37 | SQL, APIs; portfolio; an interview lesson |
| AI Engineer | 70 | SQL; portfolio |
| GenAI Engineer | 65 | SQL, Docker; portfolio |
| Forward Deployed Engineer | 90 | complete |

Already in place, so not gaps: every roadmap ends with the role's mock interview and the resume step (PS-2), coding roles show the DSA and system design tracks (`INTERVIEW_TRACKS`), and every role has 25 top interview questions. The gap is that most roadmaps never teach how to build a portfolio, or how that role's interview loop runs.

25 lessons are on no roadmap. The 12 DSA and system design lessons are reached through the interview tracks, which is right. The other 13 are placed below or stay as library extras.

## Phase 1: reshape roadmaps with lessons we already have

Only `content/goals/*.yaml` changes. No new writing and no translation work, because the lessons already exist in all languages they have.

- **ML Engineer:** a new "Engineering for ML" stage after Foundations: terminal-and-git, git-with-a-team, sql-for-engineers, writing-tests, docker-basics, fastapi-rest-apis. Career stage: portfolio-job-search, then ml-interviews.
- **Agentic AI Expert:** add terminal-and-git, web-apis-json, writing-tests and debugging-systematically to Foundations; docker-basics and queues-async-work to Production; a closing portfolio-job-search.
- **AI Automation Specialist:** n8n-automation and voice-agents-with-vapi into The tools; checking-ai-answers and security-privacy into Reliability and governance; portfolio-job-search at the end.
- **AI Security Engineer:** docker-basics in Security foundations; portfolio-job-search at the end.
- **AI Governance Specialist, AI Product Manager:** portfolio-job-search at the end.
- **MLOps Engineer:** sql-for-engineers and fastapi-rest-apis; portfolio-job-search at the end.
- **AI Engineer:** sql-for-engineers in the data foundations; git-branches-merging, writing-tests and code-review-practice next to terminal-and-git; portfolio-job-search before the interview lessons.
- **GenAI Engineer:** left alone in Phase 1. Its levels (B1 to P3) are the placement test's levels, so adding lessons there changes placement results and next-five-steps (PL, RM-3). If the owner wants SQL and Docker there too, that is a separate change with its own tests.
- The `months` figure on each changed roadmap is recomputed from the new lesson count, so the time estimate stays honest.
- Not placed: ai-image-generation, animation-videos-with-claude, cinematic-video-with-veo-and-flow and vibe-coding-with-claude-code. They are tool lessons for any learner, not a role's core, so they stay in the library.

Effort: under a day. Cost: one PR, so one preview build and one production build.

## Phase 2: new lessons where no lesson exists

Seven lessons, each written and fact-checked the way CQ-2 to CQ-4 were: a writer agent and a separate fact-check agent, 1,000 to 3,000 words, the required sections, three scenario check questions, flashcards and an exercise.

1. Ranking and recommendation systems (ML Engineer; the interview question design-recommendation-system has no lesson behind it).
2. Time-series forecasting (ML Engineer).
3. AI security interviews (AI Security Engineer).
4. AI governance interviews (AI Governance Specialist).
5. Automation specialist interviews (AI Automation Specialist).
6. Agentic AI interviews (Agentic AI Expert).
7. MLOps interviews (MLOps Engineer).

The interview lessons follow ml-interviews and ai-pm-interviews: what the loop looks like, what each round tests, how answers are scored, two worked answers and a practice plan that links to the role's mock interview.

Translations: the recommendation is to translate in the same batch (Tamil and Hindi, then Tanglish and Hinglish derived from them, checked field by field as in CQ-5), so the four languages never drift. The other way is English first, with translations later.

Videos and figures: each new lesson gets an explainer script, but the video render waits for the owner's video round (the owner deferred videos on 17 Dec). Rendering later adds a little Vercel Blob storage and bandwidth, the same per video as the 231 already live.

Effort: about two working days with agents. Cost: no paid API (the agents run inside Claude Code); one PR, so one preview build and one production build.

## Phase 3 (optional): tool lessons

HANDOVER mentions "tool-lessons research", but no research file was ever written. If wanted: read which tools job posts for each role name most (for example LangChain, LlamaIndex or Airflow), compare with the lessons we have, and propose short tool lessons for the biggest gaps. This is research first; no lessons until the owner picks.

## Decisions for the owner

1. Start Phase 1 now (recommended).
2. Approve the seven Phase 2 lessons, or change the list.
3. Translations in the same batch (recommended) or English first.
4. Phase 3 tool research: yes or later.
