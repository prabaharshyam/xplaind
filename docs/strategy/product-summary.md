# Xplaind product summary for marketing

Written 12 Dec 2026 from a read of this repo's `main` branch at commit 23a9546 (docs/HANDOVER.md, README, content/, src/app/page.tsx, src/lib/billing/plans.ts, docs/seo-keywords.md). Nothing in the repo was changed by that read. Counts and prices are as of that date; check the code before relying on them.

## In one line

The site sells a career switch into AI, with a paid AI mock interview. It has 10 role roadmaps and 420 lessons (182 of them expert lessons), 71 of them (the basics) free with a free account and 349, intermediate to expert, in Pro (PAY-23, 22 Dec).

## The product

- **Content:** 10 role roadmaps (content/goals), 420 lessons (content/stops; 182 are expert lessons, in English only for now), 952 translation files (Tamil, Hindi, Tanglish, Hinglish), 501 interview questions, 579 check questions, 420 glossary terms, 26 projects, 22 interactive Xplorables, 7 blog posts (last on 10 Nov). The README still says nine roadmaps.
- **Paid (Pro):** the AI mock interviewer, resume review and AI tutor. Pro passes: ₹399 for 30 days, ₹2,394 for 6 months, ₹4,788 for 12 months, with 50% off the 6-month and 12-month passes for Christmas and New Year 2027 (PAY-20, 21 Dec; the ₹99 7-day pass was withdrawn on 5 Dec). Razorpay is live.
- **Free account:** one 2-question AI interview, 3 resume reviews, 5 tutor questions a day.

## What matters for positioning and content

1. **Audience:** since 1 Dec the home page says "Move into AI from any job. We show you the way." It speaks to working professionals first and students second. Page title: "Learn AI Online: Your AI Career Path From Any Job".
2. **What earns money:** roadmaps and lessons bring traffic; the mock interview report and resume review are what people pay for.
3. **Languages:** every lesson except the expert ones is also in Tamil, Hindi, Tanglish and Hinglish, which is 952 translated pages.
4. **Videos:** 238 of the 420 lessons have an explainer video on the site, and none is on YouTube yet. A YouTube cut (with a "start free" end card) is already built into the video tool.
5. **Search and sharing:** the sitemap covers every role, lesson, translation and interview question page (about 1,755 pages sent to IndexNow on 4 Dec); llms.txt, structured data and FAQ schema, per-page share images. Interview score cards and certificates share to LinkedIn; referral links (/r/code) and promo codes (three end 31 Dec) exist.

## Positioning history

- 21 Nov: "Built in India, for the world"; Product Hunt launch (2 points, daily rank 148).
- 29 Nov: "Learn it in order. Prove it in the interview."
- 1 to 3 Dec: repositioned for working professionals moving into AI from any job, students second; /switch with six field pages.

## Gaps

- **Message:** the Product Hunt tagline ("Free AI career roadmaps + AI mock interviews that score you") leads with "Free", but the site's own rule (SE-8 in docs/seo-keywords.md) is never to call Xplaind free in titles, headings or buttons. Three messages are live: free roadmaps, career switch and mock interview.
- **Proof:** 5 testimonials; the 30 Nov note recorded 5 free interviews started and 2 reports.
- **Channels:** the site links no Xplaind social accounts, only the founder's LinkedIn. The blog has 7 posts, the last from 10 Nov.
- **Email:** the weekly 90-day email and daily prep email need an account, so a visitor can't leave an email without signing up.
- **Measurement:** PostHog is on, but Vercel page-view analytics is off, so the most-read lessons can't be seen.
- **Other:** WhatsApp reminders agreed but not built; Search Console set up 4 Dec, Bing not used.
