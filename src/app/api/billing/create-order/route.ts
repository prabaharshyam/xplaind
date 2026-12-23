// RZ-1: starts a Pro pass purchase with Razorpay Standard Checkout. Same rules as the Cashfree
// order (PAY-3): a signed-in learner with an 18+ profile, consent to the terms, and an amount that
// comes from the plan on the server, never from the browser. We store our order (plan and amount
// only), create the Razorpay order with our order id as its receipt, and return what the checkout needs.
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { json, problem, rateLimit, readJson, requireSession } from "@/lib/account/http";
import { proOpen, razorpayConfig } from "@/lib/billing/config";
import { PLANS, ON_SALE_PLAN_IDS, newOrderId, priceMinor } from "@/lib/billing/plans";
import { requestCurrency } from "@/lib/billing/currency";
import { cookies } from "next/headers";
import { checkPromo, discountedPaise } from "@/lib/billing/promo";
import { REF_COOKIE, REF_PERCENT, hasBought, referralFor } from "@/lib/billing/referral";
import { bump } from "@/lib/funnel";
import { createRazorpayOrder, MIN_PAISE } from "@/lib/billing/razorpay";
import { FIRST_PASS, OFFER, offerPercentFor, windowOpen } from "@/lib/billing/offer";
import { OFFER_COOKIE, readStart } from "@/lib/billing/offer-cookie";

const Body = z.strictObject({ planId: z.enum(ON_SALE_PLAN_IDS), agree: z.literal(true), promo: z.string().max(40).optional(), offer: z.union([z.number().int(), z.boolean()]).optional() });

export async function POST(request: Request) {
  const config = razorpayConfig();
  if (!config || !proOpen()) return problem(503, "Pro passes are not on sale yet.");
  const session = await requireSession();
  if (session instanceof Response) return session;

  const limited = await rateLimit(session.admin, `order:${session.user.id}`, 600, 10);
  if (limited) return limited;
  const parsed = Body.safeParse(await readJson(request, 1_000).catch(() => null));
  if (!parsed.success) return problem(400, "Choose a pass and tick the box to agree to the terms.");

  const { data: profile } = await session.admin.from("profiles").select("id").eq("id", session.user.id).maybeSingle();
  if (!profile) return problem(403, "Please finish setting up your account, and confirm you are 18 or older, before buying a pass.");

  const plan = PLANS[parsed.data.planId];
  const jar = await cookies();
  // GL-2: the currency comes from the visitor's country on the server, never from the browser.
  const currency = await requestCurrency();
  // PAY-20: the holiday offer, priced from the visitor's signed start time; PAY-27: after it, the first-pass offer. If
  // the price the learner saw no longer holds (their 30 minutes ran out, or they have bought before), say so before any
  // order exists.
  const start = readStart(jar.get(OFFER_COOKIE)?.value);
  const now = Date.now();
  const holiday = windowOpen(start, now);
  const offerOff = offerPercentFor(plan.id, currency, start, now, !holiday && !(await hasBought(session.client, session.user.id)));
  // `offer` is the percentage the page showed. A page opened before PAY-27 sends true for half price, false for none.
  const shown = parsed.data.offer === true ? OFFER.percentOff : parsed.data.offer;
  if (typeof shown === "number" && shown !== offerOff) {
    return problem(409, offerOff
      ? `Your price for this pass is now ${offerOff}% off. Please check the price before you buy.`
      : "That offer no longer applies to your account, so this pass is at its full price. Please check the price before you buy.");
  }
  // PAY-9: a promo code, checked on the server; the discounted amount is priced here, never by the browser.
  let promo: { code: string; percentOff: number } | null = null;
  if (!offerOff && parsed.data.promo?.trim()) {
    const check = await checkPromo(session.admin, parsed.data.promo, plan.id, session.user.id);
    if (!check.ok) return problem(400, check.reason);
    promo = check;
  }
  // RF-1: without a promo code, a friend's link takes 10% off the first pass (never both). PAY-20: an offer
  // replaces both on the passes it covers, so discounts never stack. PAY-27: with the first-pass offer the friend pays
  // the lower price and the learner who shared still gets their days.
  const ref = promo || (offerOff && holiday) ? null : await referralFor(session.admin, jar.get(REF_COOKIE)?.value, session.user.id);
  const percentOff = offerOff || (promo?.percentOff ?? (ref ? REF_PERCENT : 0));
  const amount = discountedPaise(priceMinor(plan, currency), percentOff);
  if (amount > 0 && amount < MIN_PAISE) return problem(400, "That amount is too small to pay online.");
  const orderId = newOrderId(Date.now(), randomBytes(12).toString("base64url"));
  const { error } = await session.admin.from("payments").insert({
    order_id: orderId,
    user_id: session.user.id,
    plan_id: plan.id,
    amount_paise: amount,
    currency,
    environment: config.mode,
    ...(promo ? { promo_code: promo.code, discount_percent: promo.percentOff } : {}),
    ...(ref ? { referrer: ref.referrer, discount_percent: percentOff } : {}),
    // PAY-20: confirmRazorpay checks the paid amount against the plan price after this percentage.
    ...(offerOff ? { discount_percent: offerOff } : {}),
  });
  if (error) return problem(500, "Could not start the payment. Please try again.");
  await bump(session.admin, "checkout_start");

  // PAY-9: 100% off needs no payment; the pass starts now and the code is used up in the same step.
  if (amount === 0) {
    const { data: granted, error: grantError } = await session.admin.rpc("grant_pass", { p_order: orderId, p_cf_payment: null, p_now: new Date().toISOString() });
    if (granted === "used") return problem(400, "You have already used this promo code.");
    if (grantError || (granted !== "granted" && granted !== "already")) return problem(500, "Could not start your pass. Please try again or contact us.");
    return json({ free: true, receipt: orderId });
  }

  const created = await createRazorpayOrder(config, { amountPaise: amount, currency, receipt: orderId, notes: { plan: plan.id, ...(promo ? { promo: promo.code } : {}), ...(offerOff ? { offer: holiday ? OFFER.id : FIRST_PASS.id } : {}) } });
  if (!created.ok) {
    await session.admin.from("payments").update({ status: "failed" }).eq("order_id", orderId);
    // A 401 from Razorpay means our keys are wrong: a problem on our side, so the learner is not sent to sign in.
    if (created.status === 401) return problem(500, "Payments are not set up correctly. Please try again later or contact us.");
    return problem(500, "The payment service did not answer. Please try again in a minute.");
  }
  return json({
    order_id: created.order.id,
    amount: created.order.amount,
    currency: created.order.currency,
    key_id: config.keyId,
    receipt: orderId,
    mode: config.mode,
    email: session.user.email ?? null,
    description: `Xplaind ${plan.name}`,
  });
}
