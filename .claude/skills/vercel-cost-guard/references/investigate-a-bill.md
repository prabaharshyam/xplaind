# Investigating a Vercel charge

Use this when the owner asks why a line on the invoice or usage page is high. Goal: name the meter in plain words, find what drove it on that day with numbers, say whether it was the owner's doing or outside traffic, and give the cheapest fix.

## Meters in plain words

| Meter | What it counts | Usual causes of a spike |
| --- | --- | --- |
| Build CPU minutes | Time spent building deployments | Building every push or every branch; bigger build machine; many deploys in a day |
| Deployment storage | Size of every stored deployment, billed daily | No retention policy; hundreds of old previews |
| Function storage | Size of stored function bundles | Same as above; very large server bundles |
| Fast Data Transfer (FDT) | Bytes sent from Vercel's CDN to visitors (and received) | Real traffic; large pages, images or files served from `public/`; crawlers |
| Fast Origin Transfer (FOT) | Bytes moved between the CDN and the origin (functions, page cache, middleware) when the CDN has no copy | Crawlers after a deploy emptied the CDN; dynamic pages; large server responses; private Blob reads with no cache; middleware forwarding bodies |
| ISR reads / writes | Reads from and writes to the stored page cache | Same as FOT for reads; very short `revalidate` for writes |
| Fluid Active CPU, Provisioned Memory, Invocations | Function compute | Per-request rendering of pages that could be static; slow outbound calls; loops; frequent crons |
| Image Optimization transformations / cache | Image resizes and their cache | Many source images or sizes; open `remotePatterns`; low cache TTL |
| Observability events, Speed Insights, Web Analytics | Paid telemetry beyond included amounts | Tracking every page on a busy site; custom metrics in hot paths |
| Blob storage / operations / transfer | Files in Vercel Blob | Large files kept forever; uncached private reads |

Region matters: transfer from some regions (for example Mumbai or Singapore) costs several times more per GB than from the US. Read the price per region from the owner's own billing records rather than quoting from memory.

## Step 1: get the day and the meter

Billing days may not start at midnight local time (for example 08:00 UTC). Confirm the window before blaming events.

- MCP: `list_billing_charges` for the day (`from`/`to` in UTC). Read `byService` for billed and effective cost; records carry `ChargePeriodStart`, `RegionName`, `ConsumedQuantity` and unit. Large ranges return only a sample of records, so query one day at a time.
- CLI: `vercel billing usage` (and the Usage page in the dashboard for charts by day).

## Step 2: find the source with observability queries

Vercel's observability data answers "which route, which bot, which region". With the MCP tool `create_observability_query` (scope `{type: "project", ownerId, projectIds: [...]}`, aggregation `sum`, a UTC time window, `granularity: {minutes: 1440}` for days):

- Function origin transfer by route: metric `vercel.function_invocation.fot_total_bytes`, `groupBy: ["route"]`.
- Page cache reads by route (often the real FOT driver): `vercel.isr_operation.read_bytes`, `groupBy: ["route"]`.
- Middleware origin transfer: `vercel.middleware_invocation.fot_total_bytes`.
- Who is asking: `vercel.request.count`, `groupBy: ["bot_name"]` (an empty name is mostly people); then filter one bot (`filter: "bot_name eq 'googleother'"`) and group by `route`.
- Visitor transfer: `vercel.request.fdt_out_bytes` by route.
- Compute: `vercel.function_invocation.function_cpu_time_ms` or `function_duration_gbhr` by route.
- Images: `vercel.image_transformation.count` by source.

Use `get_observability_schema` to see the metric list if a name changed. Group by one dimension at a time and keep `limit` small; results are truncated when large, but the `summary` block still holds the totals.

## Step 3: line it up with events

Check what happened that day: number of production deploys (`list_deployments` with `target: production`), preview builds, merges, a launch or a post that brought traffic, a new crawler. Each production deploy empties the CDN, so heavy crawling right after deploys multiplies origin reads.

## Step 4: explain and fix

Explain honestly: a public site on usage-based hosting pays for traffic from anyone, including bots; most hosts work this way. Then separate:

- **The owner's doing** (deploy bursts, build settings, missing retention): fix the habit or setting.
- **Outside traffic** (crawlers, scrapers, abuse): robots rules for polite bots, firewall rules for the rest, keep the crawlers that bring visitors.
- **Code** (dynamic pages, heavy responses, short revalidate, open image patterns): fix in the repository.

Give the fix with the cost it removes and anything it could affect (for example: blocking GoogleOther does not affect Google Search, which uses Googlebot). Offer to set a product budget alert on that meter so a repeat is caught early.

## Worked example (anonymised)

A US$2.20 Fast Origin Transfer day on a Next.js content site: functions moved about 150 MB and middleware about 1 MB, so neither was the cause. Page-cache reads were about 5.4 GB, led by translated lesson pages (2.5 GB). Requests by bot showed one crawler, GoogleOther, at 21,501 of 69,000 requests, plus SEO and AI crawlers. Four production deploys that day had emptied the CDN each time. Fix: robots rules for GoogleOther and AhrefsBot (free; search and AI answers unaffected), one production deploy per batch, and a Fast Origin Transfer budget alert.
