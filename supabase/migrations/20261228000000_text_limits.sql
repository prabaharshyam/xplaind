-- SC-8 (2026-12-28, owner: "tighten the security"): learners write these rows with their own session, straight to the
-- database if they choose, so the length limits the site's own routes apply are repeated here. Without them one account
-- could store very large values. Who can read or write what is unchanged. Longest values in production on 28 Dec:
-- stop_id 22, question_id 24, goal_id 25, no project_url.
alter table public.stop_progress
  add constraint stop_progress_stop_id_length check (char_length(stop_id) between 1 and 80),
  add constraint stop_progress_project_url_length check (char_length(project_url) <= 500);
alter table public.practice_ratings
  add constraint practice_ratings_question_id_length check (char_length(question_id) between 1 and 120);
alter table public.profiles
  add constraint profiles_goal_id_length check (char_length(goal_id) between 1 and 64);
