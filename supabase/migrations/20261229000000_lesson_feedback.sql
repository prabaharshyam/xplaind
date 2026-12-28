-- LF-1 (2026-12-29, owner: "we should have a feedback option for each of our lessons"): how a lesson felt, one answer per
-- learner and lesson, changed or taken back at any time. Learners reach only their own. The owner's metrics page reads
-- counts per lesson, never who said what.
create table public.lesson_feedback (
  user_id uuid not null references auth.users on delete cascade,
  stop_id text not null check (stop_id ~ '^[a-z0-9-]{1,120}$'),
  lang text not null check (lang in ('en', 'ta', 'hi', 'tanglish', 'hinglish')),
  feeling text not null check (feeling in ('loved', 'fine', 'lost', 'too_much')),
  updated_at timestamptz not null default now(),
  primary key (user_id, stop_id)
);
create index lesson_feedback_stop on public.lesson_feedback (stop_id);
alter table public.lesson_feedback enable row level security;
revoke all on public.lesson_feedback from public, anon, authenticated;
create policy "read own lesson feedback" on public.lesson_feedback for select to authenticated using (user_id = (select auth.uid()));
create policy "add own lesson feedback" on public.lesson_feedback for insert to authenticated with check (user_id = (select auth.uid()));
create policy "change own lesson feedback" on public.lesson_feedback for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own lesson feedback" on public.lesson_feedback for delete to authenticated using (user_id = (select auth.uid()));
grant select, insert, update, delete on public.lesson_feedback to authenticated;

-- The 30 lessons with the most "Lost me" and "Too much" answers first. Server only.
create function public.lesson_feedback_summary()
returns table (stop_id text, answers bigint, loved bigint, fine bigint, lost bigint, too_much bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select f.stop_id, count(*),
    count(*) filter (where f.feeling = 'loved'), count(*) filter (where f.feeling = 'fine'),
    count(*) filter (where f.feeling = 'lost'), count(*) filter (where f.feeling = 'too_much')
  from public.lesson_feedback f
  group by f.stop_id
  order by count(*) filter (where f.feeling in ('lost', 'too_much')) desc, count(*) desc, f.stop_id
  limit 30;
$$;
revoke all on function public.lesson_feedback_summary() from public, anon, authenticated;
grant execute on function public.lesson_feedback_summary() to service_role;
