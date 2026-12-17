# Roadmap gaps (CQ-6): plan

**Status 18 Dec: Phases 1 and 2 built** (see "Phase 1 as built" and "Phase 2 as built" below). Phase 3 (tool-lesson research) has not been started and waits for the owner.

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

## Phase 1 as built (17 Dec)

Only `content/goals/*.yaml` changed. 7 of the 25 lessons that were on no roadmap are now placed (the warning count fell from 259 to 252 in the launch to-do list).

| Roadmap | Added | Months |
|---|---|---|
| ML Engineer | new stage "Engineering for ML" (terminal-and-git, git-with-a-team, sql-for-engineers, writing-tests); docker-basics and fastapi-rest-apis before serving; portfolio-job-search before ml-interviews | 9 (112 to 139 hours, 15 hours a month) |
| Agentic AI Expert | terminal-and-git, web-apis-json, writing-tests, debugging-systematically before the first API call; docker-basics, queues-async-work in production; portfolio-job-search last | 4 to 5 (86 to 105 hours) |
| AI Automation Specialist | n8n-automation, voice-agents-with-vapi, checking-ai-answers; portfolio-job-search last | 3 (59 to 69 hours) |
| AI Security Engineer | docker-basics, portfolio-job-search | 6 |
| MLOps Engineer | fastapi-rest-apis, sql-for-engineers, portfolio-job-search | 6 |
| AI Engineer | sql-for-engineers, git-branches-merging, writing-tests, code-review-practice, portfolio-job-search | 9 to 10 (228 to 241 hours) |

Changes from the plan above, and why:
- **Governance and Product Manager roadmaps got no portfolio lesson.** portfolio-job-search is about GitHub projects and engineering case studies, so it does not fit them. A non-coding portfolio lesson is a candidate for Phase 2.
- **security-privacy was not added to Automation** (a P2 lesson on an automation roadmap that tops out at I3).
- **Months are not recomputed by a formula.** Roadmaps run 15 to 25 hours a month (Forward Deployed Engineer is the exception at 49), so months changed only where the new hours pushed a roadmap past that band: Agentic AI Expert and AI Engineer.
- Stage titles are not translated (only ids live in the goal files), so the new stage needed no translation work.
- Of the 18 lessons still on no roadmap, 4 are tool lessons (images, animation, video, vibe coding) and 14 are coding-interview, system design and code-quality lessons. Most of those are offered on coding roadmaps through the interview tracks; git-undo-and-history is on neither and could sit next to git-branches-merging on AI Engineer.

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

## Phase 2 pilot as built (17 to 18 Dec): ranking-recommendation-systems

What a new lesson touches (use this list for the other six): `content/stops/<level>/<id>.mdx`; three check questions in `content/questions/checks/<id>-1..3.yaml`; a resource YAML when no existing resource fits; the roadmap's goal YAML; `npm run code:lessons` (regenerates `src/lib/playground/lesson-code.json`); four translations in `content/translations/{hi,ta,hinglish,tanglish}/<id>.mdx`. An explainer script and a video are not required, so they wait for the owner's video round.

How the pilot was made, so the rest can follow it:
- **Facts come from pages that were actually read.** The Google recommendation-systems course pages were fetched (the host `developers.google.com` was added to the environment's allowed hosts, owner approved) and the lesson says only what they say, plus what the lesson's own code shows.
- **Every number comes from a real run.** The bookshop example was run with python3; the lesson says it is a toy.
- **Check questions:** three scenario stems, the correct option is never the longest (checked by script), correct answers c, a, d.
- **No false human sign-off.** `reviewed_by` and `verified_by` say "Pending owner review" on the lesson, its three questions and the new resource. Each is a launch gap that the owner clears by reading them.
- **Translations:** Hindi and Tamil from the English, Hinglish from the Hindi and Tanglish from the Tamil, as the translation plan says. Each passes `content:validate`, the MDX compile test and `translations:status --check` for code and numbers. The `--check` command still reports "code block 1 differs" for the translated `compare` table, as it does for every existing translation that has one; the Python block and numbers match.
- **Placed on the ML Engineer roadmap** in a new stage "Ranking and recommendations" (the forecasting lesson can join it).
- **Model:** written on Sonnet 5.5 with an Opus 5.5 advisor reviewing the approach and the checks. No Opus subagents were used. The owner is asked to judge the quality, above all the Tamil and Hindi, before the other six lessons.

## Phase 2 as built (18 Dec): all seven lessons

All seven are on the branch with five files each (English, Hindi, Tamil, Hinglish, Tanglish), three check questions each and, where needed, a new resource:

| Lesson | Level | Roadmap | Basis for the facts |
|---|---|---|---|
| ranking-recommendation-systems | P1 | ML Engineer | Google's Recommendation Systems course pages, read in full |
| time-series-forecasting | P1 | ML Engineer | The forecaster's toolbox chapter of Forecasting: Principles and Practice (fpp3), read in full |
| ai-security-interviews | P1 | AI Security Engineer | The repo's own fact-checked answers for the role's 25 interview questions |
| ai-governance-interviews | P1 | AI Governance Specialist | The same, for the governance role |
| ai-automation-interviews | I2 | AI Automation Specialist | The same, for the automation role |
| agentic-ai-interviews | P1 | Agentic AI Expert | The same, for the agentic role |
| mlops-interviews | P1 | MLOps Engineer | The same, for the MLOps role |

How they were made, and what to re-check:
- Every code block and every number in the lessons was run with python3. Each lesson has a code task whose starter fails its check and whose solution passes it.
- The check questions never make the correct option the longest (checked by script).
- `reviewed_by` and `verified_by` say "Pending owner review" on the seven lessons, their 21 questions and the two new resources (google-recsys-course, hyndman-fpp3). Each is a launch gap until the owner reads and signs it.
- The interview lessons deliberately say "ask the recruiter what the loop includes" and make no claims about how any real company interviews.
- **No independent passes were run.** The plan called for a separate fact-check pass on the English and a checker pass on Hindi and Tamil. The lessons were written, checked and translated in one session on Sonnet 5.5, with an Opus 5.5 advisor reviewing the approach, because the owner asked for the same way as the pilot and no subagents. The owner should read the Tamil and Hindi first.
- Two hosts were added to the environment's allowed list so sources could be read: developers.google.com and otexts.com.
- New lessons have no explainer script or video yet: 231 of 238 lessons have a video.
- Lessons on no roadmap: 7 of the original 25 were placed in Phase 1; the 7 new lessons are all on a roadmap.
- Months were rechecked after Phase 2 and left as they were: every roadmap stays between about 15 and 25 hours a month (Automation is the highest, at about 24).
