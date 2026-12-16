-- SP-1 to SP-7 (2026-12-15, owner: "plan the Proof Sprint build"; 2026-12-16: it starts the day the learner
-- joins). A learner starts a 30-day sprint, builds
-- one guided project, checks in each week and ships it with links, a short write-up and 2 or 3 measured
-- numbers. Learners read and write only their own rows. The public proof page is read by the server, and
-- only for an entry the learner has made public.
create table public.sprint_entries (
  user_id uuid not null references auth.users on delete cascade,
  sprint_start date not null,
  project_id text not null check (char_length(project_id) between 1 and 80),
  field text not null check (char_length(field) between 1 and 40),
  joined_at timestamptz not null default now(),
  shipped_at timestamptz,
  demo_url text check (demo_url ~ '^https://' and char_length(demo_url) <= 500),
  repo_url text check (repo_url ~ '^https://' and char_length(repo_url) <= 500),
  writeup text check (char_length(writeup) <= 1200),
  numbers jsonb check (numbers is null or (jsonb_typeof(numbers) = 'array' and jsonb_array_length(numbers) between 2 and 3)),
  public boolean not null default false,
  proof_id text not null unique default substr(md5(gen_random_uuid()::text), 1, 12),
  -- SP-8: the sprint emails, only with the learner's own opt-in when joining; written by the server.
  email text check (email is null or (char_length(email) <= 320 and email like '%@%')),
  email_consent_text text check (char_length(email_consent_text) <= 300),
  email_consent_at timestamptz,
  unsubscribe_token uuid not null unique default gen_random_uuid(),
  unsubscribed_at timestamptz,
  last_emailed_on date,
  primary key (user_id, sprint_start)
);
alter table public.sprint_entries enable row level security;
revoke all on public.sprint_entries from public, anon, authenticated;
create policy "read own sprint entries" on public.sprint_entries for select to authenticated using (user_id = auth.uid());
create policy "add own sprint entries" on public.sprint_entries for insert to authenticated with check (user_id = auth.uid());
create policy "change own sprint entries" on public.sprint_entries for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own sprint entries" on public.sprint_entries for delete to authenticated using (user_id = auth.uid());
grant select, delete on public.sprint_entries to authenticated;
grant insert (user_id, sprint_start, project_id, field) on public.sprint_entries to authenticated;
grant update (project_id, field, shipped_at, demo_url, repo_url, writeup, numbers, public) on public.sprint_entries to authenticated;

create table public.sprint_checkins (
  user_id uuid not null references auth.users on delete cascade,
  sprint_start date not null,
  week smallint not null check (week between 1 and 4),
  shipped text not null check (char_length(shipped) between 1 and 280),
  created_at timestamptz not null default now(),
  primary key (user_id, sprint_start, week),
  foreign key (user_id, sprint_start) references public.sprint_entries (user_id, sprint_start) on delete cascade
);
alter table public.sprint_checkins enable row level security;
revoke all on public.sprint_checkins from public, anon, authenticated;
create policy "read own sprint check-ins" on public.sprint_checkins for select to authenticated using (user_id = auth.uid());
create policy "add own sprint check-ins" on public.sprint_checkins for insert to authenticated with check (user_id = auth.uid());
create policy "change own sprint check-ins" on public.sprint_checkins for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert on public.sprint_checkins to authenticated;
grant update (shipped) on public.sprint_checkins to authenticated;

-- SP-6: a project-defence interview report names its project; written by the server like the rest of the report.
alter table public.interview_reports add column project_id text check (project_id is null or char_length(project_id) between 1 and 80);

-- SP-9: the sprint funnel, counted per day without identifying anyone (AN-1).
alter table public.funnel_daily drop constraint if exists funnel_daily_event_check;
alter table public.funnel_daily add constraint funnel_daily_event_check
  check (event in ('signup', 'first_lesson', 'ai_trial_used', 'pricing_view', 'checkout_start', 'purchase', 'referral_visit',
                   'interview_trial_done', 'resume_check', 'trial_upgrade_click',
                   'interview_started', 'interview_mic_blocked', 'interview_answered', 'interview_report',
                   'sprint_view', 'sprint_join', 'sprint_checkin', 'sprint_ship', 'sprint_defend', 'proof_share'));
