# Xplaind handover

Written 2026-11-08, after PR 43. **Last updated 2026-12-05 (CQ-5: Hindi translations done for all 231 lessons, merged; Tamil next, then Hinglish and Tanglish; before it, HD-4: the home role cards lose the stage dots, which read as unstarted progress, and show the icon again; before it, HD-3: phases C and D of the crisp look: a sharp 3D road, larger story screens, roadmap routes on the role cards, no monospace index labels, big counts, a mint languages band, `max-w-page` on every page; before it, HD-2: review cards all one height, reviews on the dark band and the counts on the light page, page ground eased to `#f8f7f3` for AA; before it, HD-1 phases A and B: crisper contrast, larger type, a wider page and one dark band on home and pricing, the whole site scales up on large monitors, no blur on arrival; phases C and D pending; before it, PAY-19: the ₹99 7-day pass is no longer sold and its marketing lines are gone; before it, the 127 December lessons marked reviewed by the owner, `reviewed_on: 2026-12-04`; before it, PAY-18: the AI tutor and Ask your notes on Opus 5.5, free accounts get 5 tutor questions a day and 3 resume reviews, monthly AI cap US$90; before it, section 12 re-verified against the database, Vercel and GitHub and rewritten: Razorpay live, GST decided, lawyer recheck done, test pass removed, promo codes end 31 Dec; before it, content quality job, English done: all 231 lessons rewritten, fact-checked, with scenario check questions, CQ-2 to CQ-4; translations of the 127 December lessons and the 24 never-translated ones are next, CQ-5, plan and ready prompt in docs/plans/translation-sync.md; before it, the /switch page and six field pages redesigned, SW-5; before it, home page set-pieces: a scroll story with a sticky app window, a self-running sample interview report, a promise line that fills as you scroll and letter-roll hovers, MO-9; before it, the polish pack: 17 small hover, scroll and entrance effects, MO-8; before it, the home page's field cards became one chooser with roles and first month, SW-4; before it, lesson prices and the rupee rate aligned across lessons, RM-6; before it, 160 lessons have a "Write the code" task checked in the browser, PG-7; before it, from any job, students second, "learn AI online" in the hero and titles, SW-3; clearer drill options, DR-2; before it, repositioned for working professionals moving into AI, SW-1 and SW-2: /switch and four field pages, new home hero; before it, owner metrics, MX-1, and the daily drill, DR-1; before it, AI interview round 2, VI-28 to VI-33: resume interviews, rounds, company style, tough mode, a shorter start, shareable score cards, a quality-check kit; before it, no AI project review: a submitted project link counts for the certificate, CT-2; Claude certifications added, CE-1; before it, AI interview, VI-24 to VI-27: saved reports in My interviews, drop-off counts, "Get report", practise an answer again, lesson links for missed points; before it, smaller free trial, PAY-17: 1 resume review, 2 tutor, 2 grading, 2 Ask your notes, on the preview branch; before it, positioning, PS-1 to PS-6: the site leads from roadmaps and lessons to the paid mock interview and resume review, merged; before it, content quality job, CQ-1 to CQ-7: audit of all content in docs/review/content-audit-2026-11.md, 104 lessons rewritten, fact-checked, retranslated and translation-checked in four languages (pilot, batch 1 and batch 2), checked by the owner on 29 Nov; before it, moving pictures in the home deck, UX-26; before it, merged in PR 169, the header streak shows only inside the app, APP-8; before it, the app for signed-in learners, APP-0 to APP-7, merged in PR 167: test seam, app frame, small animations, app Home, notes workspace, compact headers; plan in docs/plans/app-experience.md; before it: pastel palette UX-23, light mode by default UX-24, StudyFetch-style docking menu bar UX-25; less text, more to see across the site UX-22, pricing benefits as a slider UX-21, even menu spacing NV-12, after PR 165 merged; PR 165: the full footer again, redesigned, FT-2; owner batch on the preview branch: focus timer FC-1, one text scale UX-20, Next.js 16.4.6 SC-6, light mock interview page VI-22, no demo conversation on phones VI-23, Questions preview for visitors IP-8; before it, Study from my notes & books as study sets, Part 2 Phase 1, on the preview branch: study sets MB-13 and MB-14, AI notes MB-15, card kinds MB-16, confidence MB-17; under it the StudyFetch-inspired design pass, Part 1, also unmerged: tool colours UX-13, product frames UX-14, small motion UX-15, dark proof band UX-16, Explore more tools UX-17, shorter banners UX-18, warm page UX-19; before it, PR 164 merged: audit items 4 to 12 built on the preview branch: shorter home page HM-7 and LT-5, dashboard tabs DB-1, Library, Projects, Videos and Jobs as toolbars and rows LY-3 PJ-1 VD-4 JB-5, one level of box UX-12, no decoration on phones UX-10, one Read in control LT-4, pricing copy PAY-15, site buttons UX-11, four menu groups NV-10, phone tab bar NV-11; before them, three audit defects fixed on the same branch: paged Questions list IP-7, pricing table on phones PAY-14, simulator start button VI-21; before them the Interview menu and Questions app, IP-6, PR 163; the sign-in fix AC-13, PR 162, and the plan page redesign PREP-9, PR 161)** (the build moved to a second Claude account on 16 Nov, started from this file and the PR list). Its job: let a new Claude account, attached to this repository with no memory of earlier chats, understand the product, the owner, the code, the rules and the unfinished work, and carry on building.

**Keep this file current.** At the end of every slice, update the "Last updated" line above, section 8 (what is built), section 12 (what is pending), section 13 (timeline) and, when you learn something the hard way, section 11. The owner asked for this on 16 Nov, and `CLAUDE.md` says so too.

If you are that Claude: read this file first, then `CLAUDE.md`, `AGENTS.md`, and the requirement rows in `docs/PRD.md` for whatever you are about to change. The rest of `docs/` is background; section 14 says what each file is.

This document holds no secrets and must never hold any. Keys live in Vercel and Supabase settings, not in the repo.

---

## 1. First hour checklist

1. Read `CLAUDE.md` (the project rules, short) and `AGENTS.md` (Next.js 16 is not the Next.js you know; read `node_modules/next/dist/docs/` before writing framework code).
2. Run `npm install`, then `npm run check` (lint, typecheck, unit tests, content validation). Everything should pass.
3. Run `npm run dev` and open the home page, a roadmap (`/roadmap/ai-engineer`), a lesson (`/stop/rag-app`), `/videos`, `/interview`. Look at it in light and dark, at 360 px wide and at desktop width. Most owner feedback is about how pages look and read.
4. Skim `docs/PRD.md` headings and the newest rows (NV-8, IP-4, LY-1, LY-2, UX-7, LT-1, LT-2, BR-10, PAY-7 to PAY-11, CG-1, RZ-1, BIZ-1, IR-1, PR-1, CT-1, IL-1, PP-1, then FOCUS-2, MB-8 to MB-10, LQ-1 to LQ-7). Requirement IDs such as `RM-2` are the spec and go at the start of every commit message. IDs must be unique: search the PRD before inventing one (on 16 Nov `LB-1` and `LB-2` turned out to be taken by the papers library).
5. Read section 3 (the owner) and section 12 (what is pending) before proposing anything. Read the migrations note at the top of section 9: every migration in the repo was applied to production on 16 Nov, and a new one must be applied (and recorded there) when you add it.

Starter prompt you can paste into a new Claude session:

> You are taking over the Xplaind repository from a previous Claude account. Read `docs/HANDOVER.md` fully, then `CLAUDE.md`, `AGENTS.md` and the newest rows of `docs/PRD.md`. Run `npm run check` to confirm the baseline. Then tell me in a few plain sentences what the product is, what is pending, and what you would do next. Do not change anything until I confirm. Merge only when I say "merge it" (or "open PR and merge it").

---

## 2. The product

**Xplaind** (https://xplaind.in) is a free-first, plain-English AI learning platform for India. Positioning decided on 2026-11-08 (FOCUS-1): **a one-stop platform for AI education**. It is not a general interview-prep or system-design site.

What a learner gets:

- **Nine role roadmaps** (AI Engineer, Generative AI and LLM Engineer, Forward Deployed Engineer, AI Product Manager, Agentic AI Engineer, AI Automation Specialist, AI Governance and Compliance Specialist, Machine Learning Engineer, MLOps Engineer). Each is an ordered route through one shared library of lessons.
- **206 lessons**, each in one format: a one-sentence answer, what it is, how it works, a worked example, common mistakes, practice, key terms, a best course, videos, a quick check, and an AI tutor. Most are "deep lessons" with a diagram, a table, flashcards and an exercise.
- **Every lesson in four more languages (LT-1, 15 to 16 Nov)**: everyday spoken Tamil (தமிழ்) and Hindi (हिन्दी) in their own scripts, and Tanglish and Hinglish (the same Tamil and Hindi written in English letters). Each has its own page at `/stop/<id>/<lang>` with `hreflang` links and a "Read in" switch. Videos, courses and the quick check stay in English. The drafts are AI-written and wait for a native-speaker review (see 12).
- **Learning tools**: one Library page (lessons, 373 video lessons and 348 skills, searchable, plus a "By topic" view), a glossary of 352 terms, 23 guided projects, videos filterable by topic, papers and free books, a Python playground that runs in the browser, a weekly study plan, and a placement test (with a 2-minute quick version).
- **Interview practice**: a question bank (205 questions with rubrics), flashcards, a timed mock interview with browser speech-to-text and a report, 28 interview patterns, and 10 worked system design answers.
- **AI tools** (need Claude API keys on the server, and are part of the paid Pro passes, PAY-10): an AI tutor that can explain in ten Indian languages (IL-1), "study from my notes and books" (turn a PDF into a test and flashcards), a resume review with job match (JM-1), answer grading, and AI review of guided projects (PR-1).
- **Outcomes** (14 Nov, behind Pro or an account): an interview readiness score (IR-1), a verified certificate per role (CT-1), a public learner profile (PF-1, opt-in), progress nudges (NG-1), a plan that fills the weeks before an interview date (PP-1), learner outcome stories (OS-1) and a colleges and batches page (CB-1).
- **Money**: Pro passes (7 days ₹99, 30 days ₹249, 6 months ₹999, 12 months ₹1,499) through Cashfree or Razorpay (one live at a time), promo codes, referrals, and a pricing page that sells on outcomes. The business is ZEREH Ventures (BIZ-1). Learning content is free with a free account; AI tools are Pro (CG-1, PAY-10).
- **Career**: jobs and salaries by role, live openings.
- **Accounts** (Supabase): sign-ups are open (since 10 Nov). Progress saved to the account, roadmap PDF downloads, weekly email plan. A signed-in learner is signed out after 7 days idle or 30 days in all (AC-13).
- Trust rules: no ads, no sponsored placement, no paid ranking, affiliate links (books only) are labelled and never change order, prices always show the date they were checked. Xplaind itself is never called "free" in titles, headings or buttons (SE-8); "free" stays only as a fact about an outside course or book.
- **Look**: deep teal with a brass accent (BR-10, 14 Nov), calm-authority voice. A loading screen with the animated Xplaind X shows on every page load, page change and language switch (UX-7).

Who it is for: learners in India, from freshers and career-switchers with no coding background to working engineers. Tone: plain English, short sentences, Indian examples (Chennai, Pune, Bengaluru, rupees, UPI).

Scope decisions to respect:

- **System design stays at the basics** (FOCUS-1). The 6 system design lessons, 28 interview patterns and 10 worked answers stay. Build no more system design content or features, for example no system design mock interview. One exception since 26 Nov (owner decision): interview questions on designing AI systems may be added to the question bank.
- **Pro plan pop-ups were deliberately skipped.** Do not add upsell pop-ups unless asked.
- **No XP, ranks or badges.** A streak and progress counts only.
- **Cheatsheets are paused** (CS-3). The 12 sheets are still in `content/cheatsheets` and validate, but there are no pages.

---

## 3. The owner and how they work

- **Always end a visual change with the preview link (owner, 27 Nov: "do this at the end of any visual change, don't make me ask for it").** After pushing, check the branch deployment is READY on Vercel and give https://xplaind-git-claude-elegant-davinci-ouxafr-zaiphr.vercel.app with a short list of what to look at.
**Owner:** Shyam Prabahar (prabaharshyam@gmail.com), solo founder. The About page has his story.

How he works with Claude:

- He gives numbered lists of changes, often with screenshots of the live site. Do the list, show the result, then wait. He says **"merge it"** or **"open PR and merge it"** when he wants a pull request merged. **Do not open or merge a PR without those words.** Push the branch, say what is on it, and ask.
- He moved the build to a second Claude account on 16 Nov because the first one hit its weekly limit; he is on a Max plan, so he is happy for big jobs to run as large parallel batches ("increase the batch size and finish it quickly"). He asked to use a separate chat per task and a smaller model (Sonnet) for high-volume work such as translations, and the stronger model for building features.
- He has external accounts that Claude cannot reach (Vercel, Supabase dashboard, Cashfree, Razorpay, Resend, GoDaddy, Google Search Console). When a fix needs one, say exactly what to click or run.
- He answers questions briefly. Prefer one clear recommendation over a menu. Ask only when the answer changes what you do.
- He often reads or listens on a phone or while driving: plain sentences, short paragraphs, no heavy formatting in chat replies.
- He wants minimal, clean UI, in the spirit of DataCamp (the reference he named), with fewer badges and less text. Keep the home page road and the particle headers; the rest is plain white or dark pages with flat cards.
- He cares about **honesty**. Real testimonials only (he supplied five), never invented reviews or stats. AI-drafted content needs his review before it is published; on 17 Nov he signed off every page and asked for all draft labels to go (ED-10).
- He buys domains and tools he does not end up using, so keep scope tight and avoid waste.
- Never ask learners their background (IT, marketing). The placement test finds the level. Ask only goal and weekly hours.
- Prefer free and very low-cost courses (the price cap in the content rules is 900 rupees, `PRICE_CAP_INR`), and make the value feel high.

Standing rules (also in `CLAUDE.md`):

- Editorial content lives in `content/` as files, validated by Zod. Never in the database.
- No ads, sponsored placement, or tracking beyond the analytics chosen in the PRD.
- Under-18 learners get no account and nothing stored on the server (PV-2).
- Code that ranks or orders resources must never read affiliate or commission fields (ED-2). The test for it must stay.
- Never show a price without its check date (RM-6).
- Weeks and dates use Asia/Kolkata.
- Mobile first at 360 px. WCAG 2.1 AA on the test, result, roadmap and stop pages (and in practice every page; the browser tests scan many).
- Commit messages start with the requirement ID.
- If the PRD is ambiguous or two requirements conflict, **stop and ask**. Do not guess.
- No model identifiers or session metadata in code comments, docs or PR text beyond the commit trailers the tooling adds.

Review sign-off: AI-drafted content carries `drafted_with_ai: true` and `reviewed_by: "UNREVIEWED"` until the owner says he reviewed it. Then set `reviewed_by: "Shyam Prabahar"` and `reviewed_on` to today (India time). Only mark what he actually said he reviewed. On 2026-11-08 he approved the 3 book-informed lessons and the 7 software engineering and Git lessons (with their quiz questions and glossary terms).

---

## 4. Accounts, services and where things live

| Thing | Where | Notes |
| --- | --- | --- |
| Code | GitHub `prabaharshyam/xplaind`, default branch `main` | Squash-merge pull requests. CI in `.github/workflows/ci.yml` |
| Hosting | Vercel, team `zaiphr`, project `xplaind` | Production at https://xplaind.in (and `www`, which redirects with a 308). Every push to a branch gets a preview at `xplaind-git-<branch>-zaiphr.vercel.app`. The Vercel bot comments on each PR when the preview is ready. The same team hosts two other projects (`zaiphr`, `zohrae`); do not touch them |
| DNS and certificates | Domain DNS at GoDaddy (nameservers `ns13`/`ns14.domaincontrol.com`) | Checked 16 Nov: `xplaind.in` has one A record, `216.198.79.1`, no AAAA, no CAA; `www` is a CNAME to Vercel. Vercel certificates for both names auto-renew and run to Jan 2027. If a visitor sees `ERR_CERT_AUTHORITY_INVALID`, the site side was fine; ask which network they were on (see 11) |
| Database and sign-in | Supabase project named `Xplaind` (reference `blgqdjtbzhrtiohepmvn`), the older one called `Zaiphr Website` is a different site | Postgres with row-level security, auth with Google, GitHub, email and password, email link. Set-up steps in `docs/supabase-setup.md` |
| Email | Resend | Used for the weekly "Commit to 90 days" emails (`/api/cron/weekly`). Needs a verified sending domain |
| AI | Anthropic API | Server-side only. Monthly spend cap and kill switch in settings. Default model is set in `src/lib/ai` and the `AI_MODEL` variable |
| Domain | `xplaind.in` | Older docs say `xplaind.ai`; the live domain is `.in` |
| Community | WhatsApp group, link in `content/community` | The Community page was removed; the site links straight to WhatsApp |
| Affiliate | Amazon Associates India | `AMAZON_IN_TAG` (set, 12 Nov). Books only |
| OAuth | Google Cloud OAuth client, GitHub OAuth app | Callbacks point at the Supabase auth URL |

**Environment variables.** Names only. Values live in Vercel (Settings, Environment Variables) and in `.env.local` for local runs. `.env.example` lists most of them.

| Name | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL for sitemap, canonical links, email links |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public Supabase settings |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret.** Server-only database access |
| `NEXT_PUBLIC_SIGNUPS_OPEN` | `true` opens sign-ups. Unset keeps the whole site running without accounts (SU-4). Check its current state in Vercel |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Lets "Continue with Google" show xplaind.in |
| `ANTHROPIC_API_KEY` | **Secret.** AI features |
| `AI_MONTHLY_CAP_USD`, `AI_KILL_SWITCH`, `AI_MODEL`, `AI_FAST_MODEL` | Spend cap, instant off switch, optional model overrides (main model and the fast model for the tutor and Ask your notes) |
| `PAYMENTS_MODE` | `sandbox` or `production` turns Pro passes on (PAY-1). Empty keeps Pro closed |
| `PAYMENTS_PROVIDER` | `razorpay` or `cashfree`. Unset: Razorpay when its keys exist (RZ-1). Only one gateway is live |
| `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY` | **Secret.** Cashfree Payment Gateway keys; sandbox and live keys differ |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` | **Secret.** Razorpay keys (`rzp_test_` or `rzp_live_` must match `PAYMENTS_MODE`) and the webhook secret |
| `RESEND_API_KEY` | **Secret.** Weekly emails |
| `CRON_SECRET` | **Secret.** Protects `/api/cron/weekly`; Vercel sends it as a bearer token |
| `COMMIT_EMAIL_FROM` | Optional sender, default `Xplaind <hello@xplaind.in>` |
| `AMAZON_IN_TAG` | Affiliate tag for book links |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Contact address shown on the site |
| `ALLOW_INDEXING`, `DISALLOW_INDEXING` | Search engine control. Production is open to search engines unless `DISALLOW_INDEXING=1`; previews are never indexed |
| `CONTENT_LAUNCH=1` | Makes content validation strict (see 7) |
| `PW_CHROMIUM_PATH`, `CI` | Test tooling only |

The repository alone cannot tell you which of these are set in production or which Supabase migrations have been run. **Ask the owner or check Vercel and Supabase before assuming.**

Vercel cron: `vercel.json` runs `/api/cron/weekly` every Monday 03:00 UTC (08:30 India time).

---

## 5. Stack and architecture

- **Next.js 16** (App Router, Turbopack, **Cache Components on**), React, TypeScript strict, Tailwind 4, Zod, Vitest, Playwright with axe, GitHub Actions. Fonts are self-hosted (`geist`, Bricolage Grotesque) because Google Fonts fetch fails at build.
- **Cache Components rules you will hit:** reading runtime data (`searchParams`, cookies) in a page must happen inside a `Suspense` boundary, or the build fails ("uncached or runtime data during prerendering"). Run `npx next typegen` after adding or removing a route, or `PageProps` types and `.next/types` fail.
- **Content is read from files at build time** by `src/lib/content` (loader, Zod schemas, cross-file validator). Pages are static where possible.
- **Pure logic, no UI or database imports, with unit tests:** placement scoring and next-five-steps (`src/lib/placement`, `src/lib/roadmap`), video filtering (`src/lib/videos`), interview scoring, commitment emails (`src/lib/commit/plan.ts`). Keep it that way.
- **Language models:** `CLAUDE.md` says "Release 1 makes no language-model calls at run time". The owner later asked for the AI tools (2026-10-26, `docs/decisions.md`, "AI features with Claude"), so they exist as opt-in features behind a monthly spend cap, a kill switch, daily limits and input guards (`src/lib/ai`, migration `20261026000000_ai_guard.sql`). The core learning flow (roadmaps, lessons, tests, mock interview report) does not call a model. Nothing generated is stored on the server.
- **Supabase:** every table has row-level security and a test for it (`supabase/tests/rls.test.ts`). The learner role can read only its own rows. Server routes use the service role through `src/lib/supabase/server.ts` (`adminClient()`), always with explicit column lists.
- **Visuals:** the home page is a 3D road flight (three.js, `src/components/three`); page headers show particle sculptures. Lenis is the only smooth-scroll engine; GSAP drives motion. Card covers are drawn as line art in code (`src/components/art/line-art.tsx`). Respect `prefers-reduced-motion`.
- **Video lessons** play in a privacy-friendly embed (`youtube-nocookie`) that loads only after the learner presses play; thumbnails come through the Next image server. The iframe is sandboxed (`PLAYER_SANDBOX` in `src/lib/content/media.ts`, VD-3): scripts, storage and fullscreen are allowed, pop-ups and top navigation are not, so the YouTube logo, title and "Watch on YouTube" links do nothing instead of opening youtube.com. Do not cover YouTube's branding with an overlay (its embed rules forbid it) and do not add `allow-popups` back.
- **Search and AI answer visibility:** sitemap, `llms.txt`, `llms-full.txt`, structured data, canonical links (SE-1 to SE-7 in the PRD).

---

## 6. Repo map

| Path | What it holds |
| --- | --- |
| `src/app` | Pages and API routes (App Router). One folder per route |
| `src/components` | Shared UI: `art` (covers, icons, line art), `home`, `roadmap`, `three`, `motion`, `ai`, `account`, `bot`, `playground` |
| `src/lib` | Logic: `content` (schemas, loader, validator, library), `placement`, `roadmap`, `interview`, `ai`, `account`, `supabase`, `commit`, `videos`, `plan`, `practice`, `nav.ts`, `themes.ts`, `levels.ts`, `dates.ts` |
| `content` | All editorial content, see 7 |
| `supabase/migrations`, `supabase/tests` | SQL migrations and row-level security tests |
| `e2e` | Playwright tests (Chromium at 360 px; some tests resize) |
| `scripts` | `content-validate.ts`, `check-traces.ts`, `fetch-video-views.ts` |
| `docs` | PRD and notes, see 14 |
| `public` | Brand assets, founder photo, blog images |
| `.claude/skills` | Design, 3D and motion skills for Claude Code (see `CLAUDE.md`) |
| `preview` | Early screenshots (historic) |

Scripts (`package.json`): `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:e2e`, `test:db`, `check` (lint, typecheck, unit tests, content validate), `content:validate`, `check:traces`, `videos:views`.

Navigation lives in `src/lib/nav.ts` (groups: Learn, Practice, Interview, Career, AI Studio, and the standalone "Pricing" link, `PRO_LINK`). Library and Topics are one menu item (LY-2); practice cards are only under Practice; interview patterns and system design answers are last in Interview (IP-4). A test (`nav.test.ts`) and the sitemap test (`src/app/sitemap.test.ts`) fail if a public route is added without being listed or if a private one leaks into the sitemap; a page that only redirects (such as `/topics`) goes in that test's `REDIRECTS` list.

Other places worth knowing: `src/lib/nav-feedback.ts` (which clicks start a page change, shared by the top bar and the loading screen), `src/components/page-loader*.tsx` (the loading screen, UX-7), `src/lib/library-order.ts` (the Library's order, LY-1), `src/lib/business.ts` (legal name, GSTIN, contact), `src/lib/billing` (passes, promo codes, referrals, gateways), `src/lib/seo.ts` (titles and descriptions).

---

## 7. The content system

Editorial content is files, never database rows. Run `npm run content:validate` after every content change; add `-- --launch` (or `CONTENT_LAUNCH=1`) for the strict launch mode, where every missing human sign-off becomes an error. In development mode the same gaps are a to-do list (about 430 items at the time of writing).

Snapshot (2026-11-16): 206 lessons, 774 resources, 54 placement questions, 504 check questions, 205 interview questions, 34 books, 352 glossary terms, 9 paths, 23 guided projects, 28 interview patterns, 10 system design answers, 15 featured channels, 12 cheatsheets (paused), 373 video lessons and 348 skills in the Library (927 items in all). Each of the 206 lessons also has four translations (824 files). Counts come from `npm run content:validate`, which prints them; refresh this line when they change.

| Folder | What | Notes |
| --- | --- | --- |
| `content/stops/<level>/<id>.mdx` | Lessons. Level folders B1 to P3 | Front matter plus an MDX body. See the rules below |
| `content/resources/<id>.yaml` | Courses, videos, articles, docs, books, tools | YouTube ones are `yt-*`. A URL may appear only once |
| `content/goals/<path>.yaml` | The nine role roadmaps | Stages (or levels for the GenAI path) listing lesson ids, plus guide projects |
| `content/levels/levels.yaml` | The B1 to P3 ladder and its topics | `gap_tags` on lessons must be topic ids from here |
| `content/glossary/<id>.yaml` | Glossary terms | A lesson's `key_terms` must exist here |
| `content/questions/{placement,checks,interview}` | Placement test, lesson quizzes, interview questions | Interview questions carry rubrics |
| `content/projects/*.yaml` | Guided projects | |
| `content/interview/{patterns,designs}` | Interview patterns and worked designs | Diagrams written in the flow DSL |
| `content/channels/*.yaml` | Featured YouTube channels and videos | |
| `content/blog/*.mdx` | Blog posts | |
| `content/books`, `certifications`, `jobs`, `library`, `community` | Books (affiliate), exams, salary data, papers and free books list, community link | |
| `content/testimonials/testimonials.yaml` | Real user words | See below |
| `content/video-views.yaml` | Public YouTube view counts by video id | Written by `npm run videos:views`. Do not edit by hand |
| `content/cheatsheets/*.yaml` | Paused feature's data | Kept so it can come back |
| `content/translations/<lang>/<id>.mdx` | A lesson in another language. `<lang>` is `ta`, `hi`, `tanglish` or `hinglish` | One file per lesson per language, 206 each. See "Translations" below |

**Deep lesson rules** (the validator enforces them): 1000 to 3000 words; `answer` at most 200 characters; at least one diagram written in a `flow` code block and at least one table; 6 to 10 flashcards; an exercise with answers; at least 2 `key_terms` that exist in the glossary; the required `##` headings in order (What it is, How it works, A worked example, Common mistakes, Practice); extra `##` sections may sit between them (for example "When not to use it", "From demo to production"); every referenced resource must exist; headings start at `##`. A lesson's `check` is either three multiple-choice question ids (files in `content/questions/checks/`, `stop_id` must match) or a project brief.

**Flow diagram DSL** (parsed by `src/lib/diagram/flow.ts`): `A -> B`, `A -[label]-> B`, `Name | note` for a second line, names ending in `?` are decisions, `title:` and `dir: LR` lines. Avoid `|` and `->` inside text.

**Translations (LT-1).** A translation's front matter holds `id`, `lang`, `title`, `outcome`, `answer`, `why_it_matters`, `flashcards`, `exercise`, `ask`, `translated_on` and (once a native speaker checks it) `reviewed_by`; the body has the same `##` sections as the English lesson, in the same order. Style: everyday spoken language the way people talk at work, English kept for technical terms, product names, code and numbers; Tanglish and Hinglish are the same wording in English letters. `content:validate` fails a translation whose number of parts, flashcards or exercise questions differs from the English, or whose lesson does not exist. Quote YAML strings and avoid unescaped inner double quotes (the usual cause of a failed file). A language's "Read in" link shows only if that language has the lesson. To add translations for a new lesson: write the four files, run `content:validate`, and use `/stop/<id>/<lang>` to check. The last 45 Tamil and Hindi lessons and the last 165 Tanglish and Hinglish lessons (16 Nov) were drafted by parallel sub-agents; many of the Tanglish and Hinglish ones were written from the English lesson alone, without reading the Tamil or Hindi version, so the same idea can be worded differently across the four versions of a lesson. That is a known thing for the reviewer to even out. How the earlier batches were drafted is not recorded.

**Testimonials** are the owner's real users' words. Never invent or reword. A card shows an `excerpt` made only of the person's own words with `…` where text is skipped, and `content:validate` fails if any excerpt piece is not word for word in `quote`.

**Videos page** reads `content/video-views.yaml`. 300 of 381 video ids have counts; about 81 are missing because YouTube rate-limited the build environment. A video with no count shows no figure and sorts last. Fill them by running `npm run videos:views -- --missing` on a normal connection and committing the one changed file. Do not try to evade a YouTube rate limit.

**Unreviewed content** (still flagged): about 18 lessons (data structures, caching and other older ones), 37 glossary terms, 1 blog post, and any resource whose `verified_by` says UNVERIFIED (links were checked by script only).

**The reference book.** The owner has Chip Huyen's *AI Engineering* (O'Reilly, 2025). It was used as a reference for what to cover and how deep, and every lesson written from it is in our own words with the book cited as further reading. Never copy its text, code or diagrams, and never add the PDF to the repository. About 12 gaps were identified: how a model picks its next word, training stages (SFT, RLHF, DPO), reasoning models, fine-tuning data, synthetic data and distillation, choosing a model, evaluation basics, benchmarks and their limits, inference speed and cost, and building an AI system in layers. Three are written (sampling, how fine-tuning works, LoRA and memory maths).

---

## 8. What is built, by area

PRD IDs in brackets.

**Positioning** (PS-1 to PS-6, 29 Nov): one line across the site, "Learn it in order. Prove it in the interview." The home hero, the deck of four, the roadmap's last block and stage links, the lesson's after-check prompt, the mock interview page and the free interview's report all lead to the pass; Interview prep in the menu holds the mock interview and the resume review. Funnel counts `interview_trial_done`, `resume_check` and `trial_upgrade_click` tell whether it sells: passes bought ÷ free interviews finished is the number to watch.

**Learning**
- **Lesson content** (CQ-1 to CQ-4, 4 Dec): all 231 lessons rewritten and fact-checked, three scenario check questions each; Hindi translations match the new English for all 231 lessons (CQ-5, 5 Dec); Tamil, Hinglish and Tanglish are listed by `npm run translations:status` (docs/plans/translation-sync.md).
- Roadmaps `/paths`, `/roadmap/<path>` (ten roles; the tenth, AI Security Engineer, SR-1, 18 Nov), one shared map design (a topic opens its lesson directly since RM-16, 18 Nov; the side panel is gone), Learning / Done / Skip status, filters, a Projects tab, PDF checklist download (RM, RD).
- Lesson pages `/stop/<id>` (each ends with "How to explain this in an interview", LS-4): "On this page" list on the left (RM-15), a Watch and learn panel, flashcards, exercise, quick check, AI tutor.
- Placement test `/start`, `/result` (PL).
- **Library** `/library` (LY-1, LY-2): one page with two views, "All lessons, videos and skills" (search, filters) and "By topic" (cards). It opens on "What automation is" and the technical lessons; the Beginner 1 awareness lessons (AI rules in India and abroad, bias and fairness, your company's AI policy and the like) are last. `/topics` redirects to `/library?view=topics`; each topic keeps `/topics/<topic>`.
- "Write the code" tasks in lessons (PG-7): `code_task` in a lesson's frontmatter (task, starter, check of Python asserts, solution); `CodeRunner` gets a "Check my code" button that appends the check (`src/lib/playground/code-task.ts`); passes kept on the device under `xplaind.codetasks.v1`. 160 lessons have one; lessons about tools, setup or process have none, by design.
- Videos by topic with view counts (VD-1), glossary, papers and free books, guided projects, code playground (Pyodide in a web worker), weekly plan (`/plan`).
- **Languages** (LT-1, LT-2): `/stop/<id>/<lang>` for Tamil, Hindi, Tanglish and Hinglish, a "Read in" switch on every lesson, and a home page section that promotes it with real samples.
- Topic tracks added late: DSA, system design (basics), software engineering and Git (SE-1), AI tools guides (the Rust track was dropped on 12 Nov, FOCUS-2) (vibe coding, n8n, Vapi voice agents, animation video, Google Veo and Flow video).

**Interview and practice**
- Question bank `/interview`, Q&A by role, Top 25 sets, flashcards at `/practice` (IQ, PR). Since IP-6 `/interview` is one app screen (toolbar, list, answer beside it); since IP-7 the list shows 20 at a time and signed-out visitors get the same screen.
- **Interview prep plan** `/interview/prep` (PREP-1 to PREP-4, 26 Nov): interview date, role, experience and minutes a day make a day-by-day question plan with revision, mock interview days, a progress bar, a readiness score, weakest topics and a day-before checklist. Logic in `src/lib/prep/plan.ts` (pure; only the setup is stored, in `xplaind.prep.v1` on the device and `interview_preps` in the account, through `/api/prep`). The card is `src/components/interview/flashcard.tsx`, shared with `/practice`. It replaced the interview date on `/plan` (PP-1). `?exp=` on the mock interview page presets the experience. **Job post (PREP-5, PREP-6, 26 Nov):** an optional job post and company type reorder the plan (`src/lib/prep/job.ts`: `jobBoost` matches glossary key terms, no AI); Pro learners can have ten questions written for the post (`/api/ai/prep-questions`, prompt in `src/lib/ai/prep-questions.ts`), always marked "Generated for your JD". All of it is in `xplaind.prep-job.v1` on the device only. **Email, stories, rounds, calendar (PREP-7, PREP-8, 26 Nov):** an opt-in daily email at 7:30 am India time (`prep_reminders`, `/api/prep/remind`, cron `/api/cron/prep-daily` in `vercel.json`, text in `src/lib/prep/email.ts`); five stories on the device (`xplaind.prep-stories.v1`) shown on behavioural cards; a rounds guide; an .ics file (`src/lib/prep/extras.ts`).
- Mock interview `/interview/simulator` (VI-12: a dark teal product page for the AI interviewer, pieces in `src/app/interview/simulator/room.tsx`: hero exchange, live opening-line preview, stage slider with a sample report, AI interview against the free warm-up; VI-11: one page and one setup: a role or a pasted job description, experience needed, kind of questions, optional company; `src/lib/interview/setup.ts` picks bank questions; a job description is planned by `/api/ai/voice/plan` with `src/lib/ai/interview-plan.ts`, sealed by `src/lib/ai/seal.ts` and read back by `src/lib/ai/voice-plan-server.ts`; Pro sees the AI interviewer first, others the free version first), browser speech-to-text, typed fallback, a report on key points with no model call; a signed-in learner can add one AI review (VS, IQ-7a). **AI voice interviewer (Pro, VI-1 to VI-11; since VI-13 one free 2-question interview per free account, for a role, gated by `onTrial` in `src/lib/ai/voice-access.ts` with AI kinds `voice_start` and `voice_trial`)** on the same page: a hands-free, full-screen call in a natural Sarvam AI voice (`zarina_en_conversation`, streamed through signed URLs: `src/lib/ai/tts.ts`, `/api/ai/voice/start`, `/api/ai/voice/say`), the microphone opens by itself; answers are recorded in pieces and transcribed by Sarvam (`src/components/interview/voice-capture.ts`, `src/lib/interview/vad.ts`, `/api/ai/voice/hear`) and sent after 5 s of silence, 7 after a trailing "and" (`pauseToSend`), an instant "Okay" while the follow-up is written, 1 or 2 follow-ups about what the learner said (fast model); since VI-14, if the learner asks her to explain or repeat the question she does so and asks again, up to twice a question, without using a follow-up (`clarify` on the exchange, `asksForHelp`); then a scored report (main model). Since VI-10: after 1.5 s of quiet a fast-model check (`/api/ai/voice/end`, AI kind `voice_end`) asks whether the answer sounds finished, and a finished one is sent after about 2 s instead of 5; an "Answer now" button cuts the interviewer off; follow-ups push like a senior interviewer; the report adds a verdict (Strong hire to No hire), 4 to 6 role skills scored 1 to 5 with the learner's own quoted words, strengths and risks with quotes, per question a score, what went well, gaps, follow-up handling and delivery (pace, fillers, hedging), and a 4-week plan (quotes not found in the transcript are dropped). Audio stays in the browser, only the transcript is sent, only the score is kept (`interview_readiness`). Code: `src/lib/ai/voice-interview.ts` (pure), `src/app/api/ai/voice/*`, `src/app/interview/simulator/voice-interviewer.tsx`, shared speech code in `src/components/interview/speech.ts`.
- Interview patterns `/interview/patterns` and worked designs `/interview/design` (IP-1 to IP-3). On the Interview page and in its menu they come last (IP-4), and the question bank is the main column with the preparation links in a side panel (a swipe row on phones, IP-5). Practice cards (`/practice`) live under the Practice menu only, and the Practice page has no glossary block.

**AI tools (need server keys, behind caps)** `/ai`: tutor, "study from my notes and books" (PDF, Word or PowerPoint, with Pro-only reading of picture pages (MB-12), to test and flashcards, read in the browser; uses the PDF.js legacy build so it works on iPhones, MB-11), resume review, answer grading, plus guides to AI at work. Open to guests with a lower daily limit; see AC and SU rows.

**Career** `/jobs` salaries and openings (JB), resume review, weekly plan, and "Commit to 90 days" (CM-90): an opt-in weekly email for 13 weeks with one-click unsubscribe, stored in `public.commitments`.

**Pro and payments** (PAY-1 to PAY-19, RZ-1, BIZ-1, CG-1, RF-1, AN-1): `/pricing` (menu link "Pricing", NV-8), passes of 30 days, 6 months and 12 months (the ₹99 7-day pass was withdrawn on 5 Dec, PAY-19; `pass_week` survives only for old passes and referral rewards), Razorpay or Cashfree checkout, promo codes (rows in `promo_codes`, never in the repo), referrals (`/r/<code>`), billing and receipts in Settings, a refund policy and terms, a one-time AI trial for free accounts, funnel counts without user ids. The learning content is free with a free account (an open preview for visitors and search engines); the AI tools are Pro.

**Outcomes and community of learners (14 Nov)** interview readiness score (IR-1), AI project review (PR-1), resume-to-job match (JM-1), public profile `/u/<handle>` (PF-1), verified certificate `/certificate/<id>` (CT-1), tutor in Indian languages (IL-1), interview-date plan (PP-1), 2-minute level check (QS-1), progress nudges (NG-1), colleges page `/colleges` (CB-1), outcome stories `/stories` (OS-1). Their tables were created in production on 16 Nov (see 9).

**The app, signed in (27 Nov, APP-0 to APP-5)** product pages open in an app frame for a signed-in learner (light rail, flush top bar, five phone tabs, no marketing footer; `src/lib/app-frame.ts`, `src/components/app-frame.tsx`); the dashboard starts with the app Home (greeting, Ask anything, eight quick actions); the header day streak shows only in the app frame, never on the landing page or other website pages (APP-8); the home deck's front card plays a 6-second loop in its picture (UX-26, `lx-travel`, `lx-ping` and friends in globals.css); small animations and keyboard keys across decks and quizzes; the notes workspace (folders, stats, Do this next, Ask beside the notes from 1280 px, numbered steps with a preview, select to ask or highlight). Signed-in tests: `npm run build:app && npm run test:e2e:app`.

**Focus timer (27 Nov, FC-1)** a timer button in the top bar on every page (`src/components/focus-timer.tsx`, logic in `src/lib/focus.ts`, device store `xplaind.focus.v1`): 25/5 or 50/10, Start, Pause, Reset, Skip, the time left on the button while it runs, today's blocks and minutes and a 7-day bar row. The panel is a native `popover`. Device only.

**Loading and look** the full footer (FT-2, 27 Nov: six columns, the four menu groups read from `NAV_GROUPS`, rows that open on phones, business line without the GST number or working hours; it replaced FT-1's short footer) with the site map also on `/explore` (FT-1) and a reading-progress line below the menu pill (LS-3), a full-screen loading screen with the animated X on every load, page change and language switch (UX-7), a thin top bar (UX-2), Deep Teal and Brass brand (BR-10), typographic blog covers (BL-2), a menu with icons (UX-3) and a numbered phone menu (NV-5, NV-6).

**Social proof and trust** testimonials carousel on the home page (SO-1), About and founder story (TR-2), How we rank, disclosure, privacy and terms pages.

**Accounts** Google, GitHub, email and password, email link; account wall for the PDF, mock interview and saved progress; data export and delete (AC, SU, PV). Held behind `NEXT_PUBLIC_SIGNUPS_OPEN` (see 4).

**App screens (27 Nov, site audit items 4 to 12)** Library, Projects, Videos and Questions are a toolbar of lists over compact rows (LY-3, PJ-1, VD-4, IP-7); Jobs shows one role at a time from the address (JB-5); the dashboard and the prep plan use tabs (DB-1 with `src/components/app-tabs.tsx`, PREP-9); signed-in phone users get a bottom tab bar (NV-11, `src/components/phone-tab-bar.tsx`, hidden on lessons and the mock interview); the menu has four groups (NV-10). A box never holds another box (UX-12) and decoration is left out on phones (UX-10).

**Large screens and contrast (HD-1 to HD-4, 5 Dec):** every page container is `max-w-page` (HD-3); home role cards show an icon and "From <first> to <last>, in N stages", not stage dots, which read as unstarted progress (HD-4); and the root font size grows from 1,800 px wide (112.5%, 125%, 150%), so every rem size scales together on large monitors; `max-w-page` (80rem) is the wide container for home and pricing; the page ground is `#f8f7f3` (the deepest that keeps `zinc-500` small text at 4.5:1; `#f5f3ee` failed); the home proof band is deep teal in both themes via `data-theme="dark"` on the section.

**Design system** (`docs/brand.md`, BR-1 to BR-4, then BR-10 on 14 Nov moved the brand from violet to deep teal `#0E4A50` with sea glass `#7FD1C7` on dark and brass `#D9B26A` only for what a learner earns; older text below still says violet, read it as the brand colour): the brand colour is the one action colour; buttons are pills in three sizes from `src/components/ui.ts`; only three corner sizes (use `rounded-2xl` and `rounded-full`; the brand test fails on `rounded-md`, `-lg`, `-xl`); flat cards with a thin grey border and no shadow; one-line facts instead of badges; line-art covers; light and dark mode with a toggle at the top right.

---

## 9. Data model

Migrations in `supabase/migrations`, applied in order. Run them in the Supabase SQL editor (or with the CLI). **Which ones are applied in production is not recorded in the repo; check.**

> **Migrations: all applied to production on 16 Nov 2026.** On 16 Nov a check of the `Xplaind` Supabase project found nine tables missing, because the 7 Nov and 14 Nov migrations had never been run while the code that uses them was live. With the owner's go-ahead they were applied in order through the Supabase tools: `commitments` (`20261107000000`), the week pass, referrals and funnel counts (`20261114000000`, which also changed the plan constraints and `grant_pass`), `interview_readiness`, `project_reviews`, `public_profiles` and `certificates`, and `batch_enquiries`. Before applying, each file was read and the live database checked for the things the files assume (the existing functions and constraints, and that the 4 payments and 2 entitlements fit the new plan list). Afterwards: all nine tables exist with row-level security on, the existing payments, entitlements and promo codes were untouched, and the security advisor showed nothing new beyond the "RLS enabled, no policy" notes for server-only tables, which is intended. `20261109000000_ai_guest_sample.sql` was already in place (its function existed), so it was skipped. The migration history table is empty because earlier tables were created in the SQL editor, so **check by table and function, not by the history**: `select table_name from information_schema.tables where table_schema = 'public'`. **That first check looked at tables only and missed columns**: a later full check found the 31 Oct migration `20261031000000_last_lesson.sql` (the `profiles.last_stop_id` and `last_stop_at` columns for "continue where you left off") had never been applied either (19 failures in 24 hours in the Supabase logs); it was applied the same day. When you check a database against the repo, check tables, columns, functions, constraints and indexes, not only tables. When you add a migration, apply it, then record it here. Left alone on purpose: an old five-argument `ai_reserve(uuid,text,date,integer,numeric)` sits next to the live six-argument one; the code always calls the six-argument version, so it is harmless, and it can be dropped in a tidy-up.

| Migration | Adds |
| --- | --- |
| `20261025000000_initial.sql` | Core tables, row-level security, grants (profiles, quiz attempts, stop progress, activity days, badges, practice ratings, level cards, email subscriptions, resource clicks, rate limits) |
| `20261026000000_ai_guard.sql` | AI usage tracking with cost and the reserve and record functions for the spend cap |
| `20261027000000_self_marked.sql` | Allows one-tap "Done" (`self_marked`) |
| `20261028000000_roadmap_downloads.sql` | Roadmap PDF download records |
| `20261031000000_last_lesson.sql` | Last lesson for "continue where you left off" |
| `20261102000000_ai_guests.sql` | Guest AI usage limits |
| `20261107000000_commitments.sql` | Weekly email commitments (opt-in, token for one-click unsubscribe). **Run in production on 16 Nov** |
| `20261108000000_payments.sql` | `payments` and `entitlements` for Pro passes (run) |
| `20261109000000_ai_guest_sample.sql` | Guest AI sample limits (no new table) |
| `20261113000000_promo_codes.sql` | `promo_codes`, `promo_redemptions` (run; four codes exist, `xp100` expires 30 Nov 2026) |
| `20261114000000_week_pass_referrals_funnel.sql` | 7-day pass, `referral_codes`, `referrals`, `funnel_daily`. **Run in production on 16 Nov** |
| `20261114010000_interview_readiness.sql` | `interview_readiness`. **Run in production on 16 Nov** |
| `20261126000000_interview_preps.sql` | `interview_preps` (PREP-3): one interview prep plan per learner, own row only. **Run in production on 26 Nov** |
| `20261126010000_prep_reminders.sql` | `prep_reminders` (PREP-7): the daily interview prep email, server writes only. **Run in production on 26 Nov** |
| `20261129000000_funnel_positioning_events.sql` | Three more funnel events (PS-6): `interview_trial_done`, `resume_check`, `trial_upgrade_click`. **Run in production on 29 Nov** |
| `20261201000000_metrics_and_drills.sql` | `daily_drills` (DR-1, learners read and add their own) and `metrics_summary()` (MX-1, server only). **Run in production on 1 Dec** |
| `20261130020000_interview_report_sharing.sql` | `interview_reports.shared` (VI-32): a report's score card shared by link, set only by the server. **Run in production on 30 Nov** |
| `20261130010000_project_submissions.sql` | `project_submissions` (CT-2): the learner's link to each guided project they built, for the certificate; learners read and change their own. **Run in production on 30 Nov** |
| `20261130000000_interview_reports.sql` | `interview_reports` (VI-24): saved AI interview reports, learners read and delete their own, server writes; four interview step counts (VI-25). **Run in production on 30 Nov** |
| `20261114020000_project_reviews.sql` | `project_reviews`. **Run in production on 16 Nov** |
| `20261114030000_profiles_certificates.sql` | `public_profiles`, `certificates`. **Run in production on 16 Nov** |
| `20261114040000_batch_enquiries.sql` | `batch_enquiries`. **Run in production on 16 Nov** |

Tests: `npm run test:db` runs the row-level security tests against a real Postgres 16 with a small Supabase shim (`TEST_DATABASE_URL`, for example `postgresql://postgres@localhost:5432/postgres`). CI does the same in a service container. Every new table needs a policy and a test for it.

---

## 10. How to work in the repo

**Checks before you finish a slice:** `npm run lint`, `npm run typecheck`, `npm test`, `npm run content:validate`, then a production build and the browser tests.

**Browser tests (Playwright):**
1. `npm run build` first. With `CI=1` the test server runs `npm run start`, so it serves whatever `.next` holds. A stale build gives stale results.
2. Free port 3000 if an old server is running (`fuser -k 3000/tcp`), or the run stops with "port already used".
3. Run `CI=1 npx playwright test --retries=0`. If a browser is pre-installed, set `PW_CHROMIUM_PATH` to its executable. The full suite takes about 10 minutes (128 tests at the time of writing); run it in the background and read the log.
4. After editing content files while `next dev` is running, restart the dev server: it reads content once per process.
5. **Quick local runs (16 Nov):** without `CI=1` Playwright starts `npm run dev`, so no build is needed. Run only the specs your change touches (`PW_CHROMIUM_PATH=/opt/pw-browsers/chromium npx playwright test e2e/<file> --trace off -g "<name>"`); a big batch of specs can exceed a 10-minute command limit. The first visit to each page compiles it, which can take longer than the default 5 s wait: a test that fails on its first assertion after a click is probably a cold compile, so rerun it alone before suspecting the code. Give a click-then-new-page assertion a 30 s timeout. If the dev server serves old CSS or markup after a branch switch, stop it and delete `.next/dev` (see 11).

**Git and pull requests:**
- Work on a feature branch, open a pull request to `main`, **squash merge** only when the owner says "merge it". Use the full 40-character head commit id as `expectedHeadSha` when merging through the API.
- Every commit message starts with the requirement ID (`BR-4: ...`). Add the footer lines your tooling requires.
- After a squash merge, if you keep using the same branch name, reset it: `git fetch origin main && git checkout -B <branch> origin/main`, then record the old history without force pushing: `git fetch origin <branch> && git merge -s ours --no-edit origin/<branch>`, then push. Force push is blocked in the cloud environment, which is why this is needed.
- This repo has no pull request template. Write the description with: what changed, why (quote the owner's request), the checks run, and anything left undone. Be honest about gaps.
- Wait for "merge it" or "open PR and merge it" before opening or merging a PR (16 Nov: the owner now often says the second form after reading the summary). Then open the PR, squash merge it with the GitHub tools, and re-run lint, typecheck and the unit tests on the merged `main` when two PRs land close together. Vercel deploys `main` on its own; check the live site, because a merged PR is not proof the deploy worked.
- Start every task from fresh `main` on a new branch (`git checkout main && git pull origin main && git checkout -b claude/<topic>`). A session may be given its own branch name by the tooling; use it.
- **Big content jobs** (translations, deepening lessons) run well as parallel sub-agents on a smaller model, each given a small group of lessons, a style reference file, the exact output paths and "do not touch git". Check the validator afterwards yourself: sub-agents see each other's half-written files and report errors that are not theirs. Commit once, at the end.

**Content work:**
- Add or change a lesson: edit the `.mdx`, add missing glossary terms, quiz questions and resources, list the lesson in the right paths in `content/goals/*.yaml` at its level, run `content:validate`, run the lesson's page in the browser at 360 px.
- New resource: check that the link opens, that a YouTube video is embeddable (`https://www.youtube.com/oembed?url=...` returns 200), and that the URL is not already used.
- Mark `reviewed_by` only on the owner's word.

**Writing style for learner-facing text:** plain English, short sentences, Indian examples, no filler, no invented statistics. Anything that looks like a fact needs a source or an honest "for illustration" label.

---

## 11. Gotchas and lessons learned

- **Check that only one server holds port 3000 before trusting a screenshot or a test run (2026-12-05).** A `next start` left running in the background kept answering on port 3000 while a new `next dev` started on another port, so screenshots and Playwright (which reuses an existing server locally) showed old code. Before that, the dev server served a stale `globals.css`, so the e2e accessibility scan passed against the old page colour and missed a real contrast failure. For visual or colour changes, run the e2e accessibility tests against `npm run build` and `next start`, after `ps aux | grep next-server` shows nothing else running.

- **`data-theme="dark"` on any element turns on dark styles for its whole subtree (2026-12-05).** The `dark:` variant matches any `[data-theme="dark"]` ancestor, which is how the home proof band is dark in light mode. Do not put it on something that contains a dialog or popover (the checkout window renders inside the pricing cards), or the dialog goes dark too.

- **The dev server can serve a stale globals.css (2026-12-03).** Turbopack kept sending an old copy of the stylesheet after appending a block, so new rules looked broken. Check the served CSS (`curl` the `_next/static/chunks/*.css` link from the page and grep for your rule) before debugging; another edit to the file, or a restart, refreshes it. Also check a class name is not already taken: `xp-reveal` was an existing scroll-reveal class.
- **Bulk edits on class names are dangerous.** A search and replace that removed an animation class also emptied a selector string in the motion script (`querySelector(".")`) and broke some pages. Grep for the string in code, not only markup, before a bulk edit. The browser tests caught it.
- **Absolutely positioned text inside a scrolling row is not clipped by it** unless the row itself is `position: relative`. A carousel's hidden screen-reader text stretched the home page to 1267 px on phones. Test every new horizontally scrolling element at 360 px.
- **Dark mode contrast:** `text-zinc-500` fails AA on the dark background. Use `text-zinc-600` in light and `dark:text-zinc-400`. The accessibility test in dark mode scans the home page, `/paths`, a roadmap, a lesson, `/library`, `/jobs`, `/practice` and `/about`.
- **The sitemap test lists every public route.** Add a new public page to `src/app/sitemap.ts`, or mark it private in the test, or the test fails.
- **YouTube rate limits.** Fetching watch pages in bulk gets redirected to an "unusual traffic" page after a few hundred requests. Do not circumvent it. Fetch slowly, resume with `--missing`, or run from a normal connection.
- **Adding a new kind of content touches several files:** `schema.ts`, `types.ts` (the Bundle), `load.ts`, `index.ts`, `testing.ts` (the valid test bundle) and `validate.ts`. Follow how `testimonials` and `videoViews` were added.
- **Requirement IDs are unique again (9 Nov).** Five IDs had been used twice; the later meanings were renamed: the software engineering track is SWE-1, "Content first" is BR-8, trust pages BR-9, the XP removal AC-12, spaced repetition IQ-10. Older commits and code comments may still use the old names.
- **Commit trailers and PR footers** are added by the Claude tooling. Do not copy model names into repo files.
- **A dashboard crash on Vercel (2026-11-03)** came from content files missing from the serverless bundle. `next.config.ts` ships `content/**` with every route (`outputFileTracingIncludes`). Keep it.
- **The first placement test can end before 12 questions** if the question bank runs out at the learner's level. That is intended (see `docs/decisions.md`, slice S2).
- **The cloud session's network is "Limited" (16 Nov).** Only package registries and a short allow-list are reachable; other hosts get a 403 from the proxy, which says nothing about whether a site works. On 16 Nov the owner approved, in the Default environment: `dns.google` (to read DNS records), `xplaind.in` and `www.xplaind.in`, and the YouTube embed and image hosts (`www.youtube-nocookie.com`, `www.youtube.com`, `i.ytimg.com`, `s.ytimg.com`, `www.gstatic.com`). Add more with the environment tool (exact names only, no wildcards; the owner approves a card). YouTube's video streams live under changing `googlevideo.com` names that cannot be listed, so a video cannot be played all the way through from the cloud: test the player's links and chrome, not the stream.
- **Auto-mode safety classifier.** In the cloud environment some commands (for example scraping around a rate limit) are refused. Do not look for workarounds; report it to the owner. It can also fail for a while with "no verdict": short read-only commands still work and git commands return after a few minutes. Retry; do not route around it (for example by pushing files through the GitHub API instead of git).
- **A stale Turbopack cache (16 Nov).** After switching branches the dev server kept serving an old stylesheet and a new component rendered unstyled. Stop the server and delete `.next/dev`, then restart; no code was wrong.
- **After a client-side navigation both pages' `<main>` exist** for a moment in the browser tests (Cache Components keeps the old page). Use `page.getByRole("main")` (the visible one) instead of `page.locator("main")`. For the same reason scope a `role="status"` lookup to `main`, since the loading screen has a hidden status line too.
- **A swipe row inside a grid stretches the whole page on a phone (16 Nov, IP-5).** A grid item will not shrink below its content, so a non-wrapping `overflow-x-auto` row made `/interview` scroll sideways at 360 px. Give the grid a `grid-cols-[minmax(0,1fr)]` base and the item `min-w-0`. Always assert "no horizontal scroll" in the test for a new row; it caught this.
- **Signed-in server pages must call `await connection()` first (16 Nov, QA-4).** Supabase's server client reads the clock as soon as it sees a saved session, and Next.js 16 with Cache Components refuses a clock read while it prepares a page ahead of time for a signed-in visitor ("unstable value `Date.now()` while prerendering"). Any new page that creates the signed-in client (`userClient()`) must start with `await connection()`. It was logged 122 times for 30 learners before it was found. To reproduce locally: build with the Supabase variables set (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SIGNUPS_OPEN=true`), start the build, and request the page with a structurally valid fake session cookie (`sb-<project ref>-auth-token=base64-<base64url of the session JSON>`); the error appears in the server log.
- **Entrance animations and axe (17 Nov, VI-12).** Axe measures colour mid-fade and reports false contrast failures; the e2e `wcag` helpers on the mock interview page emulate reduced motion first. Radios styled as segmented buttons are `sr-only`, so tests use `check({ force: true })`.
- **A free trial must gate on `onTrial`, never on `tier === "free"` (17 Nov, VI-13).** Before Pro opens, `dailyLimit` returns DAILY_LIMIT for every tier, so a gate on "free" would give every account the Pro allowance. Trial-only AI kinds are 0 in DAILY_LIMIT, and a trial step that makes no model call (an interview start that mints Sarvam tokens) is counted with `reserveTrial`.
- **Glass needs care (17 Nov, GL-1).** A backdrop-filter on an element makes it the containing block of its fixed children and cuts nested glass off from the page, so the glass is drawn on a ::before layer (`.xp-glass`). An opacity animation with fill-mode `both` on a glass element's parent also stops the blur: the phone menu's fade uses `backwards`. The header is 4 rem tall on phones (4.25 on wider screens): sticky bars sit at `top-16 md:top-[4.25rem]`. Never put `.xp-glass` on an element that scrolls: its ::before layer scrolls away with the content (the phone menu sheet is a still glass frame with a scrolling inner list).
- **pageMeta replaces the share picture (18 Nov, SE-17).** A page's `openGraph` in metadata replaces its parent's whole `openGraph`, picture included, and it also wins over an `opengraph-image` file in the same segment. So pageMeta adds the site picture by default, and a page with its own file passes `ownImage: true`.
- **Playwright `getByLabel` matches substrings, and a label that wraps its field includes the field's own text (17 Nov, VI-11).** "Role" also matched the "Choose a role" radio, and "Job description" matched the textarea's help text and the radio; use `getByRole(..., { name: /^.../ })` or a narrower locator.
- **Interviewer prompts that sit inside a 200 ms loop must be guarded (17 Nov, VI-10).** The end-of-turn check runs from the listening interval; without remembering which answer text was already checked it would fire a model call every 200 ms. The e2e test asserts exactly one check per answer.
- **Sarvam API details learned by trying (17 Nov, VI-9).** Speech-to-text `keyterms` must be one JSON array string in the form, not repeated fields (400 otherwise); REST takes at most 30 s of audio; the live WebSocket needs the key in headers, so a browser cannot use it directly. Text-to-speech has a streaming endpoint (`/text-to-speech/stream`) that starts in about 0.5 s.
- **Server functions run in Singapore (`sin1`, set in `vercel.json`, 17 Nov, VI-8).** They used to run in Washington, far from the database (Supabase, Singapore) and from learners: every database call crossed the Pacific. Keep new regions close to Supabase. Also: in Next.js 16 a `GET` route handler with no request-time access is pre-rendered at build; call `await connection()` first in any GET route that must run per request (the build failed with "Invalid response status code 204" otherwise).
- **`useEffect(() => el.scrollIntoView())` crashes React in new Chrome (17 Nov, VI-7).** Scroll methods now return a Promise, React calls the returned value as a cleanup, and the page falls to the error screen ("i is not a function"). Always use braces in effects. Also: in this cloud container Node's `fetch` ignores the HTTPS proxy, so a script that calls an outside API needs `NODE_USE_ENV_PROXY=1`; and stop old servers with `pkill -f next-server` before restarting, or the old server keeps port 3000 and serves pages from a rebuilt `.next`.
- **Playwright matches accessible names by substring (16 Nov, VI-1).** `getByRole("radio", { name: "3" })` also matches a radio named "3 questions with...", which breaks older tests with a strict-mode error. Give new controls names that do not contain an older control's whole name, or use a select. Also: run e2e against `npm run build && npm run start` before trusting a failure; in `next dev` the first clicks can land before hydration and fail tests that pass in CI.
- **Analytics must stay cookie-free (16 Nov, AN-2).** PV-2 forbids cookies and visitor IDs for signed-out visitors, which rules out default Google Analytics. PostHog runs with `cookieless_mode: "always"`; that mode silently drops every event unless "Cookieless server hash mode" is on in the PostHog project settings. Never add `posthog.identify`.
- **Google's pop-up sign-in is unreliable on phones (16 Nov, AC-1b).** On iOS Safari and in-app browsers it opens a second tab that stays open and blank after sign-in, so the learner thinks it failed. Phones use redirect mode; its post to `/auth/google` is cross-site, so any cookie it needs must be `SameSite=None; Secure`, and the `login_uri` must be in the OAuth client's Authorized redirect URIs. When a learner reports a sign-in problem, read the Supabase auth log first (`query_logs`, `source = 'auth_logs'`): it shows whether the sign-in actually succeeded.
- **Use the PDF.js legacy build, and test on iPhone Safari (16 Nov, MB-11).** The modern `pdfjs-dist` build assumes the newest JavaScript (`for await` over streams, `Map.getOrInsertComputed`, `Uint8Array.fromBase64`) and fails on iPhones with "undefined is not a function (near '...t of e...')". Import `pdfjs-dist/legacy/build/pdf.mjs` and its worker, and keep `ensureStreamAsyncIterator()` before it. Playwright here has only Chromium, so the e2e test strips those features to stand in for Safari.
- **Hover tests need a mouse device (18 Nov, LS-2).** Tailwind 4 applies `hover:` styles only inside `@media (hover: hover)`, and the Playwright project here emulates a phone (touch), so a hover test passes by accident. Wrap it in `test.use({ hasTouch: false, isMobile: false })`. Also: a `hover:bg-*` colour needs a `dark:hover:bg-*` twin whenever the base has a `dark:bg-*`.
- **Never pass a list of objects to a PostgREST `contains` filter (16 Nov, QA-5).** The database library writes `[object Object]` into the address, the server answers 400, and code that treats "no rows" as "not saved yet" quietly saves again. Send `JSON.stringify(...)` for a jsonb column. The claim route had saved 73 duplicate test attempts this way.
- **Read the production logs when you do a health check (16 Nov).** The Vercel runtime errors (`get_runtime_errors`, 7 days) and the Supabase logs (`query_logs` on the Postgres, PostgREST and edge sources, `event_message` for the database's own error text) found three real bugs that no test showed. A 400 on `/rest/v1/<table>` in the edge logs plus the Postgres error text points straight at the cause.
- **A page that loads fine can still be wider than a phone.** Check with the "no sideways scrolling" browser test (38 key pages, `e2e/no-sideways-scroll.spec.ts`); add any new page to its list.
- **How to test signed-in features on the live site from the cloud (16 Nov).** Needs the Xplaind Supabase host on the cloud allow-list. Create a clearly named temporary account with SQL (`insert into auth.users` with `crypt(password, gen_salt('bf'))` and an `auth.identities` row, plus a `public.profiles` row with `adult_confirmed_at = now()`, because a real sign-up creates one and many routes refuse a user without it). Sign in with `createServerClient` from `@supabase/ssr` and an in-memory cookie jar, which gives exactly the cookie the site expects (`sb-<project ref>-auth-token`), then send it as the `Cookie` header to the site's pages and `/api/...` routes (`/api/public-profile` uses `PUT`, `/api/profile` and `/api/claim` use `POST`). Node needs `NODE_USE_ENV_PROXY=1` and `NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt` to go through the sandbox proxy. Delete every row the test made (commitments before anything else, so the weekly cron never emails a test address), then delete the auth user. Never run the AI endpoints (they cost money) or redeem a free promo code.
- **Do not add a root `loading.tsx`** (UX-2): it delayed hydration and lost early taps. Loading feedback is a client overlay (`PageLoader`) driven by click and navigation events, and server-rendered so it shows on the first paint.
- **Moving a page needs five edits**, not one: the route, the menu (`nav.ts`), the footer, the sitemap (and its test if it now redirects), the redirects in `next.config.ts`, and every internal link (grep for the old path in `src` and `e2e`). The Topics to Library merge (16 Nov) is the worked example.
- **Visitors can see `ERR_CERT_AUTHORITY_INVALID` while the site is healthy (16 Nov).** DNS, Vercel certificates and the redirects were all correct; the cause was on the visitors' side (a network that rewrites HTTPS, a captive portal, or a wrong phone date). Ask for the network and carrier before changing anything. The same advice covers "HSTS" messages: Vercel adds the header itself, the repo does not.
- **Sub-agent drafts of translations can break YAML** with unescaped inner double quotes, and one run mangled code-fence handling. The validator catches both; run it on the whole tree before committing.
- **The business name is "ZEREH Ventures"** (with an s; corrected on the website on 16 Nov). It lives only in `src/lib/business.ts`; the footer, policies and receipts read it from there. The owner confirmed on 16 Nov that every outside document and account already had the right spelling; only the website was wrong.

---
- **The loading screen's click listener runs in the capture phase**, before any handler on the link, so `e.preventDefault()` in a link's onClick does not stop it. To keep a link from showing the full-screen X, give it `data-no-splash` (RM-16, 18 Nov).
- **Light glass buttons vanish on dark panels.** `secondaryButton*` has dark text in light mode; on a surface that is always dark (the code runner, the interview call screen) use `secondaryButtonSmDark` or `xp-glass-btn-dark` (GL-3, 19 Nov).
- **Never change a database function only in the database.** On or before 20 Nov, `ai_record` was replaced directly in Supabase with a different signature; the code's calls failed silently (supabase-js returns errors, it does not throw) and AI costs went unrecorded for days. Change functions through a migration in `supabase/migrations/` and check `error` on every `rpc` call that matters.

- **An unsigned interview question never shows (26 Nov, IQ-6, PREP-2).** `getContent()` drops interview questions whose `reviewed_by` is not a person, so a new question you add shows nowhere (page, sitemap, mock interview, prep plan) until it is signed. `content:validate` still lists it under "to do before launch". If a new question is "missing", check `reviewed_by` first.
- **The prep plan stores only its setup (26 Nov, PREP-1).** Today's list, progress and the day list are worked out from the setup, the bank, the ratings and today. Do not add a stored list of days: a missed day, an edited plan and a second device all work because there is none.

- **A question id starting "jd-" is not in the bank (26 Nov, PREP-6).** Questions written for a job post live only in the device's `xplaind.prep-job.v1`, with their own ratings. Never send them to `/api/practice` or the mock interview, and never show one without the "Generated for your JD" label.

- **A sign-in must count as a visit (26 Nov, AC-13).** The 7-day idle sign-out compared only the "last visit" cookie, which is written while signed in and kept 30 days. A learner who came back after more than 7 days was signed out the instant they signed in, in that browser only (a private window worked). `sessionExpiry` now takes the later of the last visit and the sign-in time.
- **Read the requirement before calling something a defect (27 Nov, VI-21).** The site audit flagged the simulator's warm-up start buttons, seven screens down, as a defect. VI-12 put them there on purpose, at the owner's request. An audit finding about placement needs a grep of the PRD for the section first.
- **Do not use /icon.svg inside the page (27 Nov, APP-6).** The favicon file turns white when the computer is in dark mode, whatever the site's own theme, so on the light rail it vanished. Use `<XMark />` (`src/components/x-mark.tsx`), which follows the site's theme.
- **Keyboard shortcuts skip focused controls (27 Nov, APP-2).** `useShortcut` in `src/lib/browser/keys.ts` ignores keys while a button, link, field or summary has focus, so Space still presses the focused button. Keycaps are `<kbd aria-hidden className="xp-key">` with `aria-keyshortcuts` on the button. Quiz radios now sit invisibly on top of their letter: pick them in tests with `getByRole("radio", { name })`, not `getByLabel` (the label text now starts with the letter).
- **The app frame is CSS on html[data-frame=app] (27 Nov, APP-1).** `src/lib/app-frame.ts` lists the product pages; `APP_SCRIPT` sets the frame before paint from a device hint, and `AppFrameSync` corrects it. The same `.site-header` becomes the top bar (no second copy of search, timer or account, whose ids must stay unique). A component in the header that reads the URL needs its own `<Suspense>`, or pages with dynamic URLs fail to build.
- **Signed-in screens have their own build and tests (27 Nov, APP-0).** `npm run build:app` then `npm run test:e2e:app` (set `PW_CHROMIUM_PATH` here). The Supabase stand-in is on port 54321 and the app on 3200; the learner is in `e2e-app/learner.mjs` (keep it out of the stand-in's module, or importing it starts a second server). Every table read returns no rows, so screens show a fresh learner. `SHOTS=1` saves screenshots of every main page to `test-results/shots/`.
- **The docking menu must not change the header's size (27 Nov, UX-25).** A first version shrank the header's padding, which moved the whole page 8 px while it animated; Playwright then re-scrolled before clicks and the roadmap return test failed. The capsule now grows with width, left and top, never a transform (a transform would trap the fixed phone menu inside it).
- **Buttons that only work after hydration start disabled (27 Nov).** The mock interview's start buttons did nothing when tapped before React attached, which showed up as flaky voice tests. `useHydrated()` in `src/lib/browser/hooks.ts` keeps them disabled until then.
- **Light mode is the default (27 Nov, UX-24).** The system setting no longer chooses the theme. A browser test that needs dark mode must set `localStorage["xp-theme"] = "dark"` (an init script), not `colorScheme: "dark"`.
- **Write sections to be seen, not read (27 Nov, UX-22).** The owner does not want paragraphs on marketing and tool pages. Aim for one short line per card, chips for facts, numbered steps for a process, a slider for features, and put longer detail behind a tap. Consent text (what is sent where) stays on screen, only shorter.
- **Menu notes must fit one line (27 Nov, NV-12).** The desktop menu cuts a long note with an ellipsis so every item keeps the same height. When you add or reword a menu item in `src/lib/nav.ts`, keep its note to about 33 characters and check the menus at 1120 px.
- **Footer links on phones are inside closed rows (27 Nov, FT-2).** At 360 px a test that looks for a footer link must open its row first (`footer summary` with the column name), or the link counts as hidden. The home page length test (HM-7) measures without the footer.
- **The phone top bar has no spare room (27 Nov, FC-1).** At 360 px the logo, search, the menu button and one more 40 px button fill the capsule exactly; the streak chip already pushed the menu button out for visitors with a streak. Measure the right edge of the menu button against the capsule (a script in the FC-1 slice did this) before adding anything to the bar. The logo is 17 px tall on phones and the running timer replaces the streak chip there (`globals.css`, `.xp-streak`).
- **On previews an ended pass changes nothing (27 Nov).** Payment settings are Production only, so previews treat Pro as closed and give every signed-in account the old daily AI allowance; the billing page still says "Your last pass ended". The owner read this as a bug. Check Pro limits and trials on xplaind.in (the `itdood2.0` account's test pass ended 24 Nov). Test-mode Razorpay keys for Preview were offered and declined for now: previews share the live database, so a test purchase there gives a real pass.
- **Tailwind drops hand-written CSS for class names that look like its utilities (27 Nov, UX-26).** Rules for `.mx-ping`, `.mx-fill` and so on in globals.css never reached the browser, with no warning (Tailwind reads `mx-` as margin). Name custom classes with the project's own prefixes (`lx-`, `xp-`), and check the served CSS when an animation does not run.
- **content:validate does not compile MDX (28 Nov, CQ-5).** A `<name>` written in lesson prose passed the validator but broke `next build` on that lesson page, because MDX reads it as a tag. `src/lib/content/mdx-compile.test.ts` now compiles every lesson, translation and blog body; put tag-like text in backticks.
- **Sub-agent fact-checks from search summaries are not enough (28 Nov, CQ-2).** The pilot's writers cited studies from search snippets; an independent fact-checker then found overstated and mixed-up figures in about a quarter of them. Every content batch gets its own fact-check, and claims that cannot be traced to the source's own words are removed. Many primary hosts (ilo.org, nber.org, niti.gov.in, modelcontextprotocol.io) are blocked from this environment.
- **Translators drift both ways on degree words (28 Nov, CQ-5).** Tamil and Hindi drafts weakened superlatives (smallest to small) and also over-strengthened comparatives (cheaper to even cheaper), turned "as of November 2026" into "until", and reversed the "You are done when you can" condition. The translation checker compares the whole lesson every time; the known traps are listed in the translate brief.
- **The 5-hour usage limit stops every agent at once (28 Nov).** Write down each running agent's id and stage before it happens, and resume each one with SendMessage after the reset rather than starting a new agent, so its work so far is kept.
- **"Cheaper" is the commonest translation slip (29 Nov, CQ-5).** In batch 2 most four-language checks found an English comparative turned into a plain adjective ("weaker" to "weak", "bigger index" to "big index"), left as the English word inside Tamil or Hindi, or given an anchor the English does not have. Tell the checker which comparatives to look at; it fixes them in a minute, while a missed one changes the meaning for every reader.
- **Some e2e tests fail under `npm run dev` only (29 Nov).** On this machine the voice interview call tests (VI-1 to VI-15), "phones never download the 3D road" (PF-1) and the slow every-lesson flashcards test fail or time out with the dev server, with or without the change under test; CI runs them against `npm run start`. Check a failure on a clean tree (`git stash`) before chasing it.
- **A long unbreakable word pushes a lesson sideways at 360 px (29 Nov).** A rewritten lesson's quiz option (`{{ $json.body.shipment.scans[2].status }}`) and a long decimal in prose each made the page 1 px wider than the phone. Lesson text now uses `break-words` and quiz options `overflow-wrap: anywhere`; the every-lesson 360 px test catches new cases.
- **A date read while rendering breaks the build (1 Dec).** With Cache Components, a client component that calls `todayInIST()` or `new Date()` during render makes `next build` fail on that page ("unstable value `new Date()`"), even though `npm run dev` and the unit tests are fine. Use `useToday()` (it reads the date in the browser only) and handle its empty first render. The preview deploy failed this way for the daily drill; run `npm run build` before pushing a page that shows today's date.
- **A new row ID can already exist further down the PRD (27 Nov, VD-4).** The PRD is not in ID order (VD-3 sits near row 330, VD-1 near 170), so grep `^| ID |` across the whole file before using an ID; checking the neighbouring rows is not enough.

- **No Prettier here.** Running `npx prettier --write` rewraps whole files to 80 columns; the repo keeps long lines. Edit by hand. And the cloud sandbox blocks cdn.jsdelivr.net, so Pyodide cannot load there: test runs by serving `npm pack pyodide@0.27.7` through a Playwright route (PG-7).

- **scikit-learn in tests needs one thread.** Under load, OpenMP made KMeans and gradient boosting take over a minute in the sandbox; the code-task test sets `OMP_NUM_THREADS=1` and a 40 s limit per task (PG-7).

- **Letters in their own boxes break accessible names (MO-9).** Splitting a label into one inline-block span per letter makes Chromium read it as "L e a r n", and `getByRole(..., { name })` stops matching. The Roll component puts the plain label in an sr-only span and hides the letters with aria-hidden. Check new text effects with `locator.ariaSnapshot()`.

- **A wait loop on `pgrep -f <script>` waits forever (4 Dec, CQ-2).** `pgrep -f` matches the shell running the loop, because the loop's own command line contains the script name. Run commits one after another instead, or wait on a lock file.
- **"English committed after the translation" is not "translation stale" (4 Dec, CQ-5).** Code tasks (PG-7) and `reviewed_on` changes touch the English file without changing anything a translation carries, so comparing commit dates flagged 207 of 231 lessons. `npm run translations:status` compares only the translated fields and the body.
- **Merging `main` can re-stale finished translations (5 Dec, CQ-5).** The six-slip English fix landed on `main` while the Hindi branch was in flight, so five lessons the other account had already translated showed as stale after the merge. Always re-run `npm run translations:status` after merging `main` into a translation branch. Also: the 300-character `outcome` limit makes translators trim, and trimming drops topics; tell the checker to compare the outcome item by item.
- **Fact-checkers catch what writers add, not just what audits list (Dec, CQ-2).** In the December pass the audit listed no errors for most lessons, yet writers and checkers found real ones: code that auto-approved a refund carrying a legal threat, a timeline whose own table contradicted it, an exporter told to make GSTIN required, and a bootstrap rule that would call noise a win. Keep the separate fact-check for every lesson.

- **Playwright clicks can time out under Lenis (SW-5).** Clicking a control far down a page makes Playwright scroll it into view, and while Lenis is still easing the scroll the element never counts as stable. A real mouse click works. Drive such controls from the keyboard in tests (focus, then arrow keys), which also proves keyboard use.
- **The pending list drifts when several chats work at once (4 Dec).** Section 12 still listed Razorpay, GST, the lawyer recheck, Vercel keys and four merged PRs as open. Before reporting what is pending, check the live state: `git log origin/main`, the merged PR list (`gh api .../pulls?state=closed`), Supabase tables, and Vercel variable names (names only, never values). Whoever closes an item removes it from section 12 in the same slice.

## 12. What is pending

Re-verified on 4 Dec 2026 against main, the Supabase database, Vercel's variable names and GitHub Actions, because several chats had closed items without updating this list. Earlier items that are now done are listed at the end, so nobody redoes them.

**Owner actions (Claude cannot do these):**
1. **Lesson content (CQ-2 to CQ-4): done.** The owner marked the 127 December lessons reviewed on 4 Dec (`reviewed_on: 2026-12-04`). Questions the fact-checkers could not settle are still in docs/review/content-audit-2026-11.md under "December: for the owner".
2. **Translations (CQ-5).** Hindi is done (5 Dec). Tamil, Hinglish and Tanglish remain: 104 stale and 24 missing lessons each. The plan, briefs and prompt are in docs/plans/translation-sync.md; `npm run translations:status` lists what is left.
3. **Leaked-password protection is still off** (Supabase advisor, 4 Dec). Turn it on in Supabase, Authentication settings (some plans only).
4. **Vercel switches (A11Y-1):** Spend Management with a hard budget that pauses the project, and a firewall rate-limit rule for `/api/`. The connected Vercel account cannot change firewall settings (403).
5. **IndexNow (IX-1):** first run on 4 Dec sent all 1,755 sitemap pages, answer 200. Run it again after a deploy that adds many pages (Actions, IndexNow, Run workflow). Google Search Console is set up (owner, 4 Dec); the owner chose not to use Bing Webmaster Tools.
6. **Real-account checks nobody has done yet:** streak sync on two devices; the dashboard tabs and phone tab bar signed in; a real Pro run of AI notes, mixed study cards and "Write 10 questions for this job post"; a scanned PDF and a .pptx; the daily interview email arriving around 7:30 am; the date field on an iPhone; the referral link, readiness score, certificate, profile and colleges form.
7. **Funnel and launch:** watch passes bought against `interview_trial_done`, then directory listings before paid promotion.
8. **Optional:** add `reviewed_by` to translations (the native-speaker review was done on 16 Nov; it needs the reviewer's name); find which networks showed visitors a certificate warning (16 Nov).
9. **Anthropic Console (PAY-18):** set a monthly spend limit of US$100 (Settings, Limits), so the API can never bill past the credit; check under Billing whether unused credit expires each month. Watch `ai_usage` in the first weeks: Opus answers cost about 40 times Haiku's (roughly 1 US cent a tutor question).
10. **Promo codes:** `xp50off`, `xp25pro` and `xp10new` expire on 31 Dec 2026, 23:59:59 India time (set 4 Dec). `xp100` and `producthunt` ended on 30 Nov. New codes go in the SQL editor, never in the repository.

**Work Claude can pick up (ask first):**
- **After HD-3 (the crisp look is done on home and pricing; ask first):** the /paths role cards still use the line-art panels (reuse the home cards' "From <first> to <last>" line, not progress dots: HD-4); the footer's small tracked capitals ("LEARN", "INTERVIEW PREP"); the pricing "What you walk away with" deck and the rest of the site have not had the HD contrast and type pass. (Note: the home scroll story's "empty right half" seen in full-page screenshots is the sticky window staying at its first position in a stitched screenshot; in a real scroll the window follows.)
- **CQ-6:** roadmap gaps (new lessons, reshaped roadmaps; tool-lessons research goes in docs/plans/tool-lessons.md).
- **CQ-7:** non-lesson content. This covers the OWASP 2026 and MITRE ATLAS v2026.11 renumbering in older text and in the owasp-llm-top-10 resource, the glossary, the cheat sheets, and marking python-basics `input()` blocks as no-run.
- **Slip sweep:** the 10-lesson re-score found about one small slip per lesson, so the other 221 likely have similar ones.
- **Fragile lesson code (PG-7):**
  - dynamic-programming's recursive version crashes when no coin fits;
  - choosing-a-model's p95 index is low for small counts;
  - catching-hallucinations divides by zero when nothing is flagged;
  - human-approval checks legal action after the refund branches;
  - context-engineering keeps the oldest result inside a turn.

  Also re-check the ₹94 rupee rate when prices are next reviewed.
- **Repositioning phase 2 (SW-1, SW-2):**
  - the remaining fields in `content/switch/`;
  - pricing and mock interview copy for working professionals;
  - animated explainers;
  - a story section in each lesson.
- **Study sets phase 2:** true or false and short-answer questions, an audio recap, a study plan per set, and games.
- **Flaky end-to-end tests:**
  - `home.spec.ts` "phones never download the 3D road (PF-1)" on the dev server;
  - the lesson flashcards test (wait for hydration before the first click).
- **Database tidy-ups (Supabase advisor), none urgent:**
  - row-level security policies that call `auth.uid()` instead of `(select auth.uid())`;
  - foreign keys without an index;
  - the old five-argument `ai_reserve`.
- **Smaller items:**
  - cheat sheets redesigned;
  - a "reviewed" mark on translated lessons;
  - a remembered language preference;
  - notes-tool ideas 4 to 7 (docs/notes-tool-ideas.md);
  - confirm the resource URLs still marked UNVERIFIED (the weekly link check opens them).
- **Fill in missing video view counts:** run `npm run videos:views -- --missing`.
- **Collect real testimonials (SO-1).**

**Do not start without being asked:**
- more upsell pop-ups beyond the one at a daily AI limit (PAY-4);
- locking any lesson, roadmap, practice or project content behind Pro;
- XP or badges;
- more system design content, or a system design mock interview;
- ads or trackers.

**Open owner decisions:**
- **Placement test length:** must it always ask 12 questions, or may it end early when the bank runs out?
- **Notes tool:** keep a book's text on the device, so that a retest needs no re-upload?
- **No-code lessons:** should they get AI-graded practice?

**Done, verified 4 Dec (do not redo):**
- **Payments:**
  - Razorpay is live: the provider, mode, keys and webhook secret are set in Production.
  - GST was decided with the CA; the receipt wording ("Price includes GST", "not a tax invoice") is fine as it is (owner, 4 Dec).
  - AI interview quality: the owner ran several interviews and is satisfied (4 Dec); the formal VS-3 to VS-5 checks are closed.
  - The refund and contact details are on the site.
- **Legal:** the lawyer rechecked the privacy wording, which covers voice, transcripts, job descriptions and Sarvam's data retention.
- **Test pass removed:** the `itdood2.0` Pro pass (ended 24 Nov) was deleted from `entitlements` on 4 Dec.
- **Vercel variables are set:**
  - `SARVAM_API_KEY`;
  - `GOOGLE_CLIENT_SECRET`;
  - `OWNER_EMAILS` (MX-1);
  - `NEXT_PUBLIC_POSTHOG_KEY` (AN-2);
  - `RESEND_API_KEY` and `CRON_SECRET` (the weekly emails);
  - `ANTHROPIC_API_KEY` and `AI_MONTHLY_CAP_USD`;
  - `AMAZON_IN_TAG`;
  - `NEXT_PUBLIC_SIGNUPS_OPEN`.
- **Merged:** everything once listed here as "on the preview branch, not merged":
  - PR 164 (site audit 4 to 12);
  - PR 165 (owner batch, design pass, study sets);
  - PR 166 (pastel, light by default);
  - PR 167 (the app);
  - every PR since, through PR 190.
- **The weekly link check runs every Monday:** the last run was on 30 Nov.
- **Translated lesson pages are in the sitemap.**
- **All Supabase migrations are applied.**

---

## 13. Timeline

Dates are 2026. `git log` and the PR list hold the detail; `docs/decisions.md` records reasons up to 3 November.

- **25 Oct:** scaffold, content pipeline, placement test, roadmaps, stops, interview questions, nine paths, 163 explainer lessons, courses and certifications, mock interview, blog, redesign.
- **26 Oct:** AI features with guards and caps; topic tracking and one roadmap design; guided projects; X Bot; Top 25 interview sets; content review pass.
- **27 to 31 Oct:** video lessons, labels and launch sign-off; videos everywhere, library, tracks, pastel 3D look.
- **1 to 3 Nov:** search and AI visibility; books with affiliate links; sign-up gates; papers library; Rust and AI-tool guides; the home road flight (MO-6 to MO-8); sign-ups put on hold (SU-4); AI tools open to guests (SU-5); brand system (BR-1 to BR-4 original set); About and founder story; accessibility fixes; two Vercel crashes fixed.
- **9 to 11 Nov:** one free AI try, then sign in (AG-1), roadmaps and AI tools need an account (AG-1, RG-1, PR 58 to 60); search-led titles, brand structured data and keyword guides (SE-8, PR 61); menu icons, the feature deck, friendly errors and loading feedback (UX-1 to UX-4, PR 62 and 63); only "Sign up" and "Sign in" wording (AC-12); doc review and PRD status review (DOC-2, PR 57).
- **12 to 13 Nov (PR 65 to 76):** sign-in timeout (AC-13); the study loop for notes and books (MB-8 to MB-10, PR 68); a narrower product (FOCUS-2, PR 69); business details for the payment gateway (BIZ-1, PR 70); Razorpay beside Cashfree (RZ-1, PR 71); a one-time AI trial and a pricing page that sells on value (PAY-7, PAY-8, PR 72); promo codes (PAY-9, PR 73 and 74); the unslop passes (UX-5, UX-6, PR 75); learning free with an account, AI for Pro (CG-1, PAY-10, PR 76).
- **14 Nov (PR 77 to 85):** a folded and then numbered phone menu (NV-5, NV-6); Pro on its own in the menu and "AI Studio" (NV-7); the 7-day pass, referrals and funnel counts (PAY-11, RF-1, AN-1); readiness score, project review, job match, profile and certificates (IR-1, PR-1, JM-1, PF-1, CT-1); tutor in Indian languages, interview-date plan, 2-minute check and nudges (IL-1, PP-1, QS-1, NG-1); colleges page, outcome stories and pricing around outcomes (CB-1, OS-1, OP-1); the Deep Teal and Brass rebrand (BR-10); typographic blog covers (BL-2).
- **15 to 16 Nov (PR 86 to 95):** every lesson translated into Tamil, Hindi, Tanglish and Hinglish (LT-1): the pilot (PR 86), eight batches of Tamil and Hindi (PR 87 to 93, 161 lessons), the last 45 Tamil and Hindi lessons (PR 94) and the remaining 165 Tanglish and Hinglish lessons (PR 95). The build moved to a second Claude account partway through (16 Nov), and the last two passes ran as parallel Sonnet sub-agents.
- **16 Nov (analytics):** cookie-free PostHog visitor analytics, off until its key is set (AN-2).
- **20 Nov (IndexNow, IX-1):** `src/lib/indexnow.ts`, `scripts/indexnow.ts` (`npm run indexnow`, `--dry-run`), `.github/workflows/indexnow.yml` (run by hand), key file in `public/`. The key file must be live before the script will run, so run it after the deploy. Gotcha: node `fetch` in the cloud sandbox cannot reach xplaind.in (no proxy), so test the script from GitHub Actions or a laptop.
- **19 Nov (Zarina note on the home page, HM-6, PR 143, merged):** plain three-line note (mono NEW, sentence, Try it now with an arrow) instead of the glass pill, in `src/app/page.tsx`; still one link to `/interview/simulator` and above the fold (VI-17). Test in `e2e/home-polish.spec.ts`. Gotcha: two sessions both took HM-5 on 19 Nov (this note and "no Continue where you left off on the home page"), so the note became HM-6 after the merge; always grep `docs/PRD.md` for the next free ID right before writing the row.
- **19 Nov (favicon, FA-1):** bare X and bar, no tile; `src/app/icon.svg` adapts to light and dark tabs, `favicon.ico` is a transparent mid-teal fallback, `icon.png` deleted. Home screen icon and 512 px logo keep the dark tile.
- **19 Nov (streak, ST-1, PR 137, merged):** the day streak counts days the learner opened the site, not only days something was finished (`src/lib/browser/visits.ts`, `POST /api/visit` which writes `activity_days` and returns all days, `useVisitTracker` in `header-extras.tsx`, `useVisits` in `hooks.ts`). Cause of the old bug: the streak used each lesson's single last-updated date, so earlier days were lost and a visit counted for nothing. Past visit-only days were never recorded, so every learner's streak starts counting from the first visit after the deploy. The chip shows from day one when signed in, from two days for a visitor. Badges now say "Come back".
- **18 Nov (footer and progress line, FT-1, LS-3, PR 131, merged):** short footer (`src/components/site-footer.tsx`: logo, one row of links, Privacy, Terms, Refunds and cancellations, "a brand of ZEREH Ventures"); the full site map is the new `/explore` page (data in `src/lib/site-map.ts`); GSTIN, email and phone are on `/contact` only; the reading-progress line (`.lx-progress` in `globals.css`) sits at 68 px, below the menu pill. Tests in `e2e/footer.spec.ts`.
- **18 Nov (home language sample, LT-3, PR 129, merged):** the language section shows one real question and answer (hallucination) in English and each language, not a lesson title (`src/components/home/languages.tsx`).
- **18 Nov (lesson page fixes, LS-1, LS-2, PR 126, merged):** "On this page" ticks every section scrolled past (`src/app/stop/[id]/lesson-nav.tsx`, now a scroll listener, not an IntersectionObserver); dark-mode hover colours added for lesson tags, Library tags, the streak chip and the avatar. Tests in `e2e/lesson-polish.spec.ts`. Gotcha 11: hover tests need a mouse device.
- **17 Nov (safety audit, A11Y-1):** skip link, funnel rate limit, and an audit of row-level security, alt text, AI spend caps and consent. See decisions.md.
- **17 Nov (mock interview redesign):** the page now sells the AI interviewer: live preview of her opening line, a sample report, the free version shown as a warm-up (VI-12).
- **17 Nov (free AI interview):** each free account can try one 2-question AI interview with the full report; the report then offers Pro (VI-13).
- **17 Nov (draft labels removed):** the owner reviewed every page; the "Draft: written with AI help" note is gone from the whole site and the last 61 UNREVIEWED records carry his sign-off (ED-10).
- **17 Nov (interviewer explains when asked):** asked to explain her question, Zarina now explains and asks again instead of moving on (VI-14).
- **17 Nov (glass UI):** the top bar is a floating glass capsule; its menus, the phone menu, the lesson track bar, the call controls and all secondary buttons are glass (GL-1).
- **17 Nov (brand mark):** the loading X and the favicon are traced from the owner's master file; the favicon bar is the wordmark teal #ade2db (BR-7). Do not redraw the X by hand: `src/components/page-loader.tsx` holds the traced paths.
- **17 Nov (glass, part 2):** the interview call screen is glass over a soft ambient light, and the account menu, search results and modal windows are glass (GL-2).
- **18 Nov (interview guardrails):** Zarina keeps the interview in English and on the question, brings the candidate back at most twice a question, and the report notes it; a red-team test set and the `interviewer-eval` skill guard it (VI-15).
- **18 Nov (Google sign-in):** the backup Google button now goes through xplaind.in, never the Supabase address, once GOOGLE_CLIENT_SECRET is in Vercel (AC-1c).
- **18 Nov (checkout):** the pass checkout is a calm summary with one Pay button, the promo code folded away and the refund promise under the button (PAY-12).
- **18 Nov (interview questions):** Zarina answers "which role is this for?", "how many questions are left?" and the like from the facts she is given, then asks the question again (VI-16).
- **18 Nov (site review fixes):** translated lessons in the sitemap with valid language codes, glossary search, practice cards first, "an AI", level names in words, a compact role list on phones, calmer library cards, AI Studio and pricing clean-ups (SE-9 to SE-16). Still open from the review: the top bar at 768 to 1100 px, Zarina on the home page, the home page weight, share images, the weekly link check.
- **18 Nov (site review, part 2):** the top bar fits every width (phone menu below 1120 px), Zarina opens the home page, the 3D road never loads on phones, and every page has a share picture (NV-9, VI-17, PF-1, SE-17).
- **19 Nov (resources signed off):** the owner reviewed everything; all 904 resources are verified by him (ED-4). The 4 certifications and 15 channels too: nothing in content/ is UNVERIFIED or UNREVIEWED.
- **19 Nov (code runner buttons):** Reset and Open in playground were invisible on the dark code window; fixed with the dark glass button (GL-3).
- **19 Nov (explain it in an interview):** every lesson ends with a spoken 30-to-45-second interview answer and the likely follow-up (LS-4). Front-matter field `explain_in_interview`, required on deep lessons. Translated into Tamil, Hindi, Tanglish and Hinglish, with the English in a fold.
- **27 Nov (Interview menu and Questions app):** the Interview menu has three entries (Mock interview, Prep plan, Questions). `/interview` is one app screen with tabs (Questions, Patterns, System design), filters, a list and an answer pane, and flashcards (`src/app/interview/questions-app.tsx`, `interview-header.tsx`); `/interview/answers` redirects there (IP-6). Also 26 Nov: a fresh sign-in is no longer ended by an old visit cookie (AC-13, PR 162). On the preview branch, not merged yet.
- **27 Nov (site audit, three defects, on the preview branch):** a full UI/UX audit of the signed-out site (19 pages at 360 px and 1280 px) found three defects, fixed here. `/interview` lists 20 questions at a time with "Show more" and signed-out visitors get the answer pane too (IP-7, `src/app/interview/questions-app.tsx`); the free-or-Pro table on `/pricing` fits 360 px (PAY-14); the simulator setup card puts the start button above the opening line (VI-21). The audit's wider ideas (shorter home page, a "Today" dashboard, catalogue pages as tools, one level of box, four menu groups) are not built: the owner chooses.
- **29 Nov (slim footer, FT-4):** the footer is the six menu sections (folding on phones), then the copyright and the email only (`src/components/site-footer.tsx`); policies and company pages are listed on Contact and Terms (`src/components/policy-links.tsx`). If a payment gateway wants policy links on the home page, add a one-line "Privacy · Terms · Refunds" next to the copyright. FT-2's footer e2e tests were rewritten.
- **29 Nov (footer phone, FT-3):** the footer no longer shows the phone number (Contact page only). Terms, Privacy and Refunds still list it as a contact; ask the owner before removing it there.
- **29 Nov (home proof band, HM-9):** "What is inside" is four icon cards and "Why now" is a dark teal panel with the dated market figures (`src/components/home/proof.tsx`); a share bar only for a real percentage. Gotcha: keep only `dt` and `dd` as direct children of a `dl` group, or the home page axe tests fail.
- **29 Nov (Settings app look, ST-2; pricing shows the current plan, PAY-16):** `src/app/settings/settings.tsx` is grouped rows with icon tiles; `/api/billing/me` plus `src/components/billing/my-pass.tsx` (`useMyPass`, `CurrentPlanBanner`, `OwnedTag`) tell the pricing page what the learner owns. Signed-in settings cannot be browser-tested in CI (no Supabase), so verify by eye after deploy.
- **29 Nov (hero ticks on phones, HM-8):** the four ticks under the hero buttons are one column on phones, a wrapping row from 640 px (`src/app/page.tsx`); test in `e2e/home-polish.spec.ts`. Gotcha: another session had already used HM-7 for the shorter home page, so this is HM-8; grep the PRD for the next free ID right before writing the row.
- **27 Nov (site audit, items 4 to 12, on the preview branch):** the home page is the hero, roles, the feature deck, one language card with a switch, one proof section (quotes, counts and the market figures moved from the hero) and the questions (HM-7, LT-5). The dashboard leads with Continue, three tiles and Next steps / Progress / Account tabs (DB-1, `src/components/app-tabs.tsx`). Library, Projects and Videos are one toolbar of lists and compact rows (LY-3, PJ-1, VD-4); Jobs shows one role at a time from the address, in the site's own buttons (JB-5, UX-11). Boxes no longer hold boxes (UX-12); banner sculptures and card pictures are left out on phones (UX-10). The lesson languages fold into one "Read in" control (LT-4). Pricing benefits are headed by their outcome and the roadmap-praising quotes left the page (PAY-15). The menu has four groups (NV-10) and signed-in phone users get a tab bar (NV-11).
- **27 Nov (design pass, Part 1, on the preview branch):** after reviewing StudyFetch's public site at the owner's request, the site takes its design language in Xplaind's own brand: each tool has one soft colour from the brand families (UX-13, `src/lib/tones.ts`, tone on each menu item in `src/lib/nav.ts`); tool and hub page banners show the tool working in a product frame instead of the particle sculpture (UX-14, `src/components/product-frame.tsx`); frames float and their rows arrive one by one (UX-15); the home proof section is a dark band (UX-16); tool pages end with Explore more tools (UX-17, `src/components/explore-tools.tsx`); banner leads are one short idea (UX-18); the light page is a warm off-white (UX-19). Part 2 (Study from my notes & books as a study set) is planned, not built.
- **27 Nov (the app, on the preview branch):** StudyFetch's signed-in app studied through the owner's Chrome (Claude in Chrome teardown, docs/research/studyfetch-platform.md); a plan agreed (docs/plans/app-experience.md); built a signed-in test seam (APP-0), the app frame (APP-1), Part A small animations (APP-2), the app Home (APP-3), the notes workspace (APP-4) and compact headers after a signed-in check of every page (APP-5).
- **28 Nov (content quality, CQ-1 to CQ-7, in progress):** the owner asked for a top-1% content audit and fix, with translations matching. Ten reviewers scored everything (lessons 3.68 of 5; check questions 2.58, the weakest; 87 errors in 64 lessons). Owner decisions: he re-checks each batch on the preview (sign-off kept, date updated after his check); the roadmap gaps are in scope. Pilot: ai-and-jobs, statistics-for-ml, mcp-servers-clients rewritten, fact-checked, retranslated in four languages and verified. Batch 1: 76 more lessons through the same four steps; the owner then asked to work batch by batch because the 5-hour usage limit kept stopping the agents.
- **5 Dec (HD-3, phases C and D):** sharper 3D road (2x, firmer edges, fewer motes, shorter veil), larger story screens, each role card shows its roadmap's stages, monospace index labels removed, big counts, a mint languages band, and every page on the wider container.
- **5 Dec (HD-4):** the stage dots on the home role cards removed at the owner's request (they looked like unstarted progress on every role not picked); the icon is back.
- **4 to 5 Dec (CQ-5, Hindi):** Hindi translations for all 128 stale and missing lessons, in batches of 8 with translator and checker sub-agents; 106 from the other account, the last 22 and five re-staled lessons from this one after the other account hit its limit. Merged as one pull request; Tamil next.
- **5 Dec (HD-2, owner review of the preview):** equal-height review cards; the reviews and the counts split into two sections (dark, then light); the page ground eased back to `#f8f7f3` because `#f5f3ee` failed AA for `zinc-500` text.
- **5 Dec (HD-1, "looks 480p"):** owner said the site looked low resolution and dull. Diagnosed from screenshots at 1440, 2560 and 360 px: low contrast, laptop-sized layout on big screens, blurred entrances and a soft 3D road. Phases A and B built on home and pricing (contrast, scale, one dark band, no blur); C and D pending.
- **5 Dec (PAY-19, no ₹99 pass):** owner asked to remove the ₹99 7-day pass and its marketing lines. It is off /pricing and the order APIs; the home paid-step line, pricing title and FAQ, menu note, AI limit messages and the free interview report CTA no longer mention ₹99. `pass_week` stays for existing passes and referral rewards.
- **4 Dec (PAY-18, use the API credit):** owner has US$100 of Claude API credit a month and wants it used. AI spend was US$0.25 in all of November, so the cap was not the limit. The tutor and Ask your notes moved from Haiku to Opus 5.5, free accounts got 5 tutor questions a day and 3 resume reviews, Pro 5 resume reviews a day, and `AI_MONTHLY_CAP_USD` went from 20 to 90 in Vercel (takes effect with the next production deploy).
- **4 Dec (pending list re-verified):** section 12 had drifted because several chats closed items without updating it. It was checked against main, Supabase, Vercel's variable names and GitHub Actions and rewritten. The `itdood2.0` test pass was deleted, and promo codes `xp50off`, `xp25pro` and `xp10new` now end on 31 Dec 2026 (India time). PR 190 (re-score slip fixes) was merged.
- **1 to 4 Dec (content quality, English done):** the remaining 127 lessons went through the same writer and separate fact-checker steps, about seven agents at a time, one commit per lesson (`CQ-2, CQ-3, CQ-4: <id> rewritten, fact-checked, scenario checks`). Owner decision 4 Dec: the translations will be done from another Claude account; plan and prompt in docs/plans/translation-sync.md, with `npm run translations:status` to list stale and missing translations.
- **29 Nov (content quality batch 2):** 25 more lessons through the same four steps (104 of 231 done). The fact-checkers caught a cost table that counted one output too many per step (computer-use-agents), a noise rate off by half (monitoring-drift), and an image cost that silently included output tokens (multimodal-rag). The owner then set batches of 5 lessons.
- **29 Nov (positioning, PS-1 to PS-6):** the owner asked for a positioning plan with one goal, traffic through roadmaps and lessons and payment for the mock interview, its report and the resume review, then for the whole site to follow it and be merged. Home, menu, roadmaps, lessons, mock interview, resume and pricing copy changed; "plain English" became "simple English" in site copy; three new funnel counts with a migration applied in production; two 360 px overflows from batch 2 lessons fixed.
- **29 Nov (smaller free trial, PAY-17):** owner request. Free accounts now get one resume review and two tries of the AI tutor, answer grading and Ask your notes, once each; the copy that said "2 or 3" or "a few times" says "once or twice".
- **30 Nov (AI interview, VI-24 to VI-27):** the owner chose five improvements; live data showed 5 free interviews started and 2 reports. Step counts and a "Get report" end button, reports saved in the account (owner chose the account over the device, so the Privacy page now says reports are kept until deleted), My interviews, "Practise this answer again" with the earlier score, and "Learn what you missed" links to the question's lesson. The early report (item 2) mostly existed already as "End and get my report"; the button now says it.
- **30 Nov (CT-2, CE-1):** owner asked to remove the project review and "Go further" from project pages and to add the Claude certifications. A submitted project link now meets the certificate's project step (kept in the account, `project_submissions`). The five Claude exams are listed as partner-only with no fee, because Anthropic's own page states no fee and only third-party sites quote one. Owner check: confirm the fees and the Developer: Professional exam on the Partner Academy, which this environment cannot reach.
- **30 Nov (AI interview round 2, VI-28 to VI-33):** the owner chose the rest of the interview list. Resume interviews (Pro), HR and system design rounds, company style, a tough interviewer, the start straight from the setup screen (consent by the button), opt-in share links with a LinkedIn image, and the VS-4 and VS-5 check scripts. The checks themselves need a person and keys: see docs/review/interview-quality-check.md.
- **1 Dec (MX-1, DR-1):** the owner set the goal of an investor-worthy, scalable product, with individual learners (₹249) as the main customer. Built the owner metrics page and the daily drill. Parked by the owner: Product Hunt and directories, new lessons and translations, the college B2B idea (he expects colleges to see Xplaind as a rival; wants data first). Ideas for later from the owner: short animated explainers for key concepts, and a short story section in each lesson. Next: WhatsApp reminders (owner agreed), needing a WhatsApp Business provider.
- **1 Dec (SW-1, SW-2):** owner decision: Xplaind is for working professionals (IT services, testing, support, analysts, operations) moving into AI from their current job, answering "I am from this field and don't know Python; can I move into AI, what should I learn and how?" Built /switch with four fields (infrastructure, testing, application support, developers) and repositioned the home page. Owner check: read the four field pages. Phase 2: more fields (data or BI analyst, business analyst, project manager, BPO or support, network or security, SAP/ERP/mainframe, non-tech), pricing and interview copy for this audience.
- **2 Dec (SW-3, DR-2):** owner feedback: position for any job (not only IT) with students second, target "learn ai online", make the drill's two options clearly different, and send the app's X logo to the landing page. Added non-IT jobs and students as fields. Ranking still needs time, links from other sites and Search Console; the owner should submit the sitemap there if not done.
- **2 Dec (PG-7):** after comparing Xplaind with DataCamp, the owner picked "checked exercises inside lessons" first. Every deep lesson already had a reveal-the-answers exercise, so the new part is a Python task checked in the browser, piloted on five AI Engineer lessons. Pyodide comes from cdn.jsdelivr.net, which the cloud sandbox blocks; to test a real run there, `npm pack pyodide@0.27.7` and route the CDN to it in Playwright.
- **2 Dec (PG-7, all lessons):** the owner asked for the task on every lesson that can take one. Six helpers wrote 155 more in parallel (160 in all, 5 skipped as tool or process lessons); each task was run by python3 in the unit test, and a sample ran end to end in Chromium with Pyodide. CI now installs numpy 2.0.2, pandas 2.2.3 and scikit-learn 1.6.1 (Pyodide 0.27's versions) so the test really runs every task.
- **3 Dec (RM-6):** the owner asked to align lesson prices. Anthropic's pricing page was re-checked (Sonnet 5.5 at 2/10 dollars per million tokens). deploy-and-monitor moved from 3/15 dollars and ₹84 to 2/10 and ₹94; batching-model-tiering, n8n-automation and ai-pm-interviews moved from ₹90 to ₹94 with their sums redone, in English and all four translations. The rupee rate could not be fetched live from the sandbox, so ₹94, already used by most lessons, stays.
- **3 Dec (SW-4):** the owner said the "Start from where you are today" cards looked random. They became one chooser: the fields as a numbered list, and a panel with the fitting AI roles and the first month as a timeline. The owner also asked for animation ideas from Wispr Flow, Applied Compute, Scale AI and Reducto; their hosts were added to the environment's allowed list for that research.
- **3 Dec (SW-5):** the owner said /switch and its six field pages looked mediocre. Both are now wide, two-column pages built only from the existing content (src/app/switch/page.tsx, [field]/page.tsx, [field]/switch-planner.tsx); the hours picker became radio buttons, so SW-1's test drives it with the arrow keys.
- **3 Dec (MO-9):** the owner picked four set-pieces from the study (see the PRD row). The scroll story replaces the deck on md and wider only, and the promise line is desktop-only, because the home page's phone length test (under 10.5 screens at 360 px) had little room left; phones keep the deck. Components: src/components/home/story-scroll.tsx, report-cycle.tsx, src/components/motion/roll.tsx; the fill is a GSAP scrub on `[data-fill]` in site-motion.tsx.
- **3 Dec (MO-8):** a second, finer study of the four sites catalogued about 80 small effects with their timings; the owner approved a polish pack of 17 (see the PRD row). Skipped and why: no full-width dark section exists for the header to turn dark over; the site has no autoplay videos to pause; no logo strip (no partner logos, and course-provider logos would suggest an endorsement).
- **27 Nov (moving deck pictures, UX-26):** the owner asked for small moving elements in the home deck's pictures, like a video, as StudyFetch has; each picture plays a 6-second CSS loop when its card comes to the front.
- **27 Nov (streak only in the app, APP-8, merged in PR 169):** the owner asked to remove the streak from the landing page because the app shows it; the header chip is hidden outside the app frame by one CSS rule, and visits still count.
- **27 Nov (pastel, light, docking menu, merged in PR 166):** light mode keeps to /ai/book's pastel palette (the two dark bands became butter and mint, UX-23); everyone lands in light mode and dark is a choice made with the switch (UX-24); the menu capsule docks into a full-width bar on scroll, measured from studyfetch.com (UX-25). The owner's Chrome extension could not be reached from this cloud session (no computer attached), so StudyFetch's signed-in app is still unseen.
- **27 Nov (less text, on the preview branch):** the owner asked for no text-heavy sections anywhere. Pricing benefits became the home page's slider (UX-21); About, How we rank, Certifications, Stories, the mock interview's Before you start, Colleges, Pricing, AI Studio, the prep plan, Jobs, the level check, the playground and the notes tool became chips, steps, short cards or tap-to-open detail (UX-22).
- **27 Nov (menu spacing, on the preview branch):** every desktop menu item is a title and a one-line note, so all rows and gaps are equal; the notes in nav.ts were shortened to fit one line (NV-12). Working hours left the footer (FT-2).
- **27 Nov (footer, merged in PR 165):** the full footer is back on the owner's request with every menu option, Resources and Company columns, the promises, the community invite and the business line (no GST number, at the owner's word); columns fold into rows on phones (FT-2).
- **27 Nov (owner batch, on the preview branch):** Next.js 16.4.6 (SC-6); the mock interview page moved to the light design, the live call stays dark (VI-22); the demo conversation hidden on phones (VI-23); signed-out visitors see each question with its short answer and a sign-up prompt for the rest (IP-8); one text scale, no odd pixel sizes, smaller section headings (UX-20); a focus timer in the top bar (FC-1).
- **27 Nov (Study from my notes & books, Part 2 Phase 1, on the preview branch):** a file opened once stays on the device as a study set (MB-13: list in localStorage `xplaind.sets.v1`, text in IndexedDB `xplaind-study`, at most 10, Remove; `src/lib/browser/study-sets.ts`). A set opens to tabs: Notes, Tests, Flashcards, Ask your notes (MB-14); tests and decks belong to a set by the file's title, so stored data did not change. Notes are written by AI from chosen chapters, every point grounded by a quote (MB-15, `/api/ai/book-notes`, AI kind `book`, stored in `xplaind.book-notes.v1`). Cards come as question and answer, fill in the blank or multiple choice (MB-16). Test answers can be marked sure or not sure, and the report names confident mistakes and lucky guesses (MB-17).
- **26 Nov (plan page redesign):** `/interview/prep` is a compact summary and five tabs (Today, Plan, Job post, Stories, More) in place of nine stacked boxes (PREP-9). Merged as PR 161.
- **26 Nov (question bank, batch 5):** 43 senior-level questions, signed off by the owner. **500 questions: the target is reached and slice 3 of Interview prep is complete.**
- **26 Nov (question bank, batch 4):** 90 role-depth questions for the six thinnest roles, signed off by the owner. 457 questions. Next: senior level (about 40). A few legal and standards claims in the governance answers were flagged as unverified; recheck them if a learner or lawyer queries one.
- **26 Nov (question bank, batch 3):** 45 coding-round questions under a new "Coding rounds" topic, signed off by the owner. 367 questions. Next: role depth, senior level.
- **26 Nov (question bank, batch 2):** 40 AI system design interview questions added and signed off on the owner's instruction (FOCUS-1 amended for interview questions only). 322 questions. Next: coding rounds, role depth, senior level.
- **26 Nov (interview prep, email and stories):** an opt-in daily email at 7:30 am India time, five stories for behavioural questions, a rounds guide and a calendar file (PREP-7, PREP-8). Merged as PR 156.
- **26 Nov (interview prep, job post):** a pasted job post puts its matching questions first with no AI, a company type tunes the mix, and Pro can have ten questions written for the post, labelled "Generated for your JD" (PREP-5, PREP-6). Merged as PR 155.
- **26 Nov (interview prep plan):** `/interview/prep` plans the questions for each day until an interview date (PREP-1), saved to the account when signed in (PREP-3), and replaces the interview date on `/plan` (PREP-4). 50 behavioural questions for every role were drafted, signed off by the owner the same day and are live (PREP-2); unsigned questions are now kept out of the build (IQ-6).
- **21 Nov (built in India, for the world):** the site and the Product Hunt launch no longer say Xplaind is only for India; brand lines say "Built in India, for the world" (BR-11). India-specific facts stay.
- **21 Nov (interview headline):** the AI interview page says "AI mock interviews that score you like a hiring panel" and the home pill "AI mock interviews that score you." (VI-20; owner: "talks back" said nothing, every interviewer talks). The Product Hunt tagline matches: "Free AI career roadmaps + AI mock interviews that score you". Keep "Zarina" off external marketing.
- **20 Nov (interview start screen):** the confusing "I will type my answers" checkbox is gone; typing is the Type button on the call screen (VI-19).
- **20 Nov (AI costs):** AI call costs were never being recorded (a database function changed outside the repo); fixed, so the monthly AI cap works again; the owner set AI_MONTHLY_CAP_USD to $50 in Vercel (production) for the launch. Pro now has a fair-use AI allowance sized to the pass, so no learner costs more than they paid (PAY-13).
- **20 Nov (launch check):** the site was checked end to end for the Product Hunt launch on 21 Nov (1:30 pm IST); /signup and /login now reach the sign-in page and missing pages show a branded 404 (LR-1, LR-2). Product Hunt launch scheduled, with the PRODUCTHUNT code (25% off the 6-month pass until 30 Nov).
- **19 Nov (home page):** "Continue where you left off" is only on My progress now, not the home page (HM-5).
- **18 Nov (quiet place):** the AI interview asks for a quiet place, on the start screen and in Zarina's first line (VI-18).
- **18 Nov (roadmap topics open lessons):** no side panel; the lesson follows the roadmap it was opened from, with next topic and back to the same place on the map (RM-16).
- **18 Nov (harness engineering):** two Pro 2 lessons (advanced harness engineering, harnesses for long-running agents) on Agentic AI, AI Engineer, FDE and GenAI roadmaps, five interview questions and a guided project (HE-1). Signed off by the owner and merged.
- **18 Nov (AI security roadmap):** a tenth role, AI Security Engineer, from zero security knowledge: 7 stages, 40 lessons (23 new), 2 guided projects, 22 interview questions, 4 certifications, a pay band (SR-1). The owner reviewed it on the preview and signed off.
- **18 Nov (link check):** every outside link in the content is opened every Monday; broken ones are listed in one GitHub issue and cards show when their link was checked (ED-5).
- **17 Nov (one mock interview):** setup by role and experience or by job description, bank questions plus one or two written for the job; the free timed version stays below as the fallback (VI-11).
- **17 Nov (AI interviewer, round 5):** after studying Hirevox (built on Vapi; owner chose to keep our own pipeline): hiring-style report with verdict, skills and quoted evidence, a 4-week plan; smart end of turn; Answer now; sharper follow-ups (VI-10).
- **17 Nov (AI interviewer, freeze fix):** a stuck transcription request could freeze the call on "Sending…"; every wait now has a time limit, and the route logs timings (VI-9).
- **17 Nov (AI interviewer, round 4):** after the owner's third test: Sarvam speech-to-text with the question's terms as hints, silence measured from the microphone, 5 s (7 s) pauses (VI-9).
- **17 Nov (AI interviewer, round 3):** after the owner's second test: functions moved to Singapore, streamed voice, instant reactions, adaptive pause with Hold on, a full-screen call screen (VI-8).
- **17 Nov (AI interviewer, round 2):** after the owner tried it: hands-free conversation, natural Sarvam voice (Zarina), chat bubbles and a state circle (VI-6, VI-7).
- **16 Nov (AI voice interviewer):** Pro-only AI interviewer in the mock interview: questions read aloud, 1 or 2 follow-ups on what was said, a scored report, only the score kept (VI-1 to VI-5).
- **16 Nov (analytics, PR 110):** cookie-free PostHog visitor analytics, off until its key is set (AN-2).
- **16 Nov (MB-12, picture reading, PR 108, merged):** the notes tool reads scanned PDF pages and pictures in slides, Pro only, and opens .pptx. Consent shown before sending; `/api/ai/book-pictures`; kind `scan`. Code: `src/lib/ai/scan.ts`, `src/lib/book/pictures.ts`, `pptx.ts`, `src/app/ai/book/picture-panel.tsx`. Limits: 30 pictures per upload, 4 per request, Pro 60 requests a day (`TIER_LIMITS`), free and guests 0; `runAi` has a `burst` option (12 a minute here). JSZip is a direct dependency. The privacy page was reworded and needs the owner's lawyer to recheck it.
- **16 Nov (phone Google sign-in, PR 107):** Google sign-in on phones stays in one tab (AC-1b); needs the redirect URI added in Google Cloud first.
- **16 Nov (iPhone PDF fix, PR 105):** PDFs failed to open in the notes tool on iPhones; switched to the PDF.js legacy build with a stream polyfill (MB-11).
- **16 Nov (full check, PR 104):** one full analysis of every feature: the production Vercel and Supabase logs, a live crawl (662 pages), probes of all API routes, a production build with the whole browser suite, and a 69-page sweep. Fixed: a rendering error on every signed-in visit to the dashboard, settings and billing (QA-4); duplicate saved test attempts (QA-5); the missing `last_lesson` columns (applied to production); the mock interview page wider than a phone (QA-6). `CRON_SECRET` and `RESEND_API_KEY` set in Vercel (the Resend domain was already verified). After the merge (PR 104, live on xplaind.in): the weekly email route accepted the cron secret and answered `{sent: 0, failed: 0}` (nobody has opted in yet); the 74 duplicate test attempts were deleted (4 attempts for 4 learners remain); 18 signed-in requests to the dashboard, settings and billing logged no error on the new deployment (the old one had logged the clock error 122 times); no failed Supabase requests since the deploy.
- **16 Nov (PR 103):** the Interview page opens on the question bank, with the preparation links in a side panel (IP-5).
- **16 Nov (database, outside the repo):** the nine missing tables were created by applying the 7 Nov and 14 Nov migrations to production, and the `xp100` promo code got its 30 Nov expiry.
- **16 Nov (PR 100 and 101):** this handover brought up to date and made a standing rule (DOC-3, PR 100); video lessons stop sending learners to youtube.com: the player is sandboxed so its YouTube links do nothing (VD-3, PR 101).
- **16 Nov (PR 96 to 99):** the home page promotes lessons in your own language (LT-2, PR 96); the loading screen with the animated Xplaind X, and a steadier home search test (UX-7, PR 97); the business name corrected to ZEREH Ventures (BIZ-1, PR 98); the Library opens on technical lessons, Library and Topics merged, patterns and system design last in Interview, practice cards in one place, no glossary on Practice, and "Pricing" instead of "Pro" in the menu (LY-1, LY-2, IP-4, NV-8, PR 99). Also that day, outside the repo: `xp100` given an expiry of 30 Nov, and a read-only check of DNS, certificates and the Supabase tables (the migrations warning in 9).
- **12 Nov:** the notes tool's study loop (MB-8 to MB-10, PR 68); a narrower product (FOCUS-2): the AI roadmap generator, X Bot and the Rust track removed, and the weekly plan and Monday emails merged as "Stay on track".
- **2 Nov (also):** fewer AI tools. The AI roadmap editor and AI course generator were removed and the AI coach was merged into the tutor; the roadmap generator, tutor, notes-to-test tool and resume review stay.
- **4 to 6 Nov:** many owner-list rounds (roadmap drawer, lesson layout, topic tracks, "Commit to 90 days", a DataCamp-style minimal direction). XP and badges were removed, and month-based durations were removed from the site.
- **6 to 7 Nov:** research on AI interview prep demand and on AlgoMaster (a Claude doc, "Xplaind: the AlgoMaster for AI roles", may no longer be reachable after an account change). PR 36: lesson layout fix, data engineering channel videos, testimonials, cheatsheets. PR 37: the Interview section (patterns and worked designs). PR 38: software engineering and Git track, "Commit to 90 days". PR 39: the minimal look, site-wide (BR-3).
- **8 Nov (later):** PR 44: this handover. PR 45 and 48 to 51: book-informed lessons batches 2 to 6 (LQ-2 to LQ-6). PR 46: every DeepLearning.AI course and Andrew Ng's courses as video courses (VD-2). PR 47: Pro passes with Cashfree in test mode, tiered AI limits, pricing, billing and refund pages (PAY-1 to PAY-6). PR 52 to 54: deepening older lessons, three batches of three (LQ-7). PR 55: the remaining 74 AI-engineering lessons deepened in one pass (LQ-7). PR 56: the 11 classic ML lessons (LQ-7).
- **7 to 8 Nov:** PR 40: three book-informed lessons (LQ-1). PR 41: videos page by topic with filters and view counts (VD-1). PR 42: sideways testimonials with excerpts, example-week card, line-art covers, infographic cheatsheets (BR-4). PR 43: cheatsheets paused, reviewed marks, product focus recorded (CS-3, FOCUS-1).

`docs/decisions.md` is up to date to 16 November (it has entries for LT-1, LT-2, UX-7 and the Library and menu restructure). Add new decisions there as you make them.

---

## 14. The other docs

| File | What it is |
| --- | --- |
| `CLAUDE.md` | Project rules for Claude Code. Short. Read every session |
| `AGENTS.md` | Warning that Next.js 16 differs from older versions |
| `docs/PRD.md` | The spec. Requirement rows by ID. The live source of truth |
| `docs/decisions.md` | Why choices were made, slice by slice, to 16 Nov. Read the newest entries first |
| `docs/seo-keywords.md` | The keyword map and Search Console steps (SE-8) |
| `docs/notes-tool-ideas.md` | Ideas for the study-from-notes tool (Indian exam formats, chapter summaries and more) |
| `.claude/skills/README.md` | Which design, 3D and motion skills are in the repo (about 127) and where they came from; they load in every session, nothing to install |
| `docs/brand.md` | Logo, colour, type, buttons, corners |
| `docs/product-plan.md` | Nine paths and the feature phases |
| `docs/supabase-setup.md` | Step-by-step account set-up for the owner |
| `docs/handoff.md` | The older (25 to 26 Oct) handoff. Superseded by this file; kept for history |
| `docs/roadmap-sh-comparison.md` | How the roadmaps compare to roadmap.sh |
| `docs/review/` | Notes from the October content review pass |

---

## 15. Appendix: PRD requirement families

`AC` accounts · `AG` AI needs an account · `AI` AI tools · `AN` funnel counts · `A11Y` accessibility · `BIZ` business details · `BK` books and affiliate · `BL` blog · `BR` brand and look · `CB` colleges and batches · `CG` content gates · `CM` commitments and reminders · `CO` spend caps · `CS` cheatsheets (paused) · `CT` certificates · `DOC` documentation · `ED` editorial rules · `FOCUS` product focus · `GP` guided projects · `IL` tutor in Indian languages · `IP` interview patterns and interview page · `IQ` interview questions and mock review · `IR` interview readiness · `JB` jobs and salaries · `JM` resume to job match · `LB` papers and free books · `LQ` book-informed lessons · `LT` lesson translations and promoting them · `LY` Library · `MB` study from notes and books · `MO` motion and 3D · `NG` nudges · `NV` navigation · `OP` pricing around outcomes · `OS` outcome stories · `PAY` Pro passes and payments · `PF` public profile · `PG` code playground · `PL` placement test · `PP` interview date plan (replaced by PREP) · `PREP` interview prep plan-date plan · `PR` practice and project review · `PV` privacy · `QA` quality and performance · `QS` 2-minute check · `RD` roadmap PDF · `RF` referrals · `RG` roadmap gates · `RM` roadmaps and lessons · `RV` resume review · `RZ` Razorpay · `SC` security · `SE` search and AI answer visibility · `SO` social proof · `SU` sign-up gates · `SWE` software engineering track · `TR` trust and founder story · `UX` look and feel details · `VD` videos page · `VS` voice and mock interview · `WP` weekly plan · `XB` X Bot (removed).

## Restore points

- **Before the unslop passes (UX-5, UX-6), 13 Nov 2026.** The site exactly as it was is saved on the branch `backup/pre-unslop-2026-11-13` (commit `1b76ae7`). The unslop change is one squash commit on main, `22e21a4` (PR 75). To roll back in one step, either:
  - revert it: `git revert 22e21a4` on a branch, then merge that PR; or
  - in Vercel, open Deployments, find the production deployment of `1b76ae7` and choose "Instant Rollback" (fastest, no code change; the next merge to main deploys again).
  Keep the backup branch; do not delete it.

- **Before the Library, menu and loading-screen changes, 16 Nov 2026.** The last `main` commit before the Library and menu restructure is `41b5510` (PR 98). The restructure (LY-1, LY-2, IP-4, NV-8) is one squash commit, `8f85bcc` (PR 99): `git revert 8f85bcc` on a branch undoes it (old `/topics` links keep working either way). The loading screen (UX-7) is `3a2a8d8` (PR 97). In Vercel, "Instant Rollback" to the production deployment of `41b5510` is the no-code way back.
- **Database changes made outside the repo:** the `xp100` promo code's `expires_at` was set to 2026-11-30 23:59:59+05:30. To lift it: `update public.promo_codes set expires_at = null where code = 'xp100';`.

