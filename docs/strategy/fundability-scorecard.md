# Fundability scorecard

Written 17 Dec 2026 at the owner's request, after the grasp.study teardown ([grasp-study-teardown.md](grasp-study-teardown.md)) raised the question "are we worth that much funding?". The answer was: on product we hold our own; on the numbers investors price, not yet. This page is the five numbers that answer it, read once a month.

The targets are our own working targets, built from the Proof Sprint targets in [one-big-bet.md](one-big-bet.md). They are not a rule any investor publishes. Recheck them after three months of real data.

## The five numbers

Read on the first working day of each month, for the month just ended. Everything is free to read: the /owner/metrics page and read-only SQL in the Supabase SQL editor. Dates are India time (Asia/Kolkata), as everywhere in Xplaind.

| # | Number | The question it answers | Where it comes from |
| --- | --- | --- | --- |
| 1 | **New learners a month**, and the growth on last month | Do people want it? | `profiles.created_at`; /owner/metrics "Signed up" |
| 2 | **Week-4 return rate**: of the people who signed up, the share active again 22 to 28 days later | Do they come back? | `activity_days`; the weekly cohorts on /owner/metrics |
| 3 | **Sprint finish rate**: of the sprints that have reached day 30, the share shipped | Does it work? Nobody else in our market can show this | `sprint_entries.shipped_at` |
| 4 | **Paying learners and revenue a month**, rupees and dollars apart | Will they pay? | `payments` (paid, production); /owner/metrics revenue rows |
| 5 | **Proof**: public proof pages, project-defence interviews and learner stories (interview calls or jobs) | Does it change lives, and does it spread? | `sprint_entries.public`, `interview_reports.project_id`, `funnel_daily` event `proof_share`; stories by hand |

One guardrail beside them: **AI cost as a share of revenue** (/owner/metrics "AI cost, 30 days" against revenue). Growth that loses money on every learner is not a good story.

## Targets

| Number | Today (17 Dec 2026, from the database) | Stage A: worth a grant, incubator or accelerator application | Stage B: worth a pre-seed conversation |
| --- | --- | --- | --- |
| 1. New learners a month | 16 in November, 1 so far in December; 17 accounts in total | 100 a month | 500 a month, growing for 3 months in a row |
| 2. Week-4 return rate | 3 of 12 November signups (25%, too few people to trust) | 15% | 25% |
| 3. Sprint finish rate | 1 learner joined; no sprint has reached day 30 (launched 16 Dec) | 1 in 5 (the floor set in one-big-bet.md) | 1 in 3 |
| 4. Paying learners a month | 1: one ₹249 pass on 16 Dec, the first real payment. The 2 November passes were 100% promo codes (₹0) | 20 a month, some paying in dollars | 100 a month |
| 5. Proof | 0 proof pages, 0 project-defence interviews, 5 testimonials | 10 public proof pages, 3 written learner stories | 50 public proof pages, 10 stories with an interview call or job |
| AI cost against revenue | Read from /owner/metrics | Under half of revenue | Under a quarter of revenue |

**Rule:** if sprint finish rate (3) stays below 1 in 5, fix the sprint before spending any time or money on reach. More visitors into a sprint that nobody finishes only makes number 1 look good.

**What "ready" means:** Stage A when four of the five numbers hit their target in the same month. Stage B when all five hit it for three months running. Until Stage B, the cheapest money is non-dilutive. For India, the Startup India Seed Fund Scheme gives proof-of-concept grants through approved incubators (check the current terms before applying).

## Queries

Run in the Supabase SQL editor (read-only). They count, and never show anyone's email or name.

**1. New learners a month**

```sql
select date_trunc('month', created_at at time zone 'Asia/Kolkata')::date as month,
       count(*) as new_learners
from public.profiles
group by 1 order by 1;
```

**2. Week-4 return rate, by signup month** (only people who signed up at least 28 days ago)

```sql
with s as (
  select id, (created_at at time zone 'Asia/Kolkata')::date as d from public.profiles
)
select date_trunc('month', s.d)::date as signup_month,
       count(*) as signed_up,
       count(*) filter (where exists (
         select 1 from public.activity_days a
         where a.user_id = s.id and a.day between s.d + 21 and s.d + 27)) as active_in_week_4
from s
where s.d <= (now() at time zone 'Asia/Kolkata')::date - 28
group by 1 order by 1;
```

**3. Sprint finish rate** (only sprints that have reached day 30)

```sql
select date_trunc('month', sprint_start)::date as month,
       count(*) as joined,
       count(shipped_at) as shipped,
       count(*) filter (where public) as public_proof_pages
from public.sprint_entries
where sprint_start <= (now() at time zone 'Asia/Kolkata')::date - 30
group by 1 order by 1;
```

**4. Paying learners and revenue a month** (a pass bought with a 100% promo code is stored as paid with amount 0, so it is counted apart)

```sql
select date_trunc('month', paid_at at time zone 'Asia/Kolkata')::date as month,
       currency,
       count(distinct user_id) filter (where amount_paise > 0) as paying_learners,
       count(*) filter (where amount_paise = 0) as free_promo_passes,
       count(*) filter (where amount_paise > 0) as paid_passes,
       sum(amount_paise) / 100.0 as revenue   -- rupees for INR, dollars for USD
from public.payments
where status = 'paid' and environment = 'production'
group by 1, 2 order by 1, 2;
```

**5. Proof**

```sql
select date_trunc('month', created_at at time zone 'Asia/Kolkata')::date as month,
       count(*) as project_defence_interviews
from public.interview_reports
where project_id is not null
group by 1 order by 1;

select date_trunc('month', day)::date as month, sum(count) as proof_shares
from public.funnel_daily
where event = 'proof_share'
group by 1 order by 1;
```

Learner stories are counted by hand: a story counts when the learner says in writing that they got an interview call or a job, and agrees to it being quoted.

## Monthly log

Add one row a month. The trend over months is what an investor reads, so start now even while the numbers are small.

| Month | 1. New learners (growth) | 2. Week-4 return | 3. Sprint finish | 4. Paying (₹ / $) | 5. Proof pages / defences / stories | AI cost / revenue | Note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Nov 2026 | 16 (first month) | 3 of 12 (25%) | no sprints yet | 0 paying; 2 free promo passes | 0 / 0 / 0 | n/a | Baseline |
| Dec 2026 (to 17 Dec) | 1 so far | due in January | 1 joined, none at day 30 | 1 (₹249 / $0) | 0 / 0 / 0 | | Proof Sprint launched 16 Dec; first real payment 16 Dec; fill in on 1 Jan |

## What an investor will also ask (not numbers)

- **Why you:** your own path into AI and why career switchers trust you. Write it once, in a paragraph.
- **Why now:** sourced, dated figures on AI hiring and the AI-skills wage premium (one-big-bet.md has them).
- **Why this wins:** the only product that joins learn, ship, defend and prove (one-big-bet.md, section 4), at $49 for six months.
- **What the money is for:** the one or two hires or channels that would move numbers 1 and 4 fastest. Leave this blank until Stage A.
