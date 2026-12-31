import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { secondaryButton } from "@/components/ui";
import { paymentsConfig, providerName, razorpayConfig } from "@/lib/billing/config";
import { type Confirmed, confirmOrder } from "@/lib/billing/confirm";
import { serviceClient } from "@/lib/supabase/server";
import { OpenLessons } from "./open-lessons";
import { NbLabel } from "@/components/notebook";
import { arrowLink } from "@/components/ui";

export const metadata: Metadata = { title: "Your payment", robots: { index: false } };

const text = (): Record<Confirmed, [string, string]> => ({
  granted: ["Pro is on", "Thank you. Your pass is active now: every lesson is open, and your higher daily AI limits apply straight away. Your receipt is in Settings, under Billing."],
  already: ["Pro is on", "Your pass is confirmed and active, and every lesson is open. Your receipt is in Settings, under Billing."],
  pending: ["Confirming your payment", `${providerName()} has not confirmed this payment yet. It usually takes a few seconds; reload this page in a moment. If money left your account and the pass does not start within an hour, contact us with the order number below.`],
  failed: ["The payment did not go through", "This order was not paid, so your pass has not started. If your bank shows a debit, it is normally reversed within 5 to 7 working days. You can try again from the pricing page."],
  unknown: ["We could not find that payment", "Check the link, or see your payments in Settings, under Billing. If you paid and the pass has not started, contact us with the order number below."],
});

/**
 * PAY-3: where Cashfree sends the learner after paying. We confirm with Cashfree before showing success.
 * RZ-1: with Razorpay, the checkout's verify call has already confirmed with Razorpay, so this page
 * reads our own record of the order.
 */
export default function PaymentReturnPage({ searchParams }: PageProps<"/pricing/return">) {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <Suspense fallback={<p className="text-lg">Checking your payment…</p>}>
        <Result searchParams={searchParams} />
      </Suspense>
      <div className="mt-8 flex flex-wrap gap-3">
        <OpenLessons />
        <Link href="/settings/billing" className={secondaryButton}>
          See billing
        </Link>
      </div>
    </main>
  );
}

async function Result({ searchParams }: { searchParams: PageProps<"/pricing/return">["searchParams"] }) {
  const raw = (await searchParams).order_id;
  const orderId = typeof raw === "string" && /^xp_[A-Za-z0-9_-]{6,42}$/.test(raw) ? raw : null;
  const config = paymentsConfig();
  const admin = serviceClient();
  const result: Confirmed = !orderId || !admin ? "unknown" : config ? await confirmOrder(admin, config, orderId) : razorpayConfig() ? await recorded(admin, orderId) : "unknown";
  const [title, body] = text()[result];
  return (
    <>
      <NbLabel className="mb-3">Payment</NbLabel>
      <h1 className="text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 text-lg leading-8 text-zinc-700 dark:text-zinc-300">{body}</p>
      {(result === "granted" || result === "already") && <FirstSteps />}
      {result === "failed" && (
        <Link href="/pricing" className={`${arrowLink} mt-2`}>
          Choose a pass again
        </Link>
      )}
      {orderId && <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">Order number: {orderId}</p>}
    </>
  );
}

const STEPS = [
  { href: "/dashboard", title: "Open your roadmap", text: "Every lesson on it is open now, intermediate to expert." },
  { href: "/interview/simulator", title: "Take an AI mock interview", text: "The report shows which lessons to do first." },
  { href: "/ai/resume", title: "Check your resume against a job", text: "Paste a job post and see what to change." },
];

/** ADS-2: what to do with a new pass, so the first day is used and not only paid for. */
function FirstSteps() {
  return (
    <section aria-labelledby="first-h" className="mt-8">
      <h2 id="first-h" className="text-xl font-semibold tracking-tight">
        Three good first steps
      </h2>
      <ol className="mt-3 border-t border-zinc-200 dark:border-zinc-800">
        {STEPS.map((s, i) => (
          <li key={s.href} className="flex gap-4 border-b border-zinc-200 py-4 dark:border-zinc-800">
            <span aria-hidden="true" className="font-mono text-sm leading-7 text-brand-800 dark:text-brand-300">
              {i + 1}
            </span>
            <div>
              <Link href={s.href} prefetch={false} className={arrowLink}>
                {s.title}
              </Link>
              <p className="leading-7 text-zinc-700 dark:text-zinc-300">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** RZ-1: the state of an order as our records hold it. */
async function recorded(admin: NonNullable<ReturnType<typeof serviceClient>>, orderId: string): Promise<Confirmed> {
  const { data } = await admin.from("payments").select("status").eq("order_id", orderId).maybeSingle();
  return !data ? "unknown" : data.status === "paid" ? "already" : data.status === "failed" ? "failed" : "pending";
}
