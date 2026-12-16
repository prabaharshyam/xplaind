# The one big bet: the 30-day Proof Sprint

Written 15 Dec 2026, at the owner's request: "what is the one thing we need to improve or implement to make our app greater than the competition". Built from the competitor teardown (12 Dec), fresh web research (15 Dec), and Xplaind's own usage data. Figures are as of 15 Dec 2026; recheck before relying on them.

## The idea in one line

Turn Xplaind from "a place to learn AI" into **"the place that gets you hireable proof in 30 days"**: a dated sprint in which a working professional ships one AI project from their own field, defends it in the AI mock interview, and leaves with a public proof page they put on their resume and LinkedIn.

Every other feature (roadmaps, lessons, tutor, resume match) becomes a step inside the sprint, not a separate product.

## Why this, and not more content

### 1. Our own data says nobody reaches the finish line

Last 30 days (PostHog, cookieless) and all time (database), 15 Dec 2026:

| Signal | Number |
| --- | --- |
| Visitors, last 30 days | about 375 people, 1,184 page views (73% direct, 19% Google) |
| Most visited after the home page | the interview pages (85 people), then lessons (65), then roadmaps (51) |
| Accounts, all time | 17 (9 in the last 30 days) |
| Learners with lesson progress | 7, with 15 lessons marked in total |
| AI mock interview reports | 2, from 1 person |
| Paid passes | 2 |
| Project submissions | 0 |
| Certificates | 0 |
| Weekly plan commitments | 0 |
| Learners active on 7 or more days | 3 |

We have 231 lessons, 26 project guides and 10 roadmaps, and the content is not the bottleneck. Nobody finishes, so nobody has an outcome to show, so nobody tells a friend. Adding more lessons (the teardown's "next" items) would not change any number in this table.

### 2. Getting hired needs proof, not courses

- Tech employers get about **110 applications per hire** (SmartRecruiters 2025). Course certificates do not stand out in that pile.
- Hiring managers reject "I completed the LLM course" portfolios. Three or four deployed projects with real metrics (latency, cost per request, retrieval quality) beat ten tutorial clones. These are practitioner posts, not surveys.
- 38% of engineering leaders cut entry-level hiring; portfolios are becoming the top readiness signal (CodePath survey, Fortune, 18 Dec 2025).
- The AI-skills wage premium is **62%**, and highest where AI is combined with domain experience (PwC 2026 AI Jobs Barometer). That is exactly our 70% working professionals: an accountant who ships an invoice-checking agent beats a fresher with a chatbot clone.

### 3. Deadlines and commitment are what make people finish

- Scheduled cohorts finish **53%** of the time against **42%** for self-paced (Ruzuku, 27,156 courses; observational).
- An MIT test that made a course self-paced cut completion by 6% and pass rates by 10%.
- A commitment device raised online course completion by **11 points (about 40%)**; plain reminders did nothing (Cornell).
- Learners who reach a 7-day streak are 3.6 times as likely to finish (Duolingo; correlation).
- People pay for this: AI Hero sells only cohorts (8,500+ engineers, $795 a seat); Maven cohorts sell for $500 to $4,200.

### 4. No competitor owns "learn, then prove, then interview"

| Who | Where they stop |
| --- | --- |
| roadmap.sh, Internals, fanout.sh, LLM Dojo, learnsystem.design, Log2Base2, Agentic Design | Content and labs. No proof, no interview. fanout.sh has just added Jobs and Communities tabs |
| AlgoMaster, Exponent, Final Round AI | Question banks and AI mocks. No project, no proof of work |
| AI Hero, Maven | Cohorts, but $500 to $4,200 and for engineers |
| Springboard, Interview Kickstart | Job guarantees at $5,000 to $13,000, with refund complaints and conditional guarantees |

Xplaind already has every piece needed to connect the three: roadmaps, project guides, project review, the AI voice interviewer with a scored report, the resume-to-job matcher, certificates, and public profiles (`/u/[handle]`). Nobody else can join them at $49 for six months.

### 5. It also fixes distribution, which is our biggest gap

The teardown's top finding was that competitors win on reach. A proof page is shareable by design: every finisher posts "I shipped this, here is my interview score" on LinkedIn, with Xplaind's name on it. One finished learner is worth more marketing than another 20 lessons, and each sprint produces stories for the testimonials page (we have 5).

## What the Proof Sprint is

A 30-day sprint that starts the day the learner joins, with a fixed end date shown everywhere, so every learner has a deadline. (The first draft used fixed monthly start dates; on 16 Dec the owner chose a personal start, so nobody waits.)

1. **Day 1: pick your project.** Choose your field (we already have /switch) and get three project ideas that use AI in that work, from the existing 26 guides.
2. **Weeks 1 to 3: build it.** The roadmap shows only the lessons this project needs, about 10, not 231. One weekly check-in: "what did you ship this week?", with the streak and a Monday email.
3. **Week 4: ship and measure.** Deploy the project and record 2 or 3 real numbers (accuracy on 20 test cases, cost per run, time saved). Project review checks it.
4. **Day 30: defend it.** A mock interview mode where Zarina asks about your own project ("why this model, how did you test it, what fails"). That is the question every AI hiring loop asks.
5. **Your proof page.** One public page: the problem, the demo link, the numbers, the interview score and the verified certificate. One click puts it on LinkedIn and the resume matcher cites it.

## Money

- **Free:** joining a sprint, the lessons and the project guide (free first, as the PRD requires).
- **Pro:** the project-defence interview, project review, the proof page with the verified certificate and resume match. That is the moment a learner most wants Pro, rather than an AI helper on day 1.
- **Later:** a paid "sprint pass" or a small group with a human reviewer, once the free sprints show completion.

## What it costs to build

Mostly existing parts, so the build is small:

- **Already built:** project guides, project submissions and AI review, the voice interviewer, certificates, public profiles, weekly email, streaks.
- **New:**
  - a personal sprint clock and a sprint page
  - a project-only lesson list per project
  - a weekly "what did you ship" check-in
  - a project-defence interview mode (a new prompt on the existing interviewer)
  - the proof page, which joins the existing profile, project and report
- **Running cost:** no new services. AI cost rises only when people use the interviewer, which is Pro.

## How we will know it works

Measure these per sprint, not visitors:

| Measure | Today | Target for the first 3 sprints |
| --- | --- | --- |
| Learners who join a sprint | none (there are no sprints yet) | 30 per sprint |
| Projects shipped | 0 | 10 per sprint (one in three) |
| Project-defence interviews | 0 | 8 per sprint |
| Proof pages shared to LinkedIn | 0 | 5 per sprint |
| Paid passes | 2 all time | 3 per sprint |

If fewer than 1 in 5 who join a sprint ship a project, the format is wrong: fix the sprint before spending on reach.

## What it does not replace

The teardown's free reach work is still worth doing. But the YouTube channel, clips and newsletter should end with "start your 30-day sprint today", which gives someone a reason to act now.

## Sources

- Usage: PostHog project 741489 (pageviews, 30 days, cookieless, so returning visitors cannot be counted), and the Xplaind Supabase database (counts only), 15 Dec 2026.
- Competitors: [competitor-teardown.md](competitor-teardown.md); aihero.dev/cohorts; fanout.sh/updates; algomaster.io; prachub.com (Exponent and AlgoMaster pricing); trustpilot.com/review/finalroundai.com; techinterview.org (Interview Kickstart, Springboard, Oct 2026); maven.com.
- Hiring: SmartRecruiters 2025 benchmarks; Ashby talent trends (referrals: 40% of referred applicants reach interview against 3% inbound); Fortune, 18 Dec 2025 (CodePath survey); PwC 2026 AI Jobs Barometer; LinkedIn Jobs on the Rise 2026.
- Completion: ruzuku.com cohort vs self-paced study; Cornell CHERI working paper 165; Duolingo blog on streaks.
- Not verified: roadmap.sh's latest changelog (blocked from this session); vendor completion claims of 70–96% for cohorts; LLM Dojo's YC link.
