import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { accountsEnabled } from "@/lib/supabase/config";
import { currentUser, userClient } from "@/lib/supabase/server";
import { PLANS, daysLeft, isPlanId, passIsActive } from "@/lib/billing/plans";
import { Settings, type PlanSummary } from "./settings";
import { Skeleton } from "@/components/skeleton";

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
    <main className="mx-auto max-w-xl px-4 py-8 md:py-12">
      <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
      {accountsEnabled() ? (
        <Suspense fallback={<Skeleton label="Loading your settings…" className="mt-6" />}>
          <SignedIn />
        </Suspense>
      ) : (
        <p className="mt-4 leading-7">Sign-ups are paused for a short while. Everything on the site works without an account.</p>
      )}
    </main>
  );
}
