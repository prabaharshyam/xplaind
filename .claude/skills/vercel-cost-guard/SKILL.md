---
name: vercel-cost-guard
description: Sets up a Vercel project and the services around it so a first-time or solo builder does not pay for things they never meant to use. This skill should be used before the first deploy of a new product, when connecting a repository to Vercel, when someone asks to "set up Vercel", "keep hosting cheap", "avoid a surprise bill" or "set a budget", and when an invoice shows an unexpected charge (build minutes, deployment storage, Fast Origin Transfer, Fast Data Transfer, ISR reads, image optimization, function duration). It audits the repository, applies the safe code-side fixes, and walks the owner through the account settings only they can change.
---

# Vercel cost guard

Most surprise Vercel bills come from defaults nobody changed, not from real visitors: every push building and storing a full site, old deployments kept for months, crawlers re-reading every page after each deploy, a paid build machine or concurrency switched on once and forgotten, no budget alert. This skill finds those before they cost money, fixes what can be fixed in the repository, and gives the owner exact steps for the rest.

Principles that hold throughout:

- **Free first.** Prefer the setting or code change that costs nothing. Never trade away quality, uptime or search visibility to save money; find the cheaper way to the same result.
- **Never change account settings silently.** Billing, firewall, retention, build machines and budgets belong to the owner. Change them only after the owner says yes to that exact change, and say what it does first. Code changes go through the normal review flow.
- **Pausing is a last resort.** A budget that pauses production takes the site offline for real users. Default to alerts; offer pause only when the owner prefers an outage to a bill.
- **Check prices live.** Vercel's prices and included amounts change. Quote numbers from the owner's own usage or from current docs (Vercel docs search or MCP tool, `vercel billing usage`), and say when a figure is an example.
- **Show the money.** Every recommendation states what it saves or protects, and what it could break.

## Workflow

### 1. Learn the situation (ask briefly, then look)

Find out, asking only what cannot be read from the repository or the account:

- Plan (Hobby or Pro) and whether the project is commercial (Hobby is for personal, non-commercial use).
- Framework and how pages are rendered (static, ISR, server-rendered on each request).
- Expected traffic, team size, and how often they push.
- What tools are available: Vercel MCP server, `vercel` CLI (logged in?), dashboard only.
- Other paid services: database, auth, storage, AI APIs, email, analytics.

If a Vercel MCP server or CLI is connected, read the team, project, deployments and current usage before advising (`list_projects`, `list_deployments`, `list_billing_charges`, or `vercel billing usage`). Treat what is already spending money as the first priority.

### 2. Audit the repository

Run the audit script from the project root:

```bash
bash <skill-dir>/scripts/audit_repo.sh [project-dir]
```

It reports cost risks it can see in code and config (missing ignored build step, no robots rules, very frequent crons, long function durations, forced dynamic rendering, unbounded remote images, large files in `public/`, middleware on every path, missing spend caps around AI calls). It only reads files. Treat its output as leads to confirm, not verdicts.

### 3. Walk the checklist

Read `references/vercel-checklist.md` and go through it in priority order: **Day-0 must-dos** first (they stop the largest and most common leaks), then **before launch**, then **as traffic grows**. For each item, decide with evidence whether it applies, and record one of: done already, fix in code, owner to set, not needed (why).

For services outside Vercel (database, AI API, storage, email, analytics, CI, domains), use `references/other-services.md`.

### 4. Apply the code-side fixes

With the owner's agreement, make the repository changes, adapting the templates in `assets/` rather than pasting them blindly:

- `assets/vercel-ignore-build.sh` and `assets/vercel.json`: build production always, previews only for pull requests that changed code.
- `assets/robots.ts` (Next.js App Router) or `assets/robots.txt` (any framework): keep search and AI-answer crawlers, turn away crawlers that cost money and send no visitors.

Keep each change small, explain it in the commit message, and run the project's own checks before pushing. Batch the changes so they ship in one deploy, not one per item.

### 5. Hand the owner the account settings

For every "owner to set" item, give the exact dashboard path or CLI command from the checklist, the recommended value, and what it saves. If the owner asks Claude to apply one and the tools allow it, confirm the exact change first, apply it, then read it back to verify. Never invent a setting path: if the checklist and the live dashboard or docs disagree, trust the live source and say so.

### 6. Report

Finish with a short report the owner can keep (offer to save it as `docs/hosting-costs.md` or similar):

1. What was already fine.
2. What was fixed in code (commits).
3. What the owner still needs to set, each with its path and the reason, most expensive first.
4. A rough monthly picture: which meters to watch, and the budget alert set.
5. When to re-run this skill: before launch, after the first real traffic, and whenever a bill looks wrong.

## Investigating a bill that already happened

When the owner asks "why was I charged for X?", read `references/investigate-a-bill.md`. It explains each meter in plain words and gives the queries that find the cause (by day, route, bot and region). Answer in this order: what the meter is, what drove it on that day (with numbers), whether it was the owner's doing or outside traffic, and the cheapest way to stop it recurring. Be honest that public sites pay for traffic from anyone, including bots, and then show what can be controlled.

## Resources

- `scripts/audit_repo.sh`: read-only scan of a repository for cost risks.
- `references/vercel-checklist.md`: every setting and code pattern worth checking, with priority, where to set it, and why it costs money.
- `references/investigate-a-bill.md`: plain-words meaning of each Vercel meter and how to trace a charge to its cause.
- `references/other-services.md`: the same discipline for databases, AI APIs, storage, email, analytics, CI and domains.
- `assets/`: templates for the ignored build step, `vercel.json`, and robots rules.
