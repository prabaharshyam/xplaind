-- DB-TIDY (2026-12-17, owner: "Do the DB fix"): the Supabase advisor's performance findings, none urgent.
--
-- 1. Row-level security policies that call auth.uid() directly make Postgres re-run it for every row.
--    Wrapping it as (select auth.uid()) runs it once per query. The rule each policy enforces is unchanged:
--    only the call is rewritten, in every public policy that still has the bare form.
do $$
declare
  p record;
  new_using text;
  new_check text;
  stmt text;
begin
  for p in
    select schemaname, tablename, policyname, qual, with_check
    from pg_policies
    where schemaname = 'public'
      and (coalesce(qual, '') ~ 'auth\.uid\(\)' or coalesce(with_check, '') ~ 'auth\.uid\(\)')
  loop
    -- Protect calls already wrapped, rewrite the bare ones, then restore the wrapped ones.
    new_using := replace(replace(replace(p.qual, '( SELECT auth.uid() AS uid)', '%%WRAPPED%%'),
                                 'auth.uid()', '(select auth.uid())'), '%%WRAPPED%%', '( SELECT auth.uid() AS uid)');
    new_check := replace(replace(replace(p.with_check, '( SELECT auth.uid() AS uid)', '%%WRAPPED%%'),
                                 'auth.uid()', '(select auth.uid())'), '%%WRAPPED%%', '( SELECT auth.uid() AS uid)');
    stmt := format('alter policy %I on %I.%I', p.policyname, p.schemaname, p.tablename);
    if new_using is not null then
      stmt := stmt || format(' using (%s)', new_using);
    end if;
    if new_check is not null then
      stmt := stmt || format(' with check (%s)', new_check);
    end if;
    execute stmt;
  end loop;
end
$$;

-- 2. Foreign keys without an index: deleting or updating the parent row scans the whole child table.
create index if not exists email_subscriptions_user_id on public.email_subscriptions (user_id);
create index if not exists level_cards_user_id on public.level_cards (user_id);
create index if not exists payments_promo_code on public.payments (promo_code);
create index if not exists payments_referrer on public.payments (referrer);
create index if not exists promo_redemptions_code on public.promo_redemptions (code);
create index if not exists promo_redemptions_order_id on public.promo_redemptions (order_id);
create index if not exists referrals_order_id on public.referrals (order_id);
create index if not exists referrals_referrer on public.referrals (referrer);

-- 3. Two AI accounting functions left in production by an edit made outside the repository (see
--    20261120000000_ai_record_restore.sql). The code calls only ai_reserve(uuid, text, date, date, int, numeric)
--    and ai_record(uuid, text, date, int, int, numeric); these other signatures are never called.
drop function if exists public.ai_reserve(uuid, text, date, integer, numeric);
drop function if exists public.ai_record(uuid, text, date, numeric, integer, integer, numeric);
