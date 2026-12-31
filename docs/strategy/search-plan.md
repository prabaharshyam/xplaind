# Search plan: ranking for AI roadmap searches

Written 2026-12-31 for the owner's request (his words): "I want our app to show up on top of the search engines and answer engines and ai results" for eight searches, plus "high volume and medium difficulty top searched relevant keywords". Requirement SE-22. It adds to [../seo-keywords.md](../seo-keywords.md) (SE-8) and uses the drafts in [launch-kit.md](launch-kit.md).

Nobody can promise the first place on Google or in an AI answer. This plan says which searches a new site can win first, what we changed, and what still needs other sites to vouch for us.

## Where we stood on 31 December 2026

Read in the owner's Google Search Console (data to 29 December) and in Google India's first page (signed-in Chrome, India results, personalisation off).

- **Our own numbers** (clicks, views, positions) stay out of this public repository. They are in the owner's Claude Doc "xplaind.app: search plan" and in Search Console.
- **First page:** Xplaind was on none of the eight. All eight showed Google's AI Overview.

Why, in order of weight:

1. **Google had not read our main pages at the new address.** The AI Engineer, FDE, Gen AI and Agentic roadmaps and AI basics were all missing from its index. Most of the site was found but not read.
2. **The move from xplaind.in was never filed.** Filed and accepted on 31 December.
3. **Crawling was spent on files that are not pages.** Most requests went to the data Next.js loads for clicks, and few to pages.
4. **Almost no other site links to us.** Search Console listed one.

## One page for each search

Demand is Google Trends for India, 12 months to 31 December 2026, relative to "ai engineer roadmap" = 1. It is not a monthly count: Google gives those only inside a Google Ads account, and we have none. Difficulty is our own reading of who holds the first page, not a tool's score.

| Search | Demand | Difficulty | Our page | When to expect movement |
| --- | --- | --- | --- | --- |
| FDE roadmap | under 0.5, new | Low | `/roadmap/forward-deployed-engineer` | First |
| Forward deployed engineer roadmap | 6 for "forward deployed engineer", about 20 times higher than a year ago | Low to medium | the same page | First |
| Gen AI roadmap | under 0.1 | Medium | `/roadmap/genai-engineer` | Second |
| How to transition into AI | too low for Trends | Medium: forums and LinkedIn posts | `/switch` | Second |
| AI engineering roadmap | 1 | Medium to high | `/roadmap/ai-engineer` | Third |
| Top AI roles | 9 for "ai roles" | Medium to high | `/blog/top-ai-roles` (new) | Third |
| AI basic | 4 for "ai basics" | Very high: Google, OpenAI, IBM | `/topics/ai-basics` | Long term |
| AI learning online | 31 for "learn ai", 7 for "ai courses online" | Very high: Coursera, Udemy, Jio | `/` | Long term |

### Searches we added

| Search | Demand | Difficulty | Our page |
| --- | --- | --- | --- |
| ai jobs, ai jobs for freshers | 71, 1.4 | High, medium | `/jobs` |
| ai certification | 23 | High | `/certifications` |
| free ai course with certificate | 16 for "free ai course"; our biggest source of views today | Medium | `/blog/free-ai-courses-with-certificate-india` |
| ai engineer salary | 13 | Medium | `/jobs` |
| ai roadmap | 5 | Medium to high | `/paths` |
| agentic ai course, agentic ai roadmap | 4, 0.2 | Medium | `/roadmap/agentic-ai-expert` |
| prompt engineering course | 2.8 | Medium to high | `/topics/using-ai` |
| ai engineer interview questions | 1 | Medium | `/interview/for/ai-engineer` |
| how to become an ai engineer | 0.7 | Medium | `/blog/how-to-become-an-ai-engineer-in-india` |
| forward deployed engineer salary | 0.5 and rising | Low | the FDE roadmap |
| forward deployed engineer interview | too low for Trends; we already rank near page one | Low | `/interview/for/forward-deployed-engineer` |
| ai automation specialist roadmap | too low for Trends; we already rank near the top | Low | `/roadmap/ai-automation-specialist` |
| ai security engineer roadmap | too low for Trends | Low | `/roadmap/ai-security-engineer` |
| ai engineer roadmap for beginners, software engineer to ai engineer | from Google's "people also search" | Medium | `/roadmap/ai-engineer`, `/switch/developer` |
| highest paid ai jobs, top ai roles in india | from Google's "people also search" | Medium | `/blog/top-ai-roles` |

Rule: never build a second page for a search in these tables. Two of our pages for one search compete with each other.

## Links and mentions, in the order to do them

This is now the part that decides the harder searches. All of it is the owner's to post, from their own accounts. No paid links, no fake reviews, no link swaps. One community post a week.

### 1. Put the public roadmap list on GitHub

GitHub lists sit on Google's first page for "ai engineering roadmap", "fde roadmap" and "gen ai roadmap". `npm run companion -- ../ai-engineer-roadmaps` already writes the whole repository: 11 roadmaps, 500 questions and the starter kits.

- **Name:** `ai-engineer-roadmap`
- **About line:** "AI roadmaps for 2027: AI engineer, forward deployed engineer (FDE), Gen AI, agentic AI and seven more, with 500 interview questions and project starter kits."
- **Website:** https://xplaind.app/paths
- **Topics:** `ai-engineer`, `roadmap`, `forward-deployed-engineer`, `generative-ai`, `ai-agents`, `interview-questions`, `llm`

### 2. Finish the profiles that already exist

F6S, AlternativeTo, Tracxn and Product Hunt were filled in during November and December. Check that each one links to https://xplaind.app and not to xplaind.in. Then add the same address to the LinkedIn company page, the YouTube channel's About and every video description, and the owner's own LinkedIn "Website" field. Send the correction to Zaiphr Labs (words in the launch kit).

### 3. Write where Google already looks for "how to transition into AI"

Reddit, LinkedIn and Medium hold that first page, so a good answer there can rank within days.

**Reddit, r/developersIndia or r/careerguidance (read the rules that day)**

> **Title:** Moving from support or testing into AI: the order I would learn things in
>
> I built a learning site for this, so take that into account. After sorting several hundred topics into an order, this is the short version:
>
> 1. How language models work and where they fail. A week, no code.
> 2. Python up to calling an API and reading a file. Skip web frameworks.
> 3. One small app that answers questions from your own team's documents.
> 4. Twenty test questions for that app, with the right answers written down.
> 5. An agent that does one task from your current job.
> 6. Explaining all of it out loud, including what broke.
>
> Testers have an advantage at step 4 and support people at step 5, because they already know how things fail.
>
> If you have made this move, what did you learn too early or too late?

Give the link only if someone asks: https://xplaind.app/switch

**LinkedIn article (the title is the search)**

> **Title:** What is a forward deployed engineer, and how do you become one?
>
> Two years ago almost nobody advertised this job. Revelio Labs counted fewer than 150 new openings worldwide in January 2025, and more than 7,500 in October 2026.
>
> A forward deployed engineer works inside a customer's business. They watch how the work is done, agree what success looks like, then build the system on the customer's own data and stay until people use it every day.
>
> So the job needs two sets of skills. The first is engineering: Python, APIs, search over documents, agents, testing and cloud. The second is less common: asking good questions, cutting a vague problem down to something you can ship in weeks, and explaining trade-offs to people who don't code.
>
> If you are a software engineer, you have most of the first set. Start with the second. Take the next customer call your team would rather avoid.
>
> I put the full learning order here, with the interview questions: https://xplaind.app/roadmap/forward-deployed-engineer
>
> Source for the numbers: Revelio Labs, 22 December 2026.

**dev.to or Medium (set the canonical link to our page if you copy any part of it)**

> **Title:** The FDE roadmap I wish I had: 6 skills in order
>
> Use the six stage titles from our FDE roadmap as headings. Under each, write two or three sentences on one thing you got wrong yourself. End with the link to the full roadmap.

### 4. Ask people who list resources

- **College placement cells and coding clubs:** ten a month. A link from a college site counts for more than fifty profiles.

> Hello, I run Xplaind, a learning site for AI careers. Your placement page lists study resources for students. We have a step-by-step AI engineer roadmap and 500 interview questions with answers, and the roadmaps, the questions and the beginner lessons are open to students without payment. Would you consider adding it? https://xplaind.app/roadmap/ai-engineer If anything on it is wrong or missing for your students, I would like to know that too.

- **People who write "AI roadmap" lists:** the authors of the pages that rank for these searches. Offer one thing their list lacks, such as the 2026 FDE hiring figures or the salary table with check dates. Do not ask for a swap.

### 5. Give writers something to quote

One small page of our own figures each quarter earns links that a lesson never will. The first one we could make: "What Indian companies ask for in 200 AI job posts", counted by hand, with the method shown. Not started; it needs the owner's yes.

## How we will know it is working

Once a week, from Search Console: position and impressions for every search in the tables, how many main pages are in the index, and any new linking site. Read the eight searches on Google India once a month, because the first page moves slowly.

- **By the end of January:** all pages in `sitemap-main.xml` indexed at the new address, and impressions for the FDE and AI engineer searches.
- **By the end of March:** FDE searches on page one or two, if the GitHub list and two or three articles are out.
- **AI answers:** they quote pages that already rank and state a clear answer, so they follow the same work. Check each month whether the AI Overview, ChatGPT and Perplexity name us for the FDE searches.

These dates are our estimate, not a promise.

## After the merge

1. Submit `https://xplaind.app/sitemap-main.xml` in Search Console.
2. Run the IndexNow workflow (Bing, which ChatGPT search also reads).
3. Request indexing for `/paths`, `/switch`, `/jobs`, `/blog/top-ai-roles` and the changed roadmaps, about ten a day.
4. In two weeks, check in Crawl stats that "other file type" has fallen.
