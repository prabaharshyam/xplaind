import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { normaliseHandle } from "@/lib/certificates";
import { getPath } from "@/lib/content";
import { readinessLabel } from "@/lib/interview/readiness";
import { learnerRecord } from "@/lib/learner/record";
import { serviceClient } from "@/lib/supabase/server";

// PF-1: a learner's public profile. Shown only while the learner has it turned on; not indexed by
// search engines, so it is seen by the people it is shared with.
export const metadata: Metadata = { title: "Learner profile", robots: { index: false, follow: false } };

const A = "text-brand-800 underline underline-offset-2 dark:text-brand-300";
const day = (at: string) => new Date(at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

async function Profile({ params }: { params: PageProps<"/u/[handle]">["params"] }) {
  const handle = normaliseHandle((await params).handle);
  const admin = serviceClient();
  if (!handle || !admin) notFound();
  const { data: profile } = await admin.from("public_profiles").select("user_id, display_name, headline, enabled").eq("handle", handle).maybeSingle();
  if (!profile?.enabled) notFound();
  const record = await learnerRecord(admin, profile.user_id);
  return (
    <>
      <p className="font-mono text-sm text-zinc-500 dark:text-zinc-400">xplaind.app/u/{handle}</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-[-0.03em]">{profile.display_name}</h1>
      {profile.headline && <p className="mt-2 text-lg leading-8 text-zinc-700 dark:text-zinc-300">{profile.headline}</p>}

      {record.projects.length > 0 && (
        <section aria-labelledby="projects-h" className="mt-10">
          <h2 id="projects-h" className="text-xl font-semibold">
            Projects built
          </h2>
          <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {record.projects.map((p) => (
              <li key={p.id} className="py-4">
                <p className="font-medium">{p.title}</p>
                {(p.on || p.score !== null) && (
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    {[p.on && `Submitted ${day(p.on)}`, p.score !== null && `AI repository check ${p.score} out of 100`].filter(Boolean).join(" · ")}
                  </p>
                )}
                <p className="mt-1 flex flex-wrap gap-x-5 text-sm">
                  {p.url && (
                    <a href={p.url} target="_blank" rel="nofollow ugc noopener noreferrer" className={`inline-flex min-h-11 items-center break-all ${A}`}>
                      {p.url.replace("https://", "")}
                    </a>
                  )}
                  <Link href={`/projects/${p.id}`} className={`inline-flex min-h-11 items-center ${A}`}>
                    What the project asks for
                  </Link>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {record.interviews.length > 0 && (
        <section aria-labelledby="interviews-h" className="mt-10">
          <h2 id="interviews-h" className="text-xl font-semibold">
            Spoken mock interviews
          </h2>
          <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">Practice with an AI interviewer, scored by AI. Not a hiring decision.</p>
          <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {record.interviews.map((i) => (
              <li key={i.id} className="py-4">
                <p className="flex flex-wrap justify-between gap-x-4 font-medium">
                  <Link href={`/interview/share/${i.id}`} className={A}>
                    {getPath(i.pathId)?.name ?? "AI role"}
                  </Link>
                  <span className="tabular-nums">{i.card.score} out of 100</span>
                </p>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{day(i.on)}</p>
                {i.card.skills.length > 0 && (
                  <dl className="mt-2 grid gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
                    {i.card.skills.map((k) => (
                      <div key={k.name} className="flex justify-between gap-3">
                        <dt>{k.name}</dt>
                        <dd className="tabular-nums">{k.score} / 5</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="roles-h" className="mt-10">
        <h2 id="roles-h" className="text-xl font-semibold">
          Roadmap progress
        </h2>
        {record.roles.length === 0 ? (
          <p className="mt-2 text-zinc-700 dark:text-zinc-300">Just getting started.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-4">
            {record.roles.map((r) => (
              <li key={r.pathId} className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                <p className="font-medium">{r.name}</p>
                <p className="mt-1 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">
                  {r.done} of {r.total} lessons done
                  {r.readiness !== null && ` · interview readiness ${r.readiness}% (${readinessLabel(r.readiness)})`}
                </p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div className="h-full rounded-full bg-brand-700 dark:bg-brand-400" style={{ width: `${r.total ? Math.round((r.done / r.total) * 100) : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {record.certificates.length > 0 && (
        <section aria-labelledby="certs-h" className="mt-10">
          <h2 id="certs-h" className="text-xl font-semibold">
            Certificates
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {record.certificates.map((c) => (
              <li key={c.id}>
                <Link href={`/certificate/${c.id}`} className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                  {record.roles.find((r) => r.pathId === c.pathId)?.name ?? c.pathId}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-12 text-sm text-zinc-600 dark:text-zinc-400">
        Learning AI step by step on{" "}
        <Link href="/" className="underline underline-offset-2">
          Xplaind
        </Link>
        . Progress comes from lessons passed, projects submitted and mock interviews taken on the site.
      </p>
    </>
  );
}

export default function ProfilePage({ params }: PageProps<"/u/[handle]">) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Suspense fallback={<Skeleton label="Loading the profile…" />}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}
