import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Callout } from "@/components/app";
import { getContent, getPaths, getStops } from "@/lib/content";
import { lessonsByPath, pathRef, pathView } from "@/lib/content/paths";
import { accountsEnabled } from "@/lib/supabase/config";
import { currentUser, userClient } from "@/lib/supabase/server";
import { Dashboard } from "./dashboard";
import { AppHome, type HomeLesson } from "./app-home";
import { InterviewReadiness } from "./interview-readiness";
import { Skeleton } from "@/components/skeleton";

export const metadata: Metadata = { title: "Home", robots: { index: false } };

async function SignedIn() {
  // QA-4: wait for a real request before any login work. Supabase's session check reads the clock, which Next.js
  // refuses while it prepares a page ahead of time for a signed-in visitor (it logged this error on every visit).
  await connection();
  const client = await userClient();
  const user = client ? await currentUser(client) : null;
  if (!user) redirect("/signin?next=/dashboard");
  const levels = getContent().levels.map(({ data: l }) => ({ id: l.id, name: l.name, draft_hours: l.draft_hours }));
  return <Dashboard email={user.email} levels={levels} paths={getPaths().map(pathRef)} stopsByPath={lessonsByPath()} />;
}

export default function DashboardPage() {
  const titles = Object.fromEntries(getStops().map((s) => [s.id, s.title]));
  // Only what Home shows of each lesson goes to the browser.
  const lessons: Record<string, HomeLesson[]> = Object.fromEntries(
    Object.entries(lessonsByPath()).map(([id, list]) => [id, list.map(({ id, title, outcome, level, hours, gap_tags, theme }) => ({ id, title, outcome, level, hours, gap_tags, theme }))]),
  );
  // CQ-10: the role's whole lesson count, expert track included.
  const totals = Object.fromEntries(getPaths().map((p) => [p.id, pathView(p).counts.all]));
  return (
    <main className="mx-auto w-full max-w-[72rem] px-4 pt-6 pb-24 md:px-8 md:pt-8">
      {/* DB-1 and APP-3, redrawn for UX-28 backlog row 1 (2026-12-16): the date and role, one Continue card, the day's
          list, three numbers and the four main tools (docs/plans/design-audit-2026-12.md). */}
      <AppHome paths={getPaths().map(pathRef)} totals={totals} lessons={lessons} titles={titles} />
      <div className="mt-10">
        {accountsEnabled() ? (
          <Suspense fallback={<Skeleton label="Loading your progress…" />}>
            <SignedIn />
          </Suspense>
        ) : (
          <div className="flex flex-col gap-4">
            <InterviewReadiness />
            <Callout kind="paused">Sign-ups are paused for a short while. Your progress is saved on this device.</Callout>
          </div>
        )}
      </div>
    </main>
  );
}
