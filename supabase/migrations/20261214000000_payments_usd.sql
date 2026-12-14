-- GL-2 (2026-12-14, owner): learners outside India pay in US dollars through Razorpay; India keeps rupees.
-- A payment's currency is fixed by the server when the order is made. amount_paise keeps its name but now holds
-- the smallest unit of that currency: paise for INR, cents for USD. Row-level security is unchanged (payments are
-- read and written only by the server; learners see their own through the billing pages' server queries).
alter table public.payments drop constraint if exists payments_currency_check;
alter table public.payments add constraint payments_currency_check check (currency in ('INR', 'USD'));
comment on column public.payments.amount_paise is 'Amount in the smallest unit of currency: paise for INR, cents for USD (GL-2).';

-- GL-2: owner metrics count rupee and dollar revenue apart (amount_paise holds cents for USD rows), so the two are
-- never added together. Same function as 20261201000000 with the revenue lines split by currency.
create or replace function public.metrics_summary(p_today date default (now() at time zone 'Asia/Kolkata')::date)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with signup as (
    select p.id as user_id, (p.created_at at time zone 'Asia/Kolkata')::date as day from public.profiles p
  ),
  weeks as (select generate_series(0, 7) as w),
  cohorts as (
    select w.w,
      p_today - (w.w * 7 + 6) as start_day,
      p_today - (w.w * 7) as end_day
    from weeks w
  )
  select jsonb_build_object(
    'today', p_today,
    'learners', (select count(*) from signup),
    'signups_7d', (select count(*) from signup where day > p_today - 7),
    'signups_30d', (select count(*) from signup where day > p_today - 30),
    'dau', (select count(distinct user_id) from public.activity_days where day = p_today),
    'wau', (select count(distinct user_id) from public.activity_days where day > p_today - 7),
    'mau', (select count(distinct user_id) from public.activity_days where day > p_today - 30),
    'weekly', (
      select jsonb_agg(jsonb_build_object(
        'week_start', c.start_day,
        'signups', (select count(*) from signup s where s.day between c.start_day and c.end_day),
        'active', (select count(distinct a.user_id) from public.activity_days a where a.day between c.start_day and c.end_day),
        'drills', (select count(*) from public.daily_drills d where d.day between c.start_day and c.end_day),
        'interviews', (select count(*) from public.interview_reports r where (r.created_at at time zone 'Asia/Kolkata')::date between c.start_day and c.end_day)
      ) order by c.w desc)
      from cohorts c
    ),
    'retention', (
      select jsonb_agg(jsonb_build_object(
        'week_start', c.start_day,
        'size', (select count(*) from signup s where s.day between c.start_day and c.end_day),
        'w1', (select count(distinct s.user_id) from signup s join public.activity_days a on a.user_id = s.user_id and a.day between s.day + 7 and s.day + 13 where s.day between c.start_day and c.end_day),
        'w2', (select count(distinct s.user_id) from signup s join public.activity_days a on a.user_id = s.user_id and a.day between s.day + 14 and s.day + 20 where s.day between c.start_day and c.end_day),
        'w4', (select count(distinct s.user_id) from signup s join public.activity_days a on a.user_id = s.user_id and a.day between s.day + 28 and s.day + 34 where s.day between c.start_day and c.end_day),
        'mature_w1', p_today >= c.end_day + 13,
        'mature_w2', p_today >= c.end_day + 20,
        'mature_w4', p_today >= c.end_day + 34
      ) order by c.w desc)
      from cohorts c
    ),
    'activation_30d', jsonb_build_object(
      'signups', (select count(*) from signup where day > p_today - 30),
      'first_lesson', (select count(distinct s.user_id) from signup s join public.stop_progress sp on sp.user_id = s.user_id and sp.status = 'done' where s.day > p_today - 30),
      'first_interview', (select count(distinct s.user_id) from signup s where s.day > p_today - 30 and (exists (select 1 from public.interview_readiness r where r.user_id = s.user_id) or exists (select 1 from public.interview_reports r where r.user_id = s.user_id))),
      'first_drill', (select count(distinct s.user_id) from signup s join public.daily_drills d on d.user_id = s.user_id where s.day > p_today - 30)
    ),
    'paying_now', (select count(*) from public.entitlements where valid_until > now()),
    'payers_total', (select count(distinct user_id) from public.payments where status = 'paid' and environment = 'production'),
    'revenue_paise_30d', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'paid' and environment = 'production' and currency = 'INR' and paid_at > now() - interval '30 days'),
    'revenue_paise_total', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'paid' and environment = 'production' and currency = 'INR'),
    'revenue_cents_30d', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'paid' and environment = 'production' and currency = 'USD' and paid_at > now() - interval '30 days'),
    'revenue_cents_total', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'paid' and environment = 'production' and currency = 'USD'),
    'paid_by_plan', (select coalesce(jsonb_object_agg(plan_id, n), '{}'::jsonb) from (select plan_id, count(*) as n from public.payments where status = 'paid' and environment = 'production' group by plan_id) x),
    'ai_cost_usd_30d', (select coalesce(sum(cost_usd), 0) from public.ai_usage where day > p_today - 30),
    'ai_users_30d', (select count(distinct user_id) from public.ai_usage where day > p_today - 30),
    'drills_today', (select count(*) from public.daily_drills where day = p_today),
    'funnel_30d', (select coalesce(jsonb_object_agg(event, n), '{}'::jsonb) from (select event, sum(count) as n from public.funnel_daily where day > p_today - 30 group by event) f)
  );
$$;
revoke all on function public.metrics_summary(date) from public, anon, authenticated;
