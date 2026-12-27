# Launch ad kit (MKT-1, 27 December 2026)

Eight images and four videos, each in 4:5 (feed) and 9:16 (Stories, Reels, Shorts). The finished files are not in git; the sources and how to make them again are in `marketing/ads/`.

## What the research says

No public source shows a course brand's real sales per ad. These are the best stand-ins: how long an ad has been kept running, and how often a type of ad wins. Read them as direction, not proof.

| Finding | Source | Used in |
| --- | --- | --- |
| Price-anchor hooks win often (10.9%) and draw twice their share of spend; offer-first banners win 8.7% | [Motion, about 550,000 Meta ads, Sep 2025 to Jan 2026](https://runneth.com/library/talk/we-analyzed-500k-in-meta-ads-to-find-hooks-formats-that-always-win/) (a sale season, so offers may look stronger than usual) | price, order |
| Product demos win 8.1% | same | interviewer, feedback |
| Openers that answer a common question lasted longest: 94% still running at 90 days (only 18 ads) | [SheConverts, 365 coded videos](https://sheconverts.com/best-ugc-ads) | no-code, quiz |
| "Enroll today, no experience required" ran 216 days on 311 ads | [Coursera, AdManage](https://admanage.ai/ad-library/coursera) | nocode, no-code |
| "Unlimited Learning, Half Price" ran 304 days on 376 ads; "Become a Data Analyst" 303 days | [DataCamp, AdManage](https://admanage.ai/ad-library/datacamp) | price, tester |
| 91% of Final Round AI's ads are video; "Interviews feel unpredictable?" ran 106 days | [Final Round AI, AdManage](https://admanage.ai/ad-library/final-round-ai) | interviewer, feedback |
| Questions about getting a job beat lists of features | [Web Tonic, second-hand](https://www.webtonic.io/blog/education-coaching-ad-creative-statistics) | all |

**Seen working elsewhere, left out on purpose:** "first 1,000 learners only" and "last chance" (false urgency), "top candidates are secretly using AI" (cheating), and any promise of a job or salary.

## The ads

| File | Idea behind it | Main text | Headline | Button | Page |
| --- | --- | --- | --- | --- | --- |
| **interviewer** (video) | See it work | Most mock interviews read you a list. This one listens, then asks about what you just said. You get a score, what you covered and what you missed. Your first interview is free: 2 questions, about 10 minutes, no card. | Practise with an AI interviewer | Learn more | /interview/simulator |
| **feedback** (image) | The missing answer | "We have decided to move forward with other candidates." It never says why. Practise out loud with an AI interviewer and see which points you covered and which you missed. Your first interview is free, no card needed. | See what you missed | Learn more | /interview/simulator |
| **quiz** (video and image) | An open question | What are embeddings, and how are they used in search? Say it out loud before you read on. A strong answer has three parts: numbers that hold meaning, similar meanings close together, and search that returns the nearest ones. Now try it with an interviewer who asks a follow-up. | Could you answer the follow-up? | Learn more | /interview/simulator |
| **no-code** (video), **nocode** (image) | Removes the fear | AI Product Manager: no coding. AI Governance Specialist: no coding. AI Automation Specialist: light code, about 3 months at 5 hours a week. Pick the work you do today and see the AI roles that fit. | AI roles that don't start with code | Learn more | /switch |
| **tester** (image) | You already have half the skill set | Test cases, regression runs, clear bug reports. AI teams need all three, because someone has to check whether the answer is right. See the AI roles that fit a tester and how long each takes. | From software testing to AI | Learn more | /switch/testing |
| **order** (video), **tabs** (image) | Too much choice | Forty saved videos, two finished. That is an order problem. Xplaind gives you one roadmap for the AI role you want, with short lessons in plain English and an AI interviewer to practise with. | One roadmap for your AI role | Learn more | / |
| **price** (image) | A small daily cost | AI mock interviews with a score, 420 AI lessons in plain English, and resume reviews matched to the job. ₹399 for 30 days, GST included. No auto-renewal. Full refund within 7 days. | Xplaind Pro: ₹13 a day | Learn more | /pricing |
| **lang** (image) | Feels like it is for me | Learn AI in Tamil, Hindi, Tanglish, Hinglish or English. Same roadmap, in the words you think in. Expert lessons are in English. | Learn AI in your language | Learn more | / |
| **quote** (image) | Someone like me | "Knowing what to learn and where to start makes a huge difference." One roadmap for each of 11 AI roles, from the first lesson to the interview. | Know what to learn next | Learn more | / |

End every link with this, changing the last word to the file name:
`?utm_source=meta&utm_medium=paid&utm_campaign=launch&utm_content=interviewer`

## Running them

1. **Not before** the Anthropic credits are in: the free interview is the promise in half of these ads.
2. **First week:** interviewer, no-code and order (videos), feedback, price and tester (images). Hold the rest for week two, because short videos tire in 2 to 4 weeks.
3. **One campaign, India only, broad audience, link-click goal.** We have no pixel (house rule), so Meta cannot aim for buyers. Judge ads in PostHog: `signup`, `interview_started`, `checkout_start` and `purchase` for each `utm_content`.
4. **The sum that matters:** for a ₹399 pass, if 2 in 100 clicks buy, a click must cost under ₹8 to break even; at 1 in 100, under ₹4. Start small, and stop an ad that brings clicks but no interviews.
5. **Show price ads to people who have already visited or followed** where possible. Lead with the demo for strangers.

## Rules these follow

- Xplaind is never called free in a headline (SE-8); "your first AI interview is free" appears only as a fact.
- The interviewer's name stays out of outside marketing.
- Meta does not allow text that says something personal about the reader ("Are you bankrupt?" is its own example). Write about the work ("for software testers"), never "Lost your job?".
- The report in the ads is the site's sample report and says so. No real learner's data is shown.
- **quote:** the five testimonials were shared for the site. Get the person's written yes for paid ads first.
- The half-price offer is not in any ad: it lasts 30 minutes from a visitor's first view, so a fixed ad would mislead. It still greets them on the site.
- India's 2024 rules on coaching ads were not read in full (the government page could not be opened). The ads make no job, salary or success-rate claim, which is what they are reported to target.
- Prices, lesson counts and times were checked on the live site on 27 December 2026. If one changes, change the ad.
