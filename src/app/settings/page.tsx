import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { accountsEnabled } from "@/lib/supabase/config";
import { currentUser, userClient } from "@/lib/supabase/server";
import { PLANS, daysLeft, isPlanId, passIsActive } from "@/lib/billing/plans";
import { Settings, type PlanSummary } from "./settings";
import { Skeleton } from "@/components/skeleton";
import { AppPageHeader, Callout } from "@/components/app";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

/** The time of this request; kept out of the component so rendering stays pure (as in the billing page). */
const nowMs = () => Date.now();

async function SignedIn() {
  await connection(); // QA-4: see the dashboard page; keeps Supabase's clock read out of the ahead-of-time render
  const client = await userClient();
  const user = client ? await currentUser(client) : null;
  if (!user) redirect("/signin?next=/settings");
  const [{ data }, { data: pass }] = await Promise.all([
    client!.from("profiles").select("weekly_hours").eq("id", user.id).maybeSingle(),
    client!.from("entitlements").select("plan_id, valid_until").maybeSingle(),
  ]);
  const now = nowMs();
  const plan: PlanSummary =
    pass && passIsActive(pass.valid_until, now)
      ? { active: true, name: isPlanId(pass.plan_id) ? PLANS[pass.plan_id].name : "Pro pass", validUntil: pass.valid_until, daysLeft: daysLeft(pass.valid_until, now) }
      : { active: false };
  return <Settings email={user.email} weeklyHours={data?.weekly_hours ?? null} plan={plan} />;
}

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pt-6 pb-16 md:px-8 md:pt-8 md:pb-24">
      <AppPageHeader label="account · settings" title="Settings" subtitle="Your account, plan, weekly hours, emails and data." />
      {accountsEnabled() ? (
        <Suspense fallback={<Skeleton label="Loading your settings…" className="mt-6" />}>
          <SignedIn />
        </Suspense>
      ) : (
        // UX-32 (audit row 15): the paused state says so once and shows what settings will hold.
        <div className="mt-6 flex flex-col gap-6">
          <Callout kind="paused">Sign-ups are paused for a short while. Everything on the site works without an account.</Callout>
          <div aria-hidden="true" inert className="pointer-events-none flex flex-col gap-4 select-none">
            {[
              ["Account", ["Email", "Password", "Sign out"]],
              ["Plan", ["Free plan", "Upgrade to Pro"]],
              ["Learning", ["Weekly hours", "Weekly email"]],
              ["Your data", ["Download my data", "Delete my account"]],
            ].map(([title, rows]) => (
              <div key={title as string} className="rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
                <p className="px-5 pt-4 pb-2 text-sm font-semibold text-zinc-600 dark:text-zinc-400">{title}</p>
                <ul className="divide-y divide-zinc-100 dark:divide-white/10">
                  {(rows as string[]).map((r) => (
                    <li key={r} className="flex min-h-12 items-center justify-between px-5 text-sm text-zinc-600 dark:text-zinc-400">
                      {r}
                      <span className="text-zinc-400">›</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
