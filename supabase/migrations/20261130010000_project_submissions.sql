-- CT-2 (2026-11-30, owner decision): the AI project review is gone; a role certificate's project step is
-- met by submitting the link to one of the role's guided projects. The link is kept in the account so the
-- server can check it. Learners read, add, change and delete their own; nobody else sees them.
create table public.project_submissions (
  user_id uuid not null references auth.users on delete cascade,
  project_id text not null check (char_length(project_id) between 1 and 80),
  url text not null check (url ~ '^https://' and char_length(url) <= 500),
  submitted_at timestamptz not null default now(),
  primary key (user_id, project_id)
);
alter table public.project_submissions enable row level security;
revoke all on public.project_submissions from public, anon, authenticated;
create policy "read own project submissions" on public.project_submissions for select to authenticated using (user_id = auth.uid());
create policy "add own project submissions" on public.project_submissions for insert to authenticated with check (user_id = auth.uid());
create policy "change own project submissions" on public.project_submissions for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own project submissions" on public.project_submissions for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.project_submissions to authenticated;
