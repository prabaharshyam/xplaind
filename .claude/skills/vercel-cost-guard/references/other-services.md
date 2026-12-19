# The services around Vercel

A product's bill rarely comes from hosting alone. Apply the same discipline to each paid service: a cap or alert, the cheapest tier that does the job, and nothing running that nobody uses. Setting names change; if one is not where this says, search the provider's dashboard or docs and tell the owner the current path.

Ask the owner for the list of services and accounts first. Never ask for or paste secret keys into the chat; settings are changed by the owner in each dashboard.

## AI and language-model APIs (Anthropic, OpenAI, Gemini, AI Gateway and others)

The fastest way to a large surprise bill: a loop, a public endpoint, or a model ten times pricier than needed.

- **Hard monthly limit in the provider console** (Anthropic Console: Settings → Limits; OpenAI: project budgets and limits; Vercel AI Gateway: budgets per team or project). Set it near expected spend.
- **Caps in the code as well:** a monthly spend cap read from the database, a kill switch environment variable that turns every AI call off at once, per-user daily limits, and input size limits. Record cost per call (tokens times price) so the cap is real.
- **Never call a model from the browser** with a key; call from the server, behind sign-in or a rate limit, and rate-limit the route in the firewall.
- **Pick the model per task:** small fast models for classification, short answers and routing; the largest model only where quality needs it. Cache repeated prompts (prompt caching) and repeated answers.
- **Timeouts and retries with a ceiling**, so a provider outage does not retry forever.

## Database and auth (Supabase, Neon, PlanetScale and similar)

- **Spend cap on** where offered (Supabase Pro has one; keep it on unless the owner knowingly needs overage).
- **Add-ons are monthly charges:** larger compute, point-in-time recovery, read replicas, extra branches or preview databases billed per hour. Turn on only with a reason; delete preview branches when the pull request closes.
- **Free tiers may pause** an inactive project; fine for side projects, not for a launched product.
- **Egress:** select only the columns needed, paginate, and avoid fetching large rows on every page view; put the database in the same region as the functions.
- **Email from auth** (sign-up, magic links) has rate limits and may need a paid email sender at volume.

## File storage and media (Vercel Blob, S3, R2, Cloudinary)

- Serve large media (video, downloads) from storage with a CDN, never through a function.
- Delete what nobody uses; storage is billed by size every month.
- Prefer providers or settings with no or low egress fees for heavy downloads.
- Transformations (resizing, video encoding) are usually billed per operation: pre-generate common sizes.

## Email (Resend, Postmark, SendGrid, SES)

- Stay within the free tier at first; set alerts before the next tier.
- Do not send an email per event when a daily digest would do.
- Verify the domain (SPF, DKIM, DMARC) so mail is not wasted in spam.

## Analytics, errors and session replay (PostHog, Sentry, LogRocket and similar)

- **Billing limits** per product where offered (PostHog lets you cap each product; Sentry has spike protection and quotas).
- Turn off session replay and autocapture of every click unless there is a question to answer; sample on busy pages.
- Do not log full request bodies or large objects to paid log tools.

## CI (GitHub Actions and others)

- Private repositories use paid minutes beyond the free amount; set a spending limit in billing.
- Skip heavy jobs (browser tests, builds) on docs-only changes with path filters; cancel superseded runs (`concurrency` with `cancel-in-progress: true`).
- Cache dependencies; run the slowest tests on pull requests, not on every push to every branch.
- Scheduled workflows run even when nobody looks; keep them rare.

## Domains and DNS

- Turn on auto-renew for the main domain (losing it costs far more than renewal), and turn it off for experiments.
- Compare the renewal price, not the first-year price.
- Redirect extra domains to the main one instead of hosting each.

## Payments (Stripe, Razorpay, Cashfree and similar)

- Usually no monthly fee; costs are per transaction. Check the fees for international cards and currency conversion before choosing prices.
- Keep test mode keys out of production and production keys out of previews.

## One list, one calendar

Keep a single list (for example in the repository's docs) of every paid service: plan, monthly cap, who owns the login, and when trials end. Put trial end dates and annual renewals in a calendar. Review it monthly in the first quarter, then quarterly.
