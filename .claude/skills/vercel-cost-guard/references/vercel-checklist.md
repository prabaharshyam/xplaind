# Vercel cost checklist

Settings and code patterns that decide a Vercel bill, in priority order. Dashboard paths are as of December 2026; Vercel moves things, so if a path is not where this says, search the dashboard or the docs for the setting's name and tell the owner the new path.

Each item: **what it is**, **why it costs**, **what to do**, **where**.

Real numbers in "Seen in practice" come from one solo founder's Next.js project on Pro in late 2026. They are examples of scale, not prices: check current prices before quoting.

---

## Day 0: before the first push

These stop the largest and most common leaks. Do all of them.

### 1. Build only what someone will look at (ignored build step)

- **What:** by default every push to every branch triggers a full build and a stored deployment.
- **Why it costs:** build minutes plus deployment storage for each one. Work-in-progress pushes, snapshot branches, docs-only and content-only commits all build.
- **Do:** add an ignored build step that builds production always, previews only for branches with an open pull request, and skips pushes that change nothing a visitor would see (docs, tests, scripts). Template: `assets/vercel-ignore-build.sh` with `assets/vercel.json` (`"ignoreCommand": "bash scripts/vercel-ignore-build.sh"`). Exit code 1 means build, 0 means skip. When unsure (for example the previous commit is unknown), build.
- **Where:** `vercel.json` `ignoreCommand`, or Project Settings → Git → Ignored Build Step.
- **Note:** a branch pushed before its pull request opens gets no preview until the next push after opening it. Say so, or the owner will think previews broke.
- **Seen in practice:** a US$118 month, mostly from building and storing a deployment for every push to every branch. After this change, about one paid preview per pull request.

### 2. Deployment retention (delete old deployments automatically)

- **What:** every deployment is stored until deleted. Hundreds of old previews stay forever by default on many projects.
- **Why it costs:** deployment storage is billed daily for everything stored.
- **Do:** set the shortest sensible retention for canceled, errored and preview deployments (for example one week); keep production longer so instant rollback still works (for example a few months). Check what is stored with `vercel list --policy preview=1w --policy errored=1w --policy canceled=1w` to see what would expire.
- **Where:** Project Settings → Security → Deployment Retention Policy.
- **Seen in practice:** stored deployments were the largest daily line (about US$4.60 a day) until retention was set.

### 3. A budget with alerts (Spend Management)

- **What:** a monthly amount with notifications at thresholds; optionally pause production at 100%.
- **Why it matters:** without it the first sign of a runaway meter is the invoice.
- **Do:** set a team budget a little above expected spend with email alerts. Add product budgets for the risky meters (for example Fast Data Transfer or Fast Origin Transfer): those only notify. Recommend **alerts without pause** unless the owner prefers the site offline to a bill, because pause takes production down for real users.
- **Where:** Team Settings → Billing → Spend Management, or `vercel billing budgets set --amount 50` (add `--pause` only on request; `--project <name>` for one project; `--product "Fast Data Transfer"` for one meter).

### 4. Build machine: stay on standard

- **What:** builds can run on basic (2 vCPUs), standard (4), enhanced (8), turbo (30) or elastic machines. Elastic auto-scales (4 to 30 vCPUs) from recent builds and may be preselected as "Recommended"; the page says what size the next build will get.
- **Why it costs:** build usage is billed as build CPU minutes, which grow with the vCPUs used, and builds rarely get proportionally faster. Elastic can settle on 8 vCPUs or more for an ordinary site; someone may also pick a faster machine once and leave it on.
- **Do:** choose standard (or basic for small sites if builds stay well under 10 minutes) instead of elastic unless builds are truly too slow; make the build faster first (cache, fewer pages at build time). For a one-off fast build use `vercel deploy --turbo` or the commit marker `#VERCEL_BUILD_MACHINE=TURBO` instead of changing the project.
- **Where:** Project Settings → Build and Deployment → Build Machine.

### 5. On-demand concurrent builds: off unless needed

- **What:** lets several builds run at once instead of queueing.
- **Why it costs:** each concurrent build bills; it encourages building everything immediately.
- **Do:** choose "Disable on-demand concurrent builds" for a solo builder or small team (builds queue, one at a time). The page may default to "Run all builds immediately", which Vercel labels "Usage costs apply per build minute". If concurrency is needed, prefer "Run up to one build per branch" (`WAIT_FOR_NAMESPACE_QUEUE`).
- **Where:** Project Settings → Build and Deployment → On-Demand Concurrent Builds.

### 6. Batch merges: one production deploy per batch

- **What:** each merge to the production branch builds production and **empties the CDN cache** for the site.
- **Why it costs:** build minutes per deploy, and after each deploy every page is fetched again from origin on its next visit (including by crawlers), which bills Fast Origin Transfer and ISR reads.
- **Do:** group related changes into one pull request and one merge. Avoid merging five small pull requests in a day.
- **Seen in practice:** four production deploys in one day plus heavy crawling made US$2.20 of Fast Origin Transfer that day, the largest line.

---

## Before launch

### 7. Robots rules: keep the useful crawlers, turn away the costly ones

- **What:** `robots.txt` tells polite crawlers what they may fetch.
- **Why it costs:** a public site pays for every request, human or bot. Some crawlers request thousands of pages a day and send no visitors.
- **Do:** keep search engines (Googlebot, Bingbot) and the AI answer crawlers the owner wants to be quoted by (for example OAI-SearchBot, ChatGPT-User, PerplexityBot, Claude-SearchBot, Google-Extended). Consider disallowing crawlers that send no visitors: `GoogleOther` (Google's research crawler, not used for Search) and SEO-tool crawlers such as `AhrefsBot`, `SemrushBot`, `MJ12bot`, `DotBot` unless the owner uses those tools. AI *training* crawlers (GPTBot, ClaudeBot, meta-externalagent, CCBot) are the owner's choice: blocking saves money, allowing may help AI visibility. Also disallow private paths (`/api/`, dashboards, sign-in). Templates: `assets/robots.ts`, `assets/robots.txt`.
- **Limits:** robots is a request; bots that ignore it need a firewall rule (item 8). Changes apply when bots re-read the file, usually within a day.
- **Seen in practice:** one crawler (GoogleOther) made 21,501 of 69,000 requests in a day.

### 8. Firewall: block or rate-limit what ignores robots

- **What:** Vercel Firewall custom rules and managed rule sets (Bot Protection, AI Bots, OWASP).
- **Why it saves:** a request denied at the edge never reaches the page cache or a function, so it causes no origin transfer or compute.
- **Do:** start in `log` mode to see what would be hit, then deny or rate-limit. Rate-limit `/api/` routes that call paid services. Do not deny the AI answer crawlers the owner wants. Publish changes and re-check traffic a day later.
- **Where:** Project → Firewall (Bot Management for managed rules; Custom Rules). CLI: `vercel firewall rules list`, `vercel firewall managed-rulesets update ai-bots --group ai-crawlers --action deny` (example; confirm the owner wants it).

### 9. Protect previews from the public

- **What:** Deployment Protection requires a Vercel login (or password) to open previews.
- **Why it matters:** public preview URLs get crawled and shared, which costs requests and can leak unfinished work.
- **Do:** keep Vercel Authentication on for previews (Standard Protection). Make sure previews also send `noindex` or a disallow-all robots file.
- **Where:** Project Settings → Deployment Protection.

### 10. Function region next to the data

- **What:** the region functions run in.
- **Why it costs:** a function far from its database waits longer on every query (billed duration) and every response travels further.
- **Do:** set one region close to the database and the main audience (for example `sin1` for South Asia with a Singapore database).
- **Where:** `vercel.json` `"regions": ["sin1"]`, or Project Settings → Functions → Function Region.

### 11. Render static where possible

- **What:** pages can be prerendered at build time (static or ISR) or rendered on each request.
- **Why it costs:** per-request rendering bills CPU, memory and invocations for every visit; `export const dynamic = "force-dynamic"`, reading cookies or headers in a layout, or `revalidate = 0` make whole sections dynamic.
- **Do:** keep marketing and content pages static or long-lived ISR; render per request only what is personal. Look for `force-dynamic`, `revalidate = 0`, `cache: "no-store"`, and `cookies()` or `headers()` in shared layouts.
- **ISR detail:** very short `revalidate` values (seconds) mean constant rewrites (ISR writes) on busy pages; choose minutes or hours, or on-demand revalidation.

### 12. Function limits: cap duration, watch runaways

- **What:** the default function timeout is 300 seconds on all plans.
- **Why it costs:** a hung request to a slow API can run (and bill) for minutes; loops that call themselves multiply it.
- **Do:** set `maxDuration` per route to what it really needs (for example 10 to 30 seconds for normal APIs); add timeouts to outbound `fetch` calls; never let a function call its own URL in a loop.
- **But first read the data:** `maxDuration` is a ceiling; Vercel bills the time a request really runs, and on Fluid compute time spent waiting on another service bills only memory, usually cents. Check the longest real run per route (`vercel.function_invocation.function_duration_ms`, aggregation `max`, by `route`) before lowering anything.
- **AI routes:** never lower the limit below the longest answer the model can write (output tokens divided by tokens per second, plus retries). A call cut off by Vercel still bills the tokens already generated and shows the user a failure. Instead make the SDK's timeout and retries fit inside the route's limit: compute a deadline at the start of the handler (`start + maxDuration`), give the model call the time left minus a few seconds to record and reply, pass an abort signal so a retry cannot run past it, and answer "took too long, try again" when it runs out.

### 13. Images: optimize only what you own

- **What:** image optimization transforms and caches images on request.
- **Why it costs:** each new source image and size is a transformation; an open `remotePatterns` lets anyone use the site's optimizer for any image on that host.
- **Do:** restrict `images.remotePatterns` to exact hostnames and path prefixes (an account path on shared hosts); keep `images.sizes`, `deviceSizes` and `qualities` short; raise `minimumCacheTTL`; use plain `<img>` or pre-sized files for icons and SVGs; serve big media (video) from storage, not through functions.

### 14. Middleware: only where needed

- **What:** middleware runs before matching requests.
- **Why it costs:** a matcher that includes every path (static files, images, `_next`) runs on every request; forwarding request bodies adds origin transfer.
- **Do:** narrow the `matcher` (exclude `_next/static`, `_next/image`, files with extensions). If middleware never reads the body, set `"skipMiddlewareRequestBody": true` in `vercel.json`.

### 15. Crons and schedules: as rarely as the job allows

- **What:** scheduled calls to a route or function.
- **Why it costs:** each run is an invocation, and jobs that rebuild or revalidate many pages multiply it. A cron every minute is 43,200 runs a month.
- **Do:** run daily or weekly unless the job really needs more; make jobs do nothing quickly when there is nothing to do.

### 16. Paid observability add-ons: on purpose only

- **What:** Observability Plus, custom metrics, Speed Insights and Web Analytics beyond the included amount, log drains.
- **Why it costs:** billed per event or per data point; a high-traffic site with every page view tracked adds up.
- **Do:** turn them on when there is a question to answer; sample or limit to key pages (Speed Insights `beforeSend`, sample rate); remove drains nobody reads.

---

## As traffic grows

### 17. Watch the meters weekly for the first month

Look at usage by day: build minutes, deployment storage, Fast Data Transfer, Fast Origin Transfer, ISR reads and writes, function CPU and memory, image transformations. A jump on one day usually has one cause (a deploy burst, a crawler, a loop). Use `references/investigate-a-bill.md` to trace it.

### 18. Make heavy pages lighter

Pages that are large in HTML and payload cost more every time they are fetched from origin (after deploys and by crawlers). Trim inline data, split rarely used sections into client-loaded chunks, and avoid shipping the same text twice (for example in both HTML and a serialized payload).

### 19. Blob and storage reads

Public Blob files served from the CDN are cheap per read; private reads with `useCache: false` go to origin every time and bill origin transfer. Cache what can be cached; delete files nobody uses (storage is billed by size).

### 20. Review stored deployments and storage quarterly

Even with retention set, check storage size, Blob size and old projects. Delete abandoned projects (each keeps its deployments).
