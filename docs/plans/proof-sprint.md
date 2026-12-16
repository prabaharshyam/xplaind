# Plan: the 30-day Proof Sprint (SP-1 to SP-10)

Written 15 Dec 2026, at the owner's request ("plan the Proof Sprint build"). Why we are building it: [../strategy/one-big-bet.md](../strategy/one-big-bet.md). The owner's decisions are at the end (answered 15 Dec).

## What the learner gets

1. **Join** a sprint that starts on a fixed Monday (first one: Monday 4 January 2027).
2. **Pick one project** from their field: three suggestions per /switch field, taken from the 26 project guides.
3. **Learn only what it needs**: the project's own lesson list (each guide already lists its lessons), not 231 lessons.
4. **Check in weekly**: one line, "What did you ship this week?", on the sprint page. A Monday email reminds them.
5. **Ship**: a demo or repo link, a short write-up (the problem and how they built it), and 2 or 3 measured numbers (for example "accuracy on 20 test cases: 85%" or "cost per run: $0.004").
6. **Defend it**: an AI mock interview in which Zarina asks about their own project.
7. **Proof page**: one public page with the problem, demo link, numbers and interview score, plus a Share on LinkedIn button.

## What we reuse

| Piece | Where it is | What changes |
| --- | --- | --- |
| Project guides | `content/projects/*.yaml`, `/projects/[id]` | Nothing; the sprint links to them |
| Lessons per project | the `lessons` field of each guide | Shown as the sprint's lesson list |
| Field to roles | `content/switch/*.yaml` | Add `projects:` (3 per field) |
| Voice interviewer | `src/lib/ai/interview-plan.ts`, `src/app/api/ai/voice/*` | A new "project" mode, the way the resume mode already works (VI-28) |
| Interview reports and share card | `interview_reports`, `src/lib/interview/share.ts` | Add `project_id`; the proof page shows the score card |
| Weekly email | `/api/cron/weekly` (Mondays) | Also sends sprint emails. **No new cron job**: Vercel Hobby allows only 2 and both are used |
| Streak, dashboard | `activity_days`, `src/app/dashboard` | A sprint card on Today |
| LinkedIn share | `linkedInAddUrl`, the share card | Reused for the proof page |

## What is new

### Data (one migration, row-level security and a test for every table)

- **`sprint_entries`**: `user_id`, `sprint_start` (date), `project_id`, `field`, `joined_at`, `shipped_at`, `demo_url` (https), `repo_url` (https), `writeup` (up to 1,200 characters), `numbers` (jsonb, 2 or 3 of {label, value}), `public` (default false), `proof_id` (short random id for the public link). One entry per user per sprint. Learners read and write their own rows only; the proof page reads a row through the server only when `public` is true.
- **`sprint_checkins`**: `user_id`, `sprint_start`, `week` (1 to 4), `shipped` (up to 280 characters), `created_at`. Own rows only.
- **`interview_reports.project_id`**: nullable, so a defence interview links to its project.

### Pure functions (unit tests, no database or UI imports)

- `src/lib/sprint/dates.ts`: the next sprint start (the first Monday of each month, in Asia/Kolkata), the current week of a sprint (1 to 4, then "defend"), and the days left before joining closes. Shown to learners in their local time with `LocalTime`.
- `src/lib/sprint/proof.ts`: checks a shipped entry (https links, 2 or 3 numbers, write-up length) and builds what the proof page shows.

### Pages and routes

- **`/sprint`**: the landing page. Next start date, the five steps as chips, a Join button and the field picker. It is linked from the home hero, `/switch` and the menu.
- **`/sprint/me`**: the learner's sprint. Week by week: the project guide, the lesson list with ticks from `stop_progress`, the weekly check-in box, the ship form, and the Defend button.
- **`/proof/[id]`**: the public proof page. Problem, demo link, numbers, interview score card (if they did a defence interview), name and a Share on LinkedIn button, plus its own share image. Hidden from search engines (noindex); anyone with the link can open it.
- **API**: `POST /api/sprint/join`, `POST /api/sprint/checkin`, `POST /api/sprint/ship`, `POST /api/sprint/public`. Each checks the signed-in user, validates input with Zod and is rate limited like the other routes.
- **Interview "project" mode**: `voicePlanPrompt` gets the project brief, the rubric, the learner's write-up and numbers, with the learner's text passed as data, not instructions. Zarina asks 4 to 6 questions: why this approach, how it was tested, what fails, cost and scale. The report counts as a normal interview report.

### Email (inside the existing Monday cron)

Week 0 "your sprint starts Monday", weeks 1 to 4 "this week: … and tell us what you shipped", week 5 "ship and defend". It uses the existing consent, unsubscribe link and Resend.

### Money

- **Free:** joining, the lesson list, check-ins, shipping, and the proof page without an interview score.
- **Pro:** the full defence interview, whose score goes on the proof page. A free account can use its one 2-question trial as a short defence, so everyone can try it.

### Privacy and rules

- Accounts only, so every sprint learner is 18 or over (PV-2). Nothing is stored for visitors who are not signed in.
- The privacy page (PV-3) and the data export (`/api/export`) add the two new tables.
- The proof page shows only what the learner chose to publish. It is off until they switch it on, and can be turned off again.
- Mobile first at 360 px; WCAG 2.1 AA on `/sprint`, `/sprint/me` and `/proof/[id]`.
- Funnel events (no personal data) through the existing `FunnelPing`: `sprint_view`, `sprint_join`, `sprint_checkin`, `sprint_ship`, `sprint_defend`, `proof_share`.

## Requirement IDs (new PRD rows)

| ID | What |
| --- | --- |
| SP-1 | Sprint dates: the first Monday of each month, 4 weeks plus a defend week |
| SP-2 | `/sprint` landing page and join, with a project picked from the learner's field |
| SP-3 | `/sprint/me`: the project's lessons, guide and week view |
| SP-4 | Weekly check-in |
| SP-5 | Ship form: links, write-up and 2 or 3 numbers |
| SP-6 | Project defence interview mode |
| SP-7 | `/proof/[id]` public proof page with share image and LinkedIn share |
| SP-8 | Sprint emails inside the Monday cron |
| SP-9 | Dashboard sprint card and funnel events |
| SP-10 | Privacy page and data export cover the sprint tables |

## Tests

- Unit: `dates.ts` (month edges, Kolkata, local time display), `proof.ts`, the Zod schemas, the interview project-mode prompt (learner text stays data), and the content schema for `projects:` on switch fields.
- Row-level security: each learner sees only their own `sprint_entries` and `sprint_checkins`; an anonymous visitor sees nothing.
- Browser (Playwright, 360 px): join, check in, ship, switch the proof page on, then open `/proof/[id]` signed out; an accessibility scan on all three pages; no sideways scroll.
- `npm run check` and `content:validate` before the PR.

## Cost

- **New services:** none. Supabase, Resend and the voice interviewer are already paid for or free.
- **Vercel:** one pull request, one preview build and one production build. Still 2 cron jobs.
- **Email:** at most 6 sprint emails per learner per sprint. Resend's free plan (3,000 a month) covers about 500 learners a month.
- **AI:** only Pro defence interviews use the model, as interviews do today.

## Order of work (one batch, one pull request)

1. Migration and row-level security tests; `dates.ts` and `proof.ts` with tests; `projects:` on the six switch fields.
2. `/sprint`, join and `/sprint/me` with check-ins.
3. Ship form and `/proof/[id]` with its share image.
4. Interview project mode.
5. Monday emails, dashboard card, funnel events, privacy and export.
6. PRD rows SP-1 to SP-10, the decisions note and the handover; browser tests; one PR and a preview link.

## Launch checklist (owner)

- Run the migration in production after merge (as with the earlier migrations).
- Announce the 4 January sprint on LinkedIn and Instagram; joining opens as soon as it is merged.
- After the first sprint, check the targets in [../strategy/one-big-bet.md](../strategy/one-big-bet.md): if fewer than 1 in 5 learners ship, change the format before spending on reach.

## Owner decisions (answered 15 Dec 2026)

1. **How often sprints start:** monthly, on the first Monday. **Changed 16 Dec (owner):** a sprint starts the day the learner joins, with a personal 30-day clock and a visible end date; a monthly group start can come later, once there are enough learners for a group.
2. **Proof pages in search engines:** hidden (noindex). Anyone with the link can open the page.
3. **The defence interview for free accounts:** a 2-question trial; the full scored defence is Pro.
4. **AI review of the project:** none. The defence interview reviews the write-up and numbers; CT-2 stands.

The plan above is final with these answers. Build it as one batch.
