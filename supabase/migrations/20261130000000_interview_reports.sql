-- VI-24 (2026-11-30, owner decision: "In the account"): every AI interview report is kept in the learner's
-- account, so they can reopen it, see their progress and practise a weak answer again. The report quotes the
-- learner's own answers; the transcript and audio are still not kept. Learners read and delete their own
-- reports; only the server writes them.
create table public.interview_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  path_id text not null check (char_length(path_id) between 1 and 60),
  trial boolean not null default false,
  score int not null check (score between 0 and 100),
  report jsonb not null check (octet_length(report::text) < 200000),
  created_at timestamptz not null default now()
);
create index interview_reports_user on public.interview_reports (user_id, created_at desc);
alter table public.interview_reports enable row level security;
revoke all on public.interview_reports from public, anon, authenticated;
create policy "read own interview reports" on public.interview_reports for select to authenticated using (user_id = auth.uid());
create policy "delete own interview reports" on public.interview_reports for delete to authenticated using (user_id = auth.uid());
grant select, delete on public.interview_reports to authenticated;

-- VI-25: where learners leave an AI interview, counted without identifying anyone (AN-1).
alter table public.funnel_daily drop constraint if exists funnel_daily_event_check;
alter table public.funnel_daily add constraint funnel_daily_event_check
  check (event in ('signup', 'first_lesson', 'ai_trial_used', 'pricing_view', 'checkout_start', 'purchase', 'referral_visit',
                   'interview_trial_done', 'resume_check', 'trial_upgrade_click',
                   'interview_started', 'interview_mic_blocked', 'interview_answered', 'interview_report'));
