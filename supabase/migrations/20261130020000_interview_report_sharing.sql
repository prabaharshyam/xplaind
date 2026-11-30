-- VI-32 (2026-11-30, owner chose item 10): a learner may share one AI interview report's score card by link.
-- Off by default. The flag is changed only by the server after it checks the report is the learner's; the
-- public card shows the role, date, score, verdict and skill scores, never quotes or feedback text.
alter table public.interview_reports add column shared boolean not null default false;
