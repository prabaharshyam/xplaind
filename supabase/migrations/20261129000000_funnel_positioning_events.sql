-- PS-6 (2026-11-29): three more anonymous daily counts for the positioning plan: free AI interviews
-- finished, resume checks run, and clicks from the free interview's report to pricing.
alter table public.funnel_daily drop constraint if exists funnel_daily_event_check;
alter table public.funnel_daily add constraint funnel_daily_event_check
  check (event in ('signup', 'first_lesson', 'ai_trial_used', 'pricing_view', 'checkout_start', 'purchase', 'referral_visit',
                   'interview_trial_done', 'resume_check', 'trial_upgrade_click'));
