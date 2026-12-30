import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { isOwner, pct, retentionCell, rupees, stickiness, type Metrics } from "@/lib/metrics";
import { getStop } from "@/lib/content";
import { money } from "@/lib/billing/plans";
import { currentUser, serviceClient, userClient } from "@/lib/supabase/server";

// MX-1 (2026-12-01, owner chose it): the numbers for the owner and for investors. Only the emails in
// OWNER_EMAILS can open it; everyone else gets "not found". Counts and sums only, never a learner.
export const metadata: Metadata = { title: "Metrics", robots: { index: false, follow: false } };

const FUNNEL_LABELS: [string, string][] = [
  ["signup", "Sign-ups"],
  ["first_lesson", "First lesson done"],
  ["interview_started", "AI interview started"],
  ["interview_mic_blocked", "Microphone blocked"],
  ["interview_answered", "First answer given"],
  ["interview_report", "Interview report shown"],
  ["interview_trial_done", "Free interview finished"],
  ["trial_upgrade_click", "Report to pricing clicks"],
  ["resume_check", "Resume checks"],
  ["ai_trial_used", "Free AI tries used"],
  ["pricing_view", "Pricing page views"],
  ["checkout_start", "Checkouts started"],
  ["purchase", "Passes bought"],
];

const PLAN_NAMES: Record<string, string> = { pass_beta: "Beta, 3 days", pass_week: "7 days", pass_month: "30 days", pass_6month: "6 months", pass_year: "12 months" };

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
      <p className="text-sm text-zinc-600 dark:text-zinc-400">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
      {note && <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{note}</p>}
    </div>
  );
}

const day = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="w-full min-w-[32rem] text-left text-sm tabular-nums">
        <thead>
          <tr className="border-b border-zinc-200 dark:border-zinc-800">
            {head.map((h) => (
              <th key={h} className="py-2 pr-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={String(r[0])} className="border-b border-zinc-100 dark:border-zinc-900">
              {r.map((c, i) => (
                <td key={i} className="py-2 pr-3">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function Board() {
  const client = await userClient();
  const user = client ? await currentUser(client) : null;
  if (!user || !isOwner(user.email)) notFound();
  const admin = serviceClient();
  if (!admin) notFound();
  const [{ data, error }, feedback] = await Promise.all([admin.rpc("metrics_summary"), admin.rpc("lesson_feedback_summary")]);
  if (error || !data) return <p role="alert">The metrics could not be loaded: {error?.message ?? "no data"}.</p>;
  const m = data as Metrics;
  const a = m.activation_30d;
  const f = m.funnel_30d;
  const felt = (feedback.data ?? []) as { stop_id: string; answers: number; loved: number; fine: number; lost: number; too_much: number }[];
  return (
    <div className="flex flex-col gap-10">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Metrics</h1>
        <p className="mt-1 text-zinc-600 dark:text-zinc-400">As of {day(m.today)}, India time. Counts only; no learner is named. Payments count production only.</p>
      </div>

      <section aria-labelledby="growth-h">
        <h2 id="growth-h" className="text-xl font-semibold">
          Growth and engagement
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Learners (accounts)" value={m.learners.toLocaleString("en-US")} note={`${m.signups_7d} new this week, ${m.signups_30d} in 30 days`} />
          <Stat label="Active today" value={String(m.dau)} note={`Stickiness (today vs 30 days): ${stickiness(m)}`} />
          <Stat label="Active this week" value={String(m.wau)} />
          <Stat label="Active in 30 days" value={String(m.mau)} />
          <Stat label="Drills today" value={String(m.drills_today)} />
          <Stat label="Paying now" value={String(m.paying_now)} note={`${m.payers_total} have ever paid`} />
          <Stat label="Revenue, 30 days" value={rupees(m.revenue_paise_30d)} note={`${rupees(m.revenue_paise_total)} in total`} />
          {/* GL-2: dollar sales shown apart, never added to rupees. */}
          {(m.revenue_cents_total ?? 0) > 0 && (
            <Stat label="Revenue in US dollars, 30 days" value={money(m.revenue_cents_30d ?? 0, "USD")} note={`${money(m.revenue_cents_total ?? 0, "USD")} in total`} />
          )}
          <Stat label="AI cost, 30 days" value={`$${Number(m.ai_cost_usd_30d).toFixed(2)}`} note={`${m.ai_users_30d} learners used AI`} />
        </div>
      </section>

      <section aria-labelledby="act-h">
        <h2 id="act-h" className="text-xl font-semibold">
          Activation (sign-ups in the last 30 days)
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="Signed up" value={String(a.signups)} />
          <Stat label="Finished a lesson" value={pct(a.first_lesson, a.signups)} note={`${a.first_lesson} learners`} />
          <Stat label="Did an AI interview" value={pct(a.first_interview, a.signups)} note={`${a.first_interview} learners`} />
          <Stat label="Did a daily drill" value={pct(a.first_drill, a.signups)} note={`${a.first_drill} learners`} />
        </div>
      </section>

      <section aria-labelledby="ret-h">
        <h2 id="ret-h" className="text-xl font-semibold">
          Retention by sign-up week
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">The share of each week&apos;s new learners who came back in their 2nd, 3rd and 5th week.</p>
        <Table
          head={["Week of", "New", "Week 1", "Week 2", "Week 4"]}
          rows={m.retention.map((r) => [day(r.week_start), r.size, retentionCell(r.w1, r.size, r.mature_w1), retentionCell(r.w2, r.size, r.mature_w2), retentionCell(r.w4, r.size, r.mature_w4)])}
        />
      </section>

      <section aria-labelledby="week-h">
        <h2 id="week-h" className="text-xl font-semibold">
          Week by week
        </h2>
        <Table head={["Week of", "Sign-ups", "Active", "Drills", "AI interviews"]} rows={m.weekly.map((w) => [day(w.week_start), w.signups, w.active, w.drills, w.interviews])} />
      </section>

      <section aria-labelledby="funnel-h">
        <h2 id="funnel-h" className="text-xl font-semibold">
          Funnel, last 30 days
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Free interviews to passes: {pct(f.purchase ?? 0, f.interview_trial_done ?? 0)}. Reports to pricing clicks: {pct(f.trial_upgrade_click ?? 0, f.interview_trial_done ?? 0)}.
        </p>
        <dl className="mt-4 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
          {FUNNEL_LABELS.map(([k, label]) => (
            <div key={k} className="flex justify-between border-b border-zinc-100 py-2 text-sm dark:border-zinc-900">
              <dt>{label}</dt>
              <dd className="tabular-nums">{f[k] ?? 0}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="felt-h">
        <h2 id="felt-h" className="text-xl font-semibold">
          How lessons felt
        </h2>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Lessons that lost people or were too much come first. Up to 30.</p>
        {feedback.error ? (
          <p role="alert" className="mt-4">
            The answers could not be loaded: {feedback.error.message}.
          </p>
        ) : felt.length === 0 ? (
          <p className="mt-4">No answers yet.</p>
        ) : (
          <Table head={["Lesson", "Answers", "Loved it", "Fine", "Lost me", "Too much"]} rows={felt.map((r) => [getStop(r.stop_id)?.title ?? r.stop_id, r.answers, r.loved, r.fine, r.lost, r.too_much])} />
        )}
      </section>

      {Object.keys(m.paid_by_plan).length > 0 && (
        <section aria-labelledby="plans-h">
          <h2 id="plans-h" className="text-xl font-semibold">
            Passes sold, by plan
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
            {Object.entries(m.paid_by_plan).map(([plan, n]) => (
              <Stat key={plan} label={PLAN_NAMES[plan] ?? plan} value={String(n)} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function MetricsPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
      <Suspense fallback={<Skeleton label="Loading the metrics…" />}>
        <Board />
      </Suspense>
    </main>
  );
}
