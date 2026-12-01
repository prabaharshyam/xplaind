-- B1 (DR-1, 2026-12-01, owner chose it): the daily drill. One question a day, answered out loud and scored,
-- kept so the streak and the next day's pick follow the learner across devices. Learners read and add
-- their own; nobody else sees them.
create table public.daily_drills (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  question_id text not null check (char_length(question_id) between 1 and 120),
  score int not null check (score between 0 and 100),
  created_at timestamptz not null default now(),
  primary key (user_id, day)
);
alter table public.daily_drills enable row level security;
revoke all on public.daily_drills from public, anon, authenticated;
create policy "read own drills" on public.daily_drills for select to authenticated using (user_id = auth.uid());
create policy "add own drills" on public.daily_drills for insert to authenticated with check (user_id = auth.uid());
create policy "change own drills" on public.daily_drills for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update on public.daily_drills to authenticated;

-- A1 (MX-1, 2026-12-01, owner chose it): the numbers an investor asks for, as aggregates only (counts,
-- shares and sums, never a learner's identity). Only the server may call it; the page is owner-only.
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
    'revenue_paise_30d', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'paid' and environment = 'production' and paid_at > now() - interval '30 days'),
    'revenue_paise_total', (select coalesce(sum(amount_paise), 0) from public.payments where status = 'paid' and environment = 'production'),
    'paid_by_plan', (select coalesce(jsonb_object_agg(plan_id, n), '{}'::jsonb) from (select plan_id, count(*) as n from public.payments where status = 'paid' and environment = 'production' group by plan_id) x),
    'ai_cost_usd_30d', (select coalesce(sum(cost_usd), 0) from public.ai_usage where day > p_today - 30),
    'ai_users_30d', (select count(distinct user_id) from public.ai_usage where day > p_today - 30),
    'drills_today', (select count(*) from public.daily_drills where day = p_today),
    'funnel_30d', (select coalesce(jsonb_object_agg(event, n), '{}'::jsonb) from (select event, sum(count) as n from public.funnel_daily where day > p_today - 30 group by event) f)
  );
$$;
revoke all on function public.metrics_summary(date) from public, anon, authenticated;
