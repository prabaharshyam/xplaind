-- PAY-34 (2026-12-29, owner: "create a coupon with validity for 3 days for pro use"): a free 3-day pass for beta testers.
-- Only a promo code whose plan_ids hold 'pass_beta' starts it; it is never sold. The repository is public, so the code
-- itself is added in the database, never here.
alter table public.payments drop constraint payments_plan_id_check;
alter table public.payments add constraint payments_plan_id_check check (plan_id in ('pass_beta', 'pass_week', 'pass_month', 'pass_6month', 'pass_year'));
alter table public.entitlements drop constraint entitlements_plan_id_check;
alter table public.entitlements add constraint entitlements_plan_id_check check (plan_id in ('pass_beta', 'pass_week', 'pass_month', 'pass_6month', 'pass_year'));
-- The beta pass is free, whatever the server sends.
alter table public.payments add constraint payments_beta_is_free check (plan_id <> 'pass_beta' or (amount_paise = 0 and promo_code is not null));

-- Unchanged from 20261114000000_week_pass_referrals_funnel.sql but for two things: the beta pass lasts 3 days, and it is
-- not counted as a purchase.
create or replace function public.grant_pass(p_order text, p_cf_payment text, p_now timestamptz)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_pay public.payments%rowtype;
  v_len interval;
  v_from timestamptz;
begin
  select * into v_pay from public.payments where order_id = p_order for update;
  if not found or v_pay.user_id is null then
    return 'missing';
  end if;
  if v_pay.status = 'paid' then
    return 'already';
  end if;
  if v_pay.promo_code is not null then
    insert into public.promo_redemptions (user_id, code, order_id, redeemed_at)
    values (v_pay.user_id, v_pay.promo_code, p_order, p_now)
    on conflict (user_id, code) do nothing;
    if not found and v_pay.amount_paise = 0 then
      update public.payments set status = 'failed' where order_id = p_order;
      return 'used';
    end if;
  end if;
  v_len := case v_pay.plan_id
    when 'pass_beta' then interval '3 days'
    when 'pass_week' then interval '7 days'
    when 'pass_month' then interval '1 month'
    when 'pass_6month' then interval '6 months'
    else interval '12 months' end;
  update public.payments set status = 'paid', paid_at = p_now, cf_payment_id = p_cf_payment where order_id = p_order;
  select greatest(p_now, coalesce((select valid_until from public.entitlements where user_id = v_pay.user_id), p_now)) into v_from;
  insert into public.entitlements as e (user_id, plan_id, valid_until, updated_at)
  values (v_pay.user_id, v_pay.plan_id, v_from + v_len, p_now)
  on conflict (user_id) do update set plan_id = excluded.plan_id, valid_until = excluded.valid_until, updated_at = excluded.updated_at;

  -- RF-1: the first paid pass of a referred friend gives the referrer 7 more days of Pro.
  if v_pay.referrer is not null and v_pay.referrer <> v_pay.user_id then
    insert into public.referrals (referred_user, referrer, order_id, rewarded_at)
    values (v_pay.user_id, v_pay.referrer, p_order, p_now)
    on conflict (referred_user) do nothing;
    if found then
      insert into public.entitlements as e (user_id, plan_id, valid_until, updated_at)
      values (v_pay.referrer, 'pass_week', p_now + interval '7 days', p_now)
      on conflict (user_id) do update set valid_until = greatest(e.valid_until, p_now) + interval '7 days', updated_at = p_now;
    end if;
  end if;

  if v_pay.plan_id <> 'pass_beta' then
    perform public.funnel_bump('purchase', (p_now at time zone 'Asia/Kolkata')::date);
  end if;
  return 'granted';
end;
$$;
revoke all on function public.grant_pass(text, text, timestamptz) from public, anon, authenticated;
