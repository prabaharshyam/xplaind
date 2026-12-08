-- EX-1 (2026-12-08, owner request): a role's final exam. 60 MCQs, 60 minutes, pass at 70%, one try a day.
-- The server picks the questions, keeps the clock and marks the answers; the answers themselves are not stored.
-- Learners read their own attempts; only the server writes.
create table public.final_exam_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  path_id text not null check (char_length(path_id) between 1 and 60),
  question_ids text[] not null check (cardinality(question_ids) between 1 and 60),
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  score smallint check (score between 0 and 60),
  passed boolean,
  check ((submitted_at is null) = (score is null) and (score is null) = (passed is null))
);
create index final_exam_attempts_user_path on public.final_exam_attempts (user_id, path_id, started_at desc);
alter table public.final_exam_attempts enable row level security;
revoke all on public.final_exam_attempts from public, anon, authenticated;
create policy "read own exam attempts" on public.final_exam_attempts for select to authenticated using (user_id = auth.uid());
grant select on public.final_exam_attempts to authenticated;

-- The exam score printed on a certificate claimed after EX-1. Older certificates have none.
alter table public.certificates add column exam_score smallint check (exam_score between 0 and 60),
  add column exam_total smallint check (exam_total between 1 and 60);
