# grasp.study teardown

Written 17 Dec 2026 at the owner's request: "a new competitor called grasp.study ... a complete end-to-end study about their platform, design, product engineering, sales technique, content quality, standards, positioning ... compare and evaluate their roadmap and ours." The owner supplied a screen capture of the "AI Engineering" course Grasp generated (18 Dec 2026, 02:01 local).

Sources: grasp.study's public pages, llms.txt, sitemap, /about, /plans, /mcp, the Terms (last modified 28 May 2026) and Privacy Notice (25 Nov 2026), one public lesson, the public copy of the AI Engineering course, response headers, and the press coverage of the 2023 seed round. I did not sign up, so the signed-in app (mentor chat, exercises, notebooks) is described from Grasp's own copy and the screen capture, not used. Figures are as of 17 Dec 2026; recheck before relying on them.

## Verdict in one paragraph

Grasp is a well-funded, well-built **generalist** course generator: tell an AI mentor what you want to learn and it writes a personal syllabus, then stitches each hour-long lesson together from YouTube clips (with timestamps), articles and its own glue text, plus exercises. It is $6 a month for 12 lessons. It is not a career product: no roles, no jobs, no interview, no projects with pass criteria, no certificates seen. Its AI Engineering course is a solid, rigour-minded **ML-plus-RAG** course, but it stops where AI engineering jobs start (no deep learning, agents, tool calling, deployment, cost, fine-tuning, system design or interviews). Threat to Xplaind: **medium**. Same buyer only when someone types "learn AI engineering" into a general tool; much bigger reach than us through ads, programmatic SEO (136,406 indexed URLs) and an MCP server inside Claude and ChatGPT. Our answer is the outcome: original lessons, projects with pass criteria, the mock interview and the Proof Sprint.

## 1. Company

| Item | Finding | Source |
| --- | --- | --- |
| Legal entity | Grasp Technologies Limited, England and Wales, company 13892273, registered office in Altrincham; team "made in London" | Terms 1.1, llms.txt |
| Founded | 2022, by Ed Matthews (CEO) and Jacob Sidorov, early Revolut employees | Tech.eu, UKTN, 2023 |
| Funding | About $4M seed (July 2023), led by Balderton; Point Nine, Moonfire and Mozilla also invested. About page: "We share investors, including one of Revolut's cofounders." | Press, /about |
| Team listed | 6: Ed (CEO), Oleg (cofounder, CTO), Serge (cofounder, Head of AI, ex astrophysics, "senior research role at a major ML lab"), Iana (AI), Lina (Product), Danil (founding engineer). Jacob Sidorov is not on the page | /about |
| Hiring | "Marketing Lead: be Grasp's first marketer" | /about |
| Traction | Own words: "We have a small, growing customer base and investors who use the product themselves." One testimonial on the home page | /about, home |
| History | 2023: waitlist, "adaptive learning platform for complex subjects", starting with programming. 2026: AI-curated courses on any subject, $6 a month. The old app lived at paths.grasp.study, which now redirects to grasp.study | Press, redirects |

Read: three and a half years and $4M in, with a small customer base and no marketer yet. They are now turning on paid acquisition (section 5).

## 2. Product

**Promise:** "Learn anything with a course built for you." Hero (two versions are being A/B tested, see 5): "Where remarkable people learn. A structured course built from real resources, shaped around what you already know." and "Structured, Personalised Courses. AI harnessed for lifelong learning." Footer: "For people who care about understanding."

**Flow:**
1. You tell Grasp "the thing you want to understand" and "the time you have".
2. "Analyse your existing knowledge": the mentor chats with you and can read an uploaded CV (the Privacy Notice lists "your CV ... and the background we extract from it (education, work experience, skills, age, languages, hobbies and interests)").
3. "Find great resources": it searches the web for resources per gap, "keep the best and leave the rest".
4. "Structure a unique path": modules of hour-long lessons. Each lesson is generated on demand and costs one lesson credit. The capture shows "Creating 3 lessons · about 5 min left. No need to wait around. Notify by email."
5. Study: lessons with timestamped video segments, linked articles, code, exercises and quizzes graded by AI, an AI mentor chat, highlights and notes, progress dots per lesson.
6. "Edit with mentor" reshapes the syllabus; courses are versioned (V1, V2) and can be published, shared and "Featured" on the public Explore page.

**Other surfaces:**
- **MCP server** (`https://mcp.grasp.study/mcp`), with set-up steps for Claude, Claude Code, ChatGPT, Codex, Grok Build and VS Code: "Turn any lesson into hands-on practice in the agent you already use." Your assistant fetches the next lesson, sets up a notebook, coaches you and "sends your answers to Grasp for grading."
- "Grasp Concepts" at concepts.grasp.study (it now redirects to the home page).
- Google and email sign-in; Intercom support; emails through Loops.

**What it does not have:** job roles or role roadmaps, salary or job data, a placement test with a level, original lessons, projects with pass criteria or review, certificates, a mock interview, resume review, community, other languages (i18next is in the bundle but the site is English only), or a mobile app (the App Store "Grasp – Learn anything with AI" is a different developer).

## 3. Pricing and sales mechanics

| Item | Grasp | Xplaind |
| --- | --- | --- |
| Free | "The beginning of your first course is free" plus a 14-day trial. The trial covers exercises and mentor on lessons already generated, not new lessons | Every roadmap and lesson free with an account; a 2-question interview, 3 resume reviews and 5 tutor questions a day |
| Paid | One plan: $6 a month for 12 lessons; top-ups $0.50 a lesson; unused lessons roll over one month | $12 for 30 days, $49 for 6 months, $79 for 12 months (₹249, ₹999, ₹1,499 in India) |
| Billing | Stripe, monthly auto-renew. The trial "will automatically convert into a paid Membership" unless cancelled (Terms 2.8) | Razorpay passes; no auto-renew |
| Refunds | 14-day cooling-off for EU and UK consumers, which ends once you generate a lesson | See our terms |
| Real cost of their AI Engineering course | 85 lessons: about 7 months at $6 ($42), or $6 plus 73 top-ups ($42.50) in one month | The whole AI Engineer roadmap free; the interview and tutor in the $49 Job-hunt pass |

Sales technique: a tiny monthly price that feels like nothing, a credit meter that makes each lesson feel valuable, a free start that ends right after you are invested ("the beginning of your first course"), an auto-converting trial, "notify by email" plus abandoned-cart emails (the Privacy Notice names "abandoned shopping cart reminders"), and social sharing of your course.

## 4. Content quality and standards

**The lesson I read** ("Iterables vs. Iterators in Python", lesson 1 of the featured Asyncio course): about 1,200 words of clear AI-written glue ("Hello! Welcome to your first lesson..."), three timestamped segments of one Corey Schafer YouTube video ("Watch from 00:56 to 03:17"), one Real Python article section, a runnable code block, a comparison table and a "Next up". Accurate overall, with small over-generalisations (it calls every iterable "stateless" and says iterables "typically hold all values in memory", which is false for `range` or files). Readable and useful, but the substance is borrowed: the teaching is the YouTube video and Real Python.

**Standards they state:** "real resources", "the clearest, most credible resources on the web", exercises "that don't let you pretend to know". Each course shows its sources' favicons ("Built with resources from youtube.com, developers.google.com and 8 more sites"). The AI Engineering course leans on free sources: YouTube, Google's ML Crash Course, mooc.fi (University of Helsinki), Runestone Academy and Colab.

**Quality risks:** no human review is claimed; quality depends on third-party pages and video timestamps that can move or vanish; each learner's course differs, so there is no editorial version to fix once; and the Terms carry the usual AI disclaimers (bias, "struggle with understanding the nuances of language") and say no liability for reliance on content.

**Data standards (a contrast we should use):**
- Ad tracking: Google Analytics, Google Ads, Reddit, Meta and LinkedIn pixels. Reddit gets a hashed email, account id, pages and courses viewed, purchases and signups, outside consent regions "until you opt out".
- PostHog with session replay (cookieless in production).
- Learner data: "exercise answers, with your name and contact details removed" are used "to train, tune or customise models" (opt out by email). AI providers: OpenAI, Anthropic, Gemini on Vertex and AWS Bedrock.
- Age: under 13 barred; 13 to 17 "with the approval of your parent or guardian".
- Security is strong: strict CSP, HSTS preload, `X-Frame-Options: DENY`, `__Host-` CSRF cookie.

Xplaind runs no ad pixels, stores nothing for under-18s (PV-2) and does not train on learner answers. That is a selling point worth saying plainly on our privacy and pricing pages.

## 5. Growth, positioning and marketing

- **Positioning map on the home page:** a 2×2 of Personalised–Generic and Structured–Unstructured. Claude and Gemini are "Answers for you, if you know what to ask ... hard to keep going"; Google is "Find each resource yourself, and hope it's a good one"; Skillshare, Udemy and Coursera are "A fixed syllabus from a catalogue, written for anyone (and therefore no one)"; Grasp sits alone at personalised and structured. Clear and memorable.
- **A/B testing the landing:** the server sets a `landing_arm` cookie and the two heroes above differ.
- **Paid acquisition:** Google Ads, Reddit, Meta and LinkedIn conversion tracking. Reddit gets the richest data, so Reddit ads are likely their main channel.
- **Programmatic SEO at scale:** the sitemap lists **136,406 URLs**: 6,128 featured learner-made courses, 20,717 modules and 109,519 written lessons, regenerated daily. Every course gets a generated 1200×630 share image. Unlisted courses are `noindex`; deleted ones return 410. Their llms.txt is one of the best I have seen: it explains URL patterns, canonicals and indexing rules for AI crawlers.
- **Distribution inside AI assistants:** the MCP server puts Grasp inside Claude, ChatGPT and Codex. This is teardown upgrade 11 (docs/strategy/competitor-teardown.md), and Grasp shipped it first.
- **Brand:** founder self-study bios ("I taught myself..."), the Oxbridge tutorial system as the ideal, "a quiet revolution, household by household", Revolut pedigree.
- **Weak spots:** no blog, no visible social or community, one testimonial, no Product Hunt launch found, no marketer yet.

## 6. Design and engineering

- **Look:** black and white with one red-orange accent; display font Momo Trust Display (an 80 px H1), Momo Trust Sans for body text; black full-width bands; red circles and shapes as diagrams; a duotone 1960s library photo with pins; a bento grid at the end. Editorial and confident, with no gradients or glow. Their course page (the capture) is clean: numbered lessons, per-lesson progress dots, dashed outlines for lessons not yet written.
- **Weak details:** an emoji in the course banner ("👀 Someone wanted to learn this too"), lesson subtitles that repeat the title, and title case in machine-written titles. The 360 px layout holds up.
- **Stack:** React single-page app built with Vite (Rolldown), server-rendered for public pages (`x-ssr: rendered`), react-helmet, TanStack Query, i18next, nginx on Google Cloud (Cloud SQL, Cloud Storage), Stripe, PostHog, Intercom, Loops, Typeform, and a remote MCP server with OAuth. Lesson generation is asynchronous (minutes per lesson).

## 7. Their AI Engineering roadmap against ours

| | Grasp "AI Engineering" (V2, the owner's capture) | Xplaind AI Engineer (content/goals/ai-engineer.yaml) |
| --- | --- | --- |
| Size | 12 modules, 85 lessons of about an hour (about 85 hours); 16 videos and 16 articles so far (12 and 12 in the capture), filling in as lessons are generated | 7 stages, 75 lessons, 10 months, with hours per lesson; 4 project guides |
| Written by | An LLM per learner, from linked videos and articles | Our original lessons (the RAG lesson is 4,800 words) with flashcards, key terms, 3 or more videos and further resources; also in Tamil, Hindi, Tanglish and Hinglish |
| Stages | Python → files and libraries → school maths → pandas → regression → classification → ML pipelines → open language models → embeddings → document-grounded assistant → "safer demo" (Gradio) → portfolio project | Python and data → ML essentials → deep learning and transformers → building with LLMs (RAG, tools, agents) → testing and safety → production → design and interviews |
| Hands-on | Labs in a free Colab notebook with open models, so no paid API key | Python code blocks run in the browser (Run button, PG-7, PG-8) and `code_task` exercises; LLM labs use API keys (paid or free tier) |
| Checks | Exercises graded by AI; a final portfolio project with an untouched evaluation set | Check questions; project briefs with pass criteria (for example the RAG app needs a golden set of 20 questions, recall@5 and a fix with before and after) |
| End point | "Project Portfolio Walkthrough" | Design interview, portfolio and job search, AI mock interview |

**Where theirs is better (worth borrowing):**
1. **Very granular, outcome-first titles.** Every lesson is one measurable verb: "Calculate precision and recall from a confusion matrix." A beginner always knows the next small step. Our lessons are bigger (for example `cross-validation-leakage`).
2. **A rigour thread from start to finish:** a mean-prediction baseline, a majority-class baseline, splits without target leakage, an untouched test set used once, recall@k on labelled chunks, an insufficient-evidence rule, separating retrieval failures from answer failures, prompt-injection hardening, sanitised error logs, and writing down the demo's limits. We teach most of this (46 lessons mention baselines; `check-retrieval`, `prompt-injection` and `rag-app` cover the RAG side), but it is spread out, not a visible thread.
3. **Zero-cost LLM labs:** every lab runs in a free Colab notebook with open models, including the language-model ones. Our lessons already run plain Python in the browser, but our LLM lessons assume an API key, and only 4 lessons mention Colab. A no-key path fits our free-first promise.
4. **Gentler maths on-ramp:** linear equations, slope, mean and standard deviation, probability from counts, conditional probability, before NumPy.
5. **Shipping a demo safely:** a whole module on a Gradio front end, input limits, failure messages, latency and documented limits.

**Where ours is clearly better:**
1. **It reaches the job.** Theirs has no deep learning, PyTorch or transformers, no LLM APIs, structured output or tool calling, no agents, no Docker, FastAPI, deployment, monitoring or cost control, no fine-tuning, no system design and no interview prep. It is an "ML engineer plus RAG" course, not an AI engineer course in late 2026.
2. **Original, reviewed teaching** that is the same for every learner and gets fixed once for all, rather than stitched video timestamps.
3. **Projects with pass criteria** and review, not only AI-graded exercises.
4. **Career scaffolding:** roles, placement, interview questions, the AI mock interview, resume review, certificates and the Proof Sprint.
5. **Languages:** four Indian-language versions.

**One fix for us that the comparison exposed:** the AI Engineer roadmap's second lesson is still `ai-careers-india`. Since GL-1 (14 Dec) we speak to a global audience; a global "AI careers" lesson, with India as one section, should take its place on the roadmap.

## 8. What to do (ranked, cost-aware)

All of these are free except our own time. One batch, one PR, one production build.

1. **Say the difference on the home page (marketing, free).** Use their 2×2 idea against them: ChatGPT (answers, no path), YouTube and Google (no order), course catalogues and course generators (a reading list, no outcome), Xplaind (a path that ends in proof and an interview). Line to test: "A course teaches you. Xplaind gets you to the job." Keep "Move into AI from any job" as the main message.
2. **A no-key option for every LLM lab in the AI Engineer and GenAI roadmaps (content, free).** Plain Python already runs in our browser playground; for labs that call a model, add a free Colab notebook with a small open model next to the API version, so nobody needs a paid key to finish.
3. **Show each lesson's `outcome` under its title on roadmap pages (product, small).** We already store an outcome per lesson; Grasp's capture shows how much a one-line outcome helps scanning.
4. **Make rigour a visible thread (content):** a "baseline first" lesson early in ML essentials, and an "untouched test set" rule repeated in every project brief. Mostly linking and wording, not new lessons.
5. **Swap `ai-careers-india` for a global careers lesson on the AI Engineer roadmap (content).**
6. **Raise the MCP server (teardown item 11) from Later to Next.** Grasp proves the format: our glossary, roadmaps and check questions inside Claude and ChatGPT, with a link back. It needs a PRD row first, so it is the owner's call.
7. **Privacy as a feature (copy, free):** "No ad trackers. We never train on your answers." Grasp shares data with Reddit, Meta, Google Ads and LinkedIn; we do not.
8. **Learn from their llms.txt:** add URL patterns and indexing rules to ours.

**Do not copy:**
- Ad pixels (CLAUDE.md: no tracking scripts beyond the analytics chosen in the PRD).
- AI-generated lessons published at scale (CLAUDE.md: editorial content lives in content/; and 109K thin pages is an SEO risk if search engines tighten on scaled AI content).
- An auto-converting trial or per-lesson credits: they fight our free-first promise.

## 9. Watch list

- If Grasp adds career goals, jobs or interviews, the threat rises to high: they have the money, the team and the AI stack. Check /about, /plans and the home page monthly.
- Their first marketer's hire, and any Product Hunt or X launch.
- Whether "AI Engineering" becomes a featured course in their sitemap (today it is not), which would put it in search results against our AI Engineer roadmap.

## Sources

- [grasp.study](https://grasp.study/), [/about](https://grasp.study/about), [/plans](https://grasp.study/plans), [/mcp](https://grasp.study/mcp), [/llms.txt](https://grasp.study/llms.txt), [/sitemap.xml](https://grasp.study/sitemap.xml), [Terms](https://grasp.study/terms), [Privacy](https://grasp.study/privacy), [Membership FAQs](https://docs.grasp.study/membership-faqs)
- [The AI Engineering course](https://grasp.study/courses/053bca4c-1182-48f0-8a87-0cada17e8284) and the owner's capture of it (18 Dec 2026)
- [Sample lesson: Iterables vs. Iterators in Python](https://grasp.study/courses/669f581e-32ec-41cc-8890-62076087c8a6/modules/b7db3bd2-bbd5-4c18-90cc-1654bce8f5fc/lessons/572606c6-fa24-4a2b-9b0f-267cabdecac4)
- [Tech.eu, 31 Jul 2023](https://tech.eu/2023/07/31/uk-edtech-grasp-4m-accelerate-human-learning), [UKTN](https://www.uktech.news/education/grasp-3m-20230731), [Goodwin press release](https://www.goodwinlaw.com/en/news-and-events/news/2023/08/announcements-technology-grasp-raises-4-million), [API Evangelist profile](https://github.com/api-evangelist/grasp)
- Xplaind: content/goals/ai-engineer.yaml and content/stops on branch claude/confident-hopper-pvt4jq, 17 Dec 2026
