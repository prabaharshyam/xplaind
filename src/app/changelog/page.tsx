import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { muted } from "@/components/ui";
import { getChangelog } from "@/lib/content";
import { getLinkStatus } from "@/lib/content/link-status";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "What's New on Xplaind: Changelog",
  description: "What changed on Xplaind and when: new roadmaps, lessons and tools, and the date every course link was last checked.",
  path: "/changelog",
});

const day = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** CL-1: releases from content/site/changelog.yaml, under the date and size of the last weekly link check (ED-5). */
export default function ChangelogPage() {
  const checks = Object.values(getLinkStatus());
  const last = checks.reduce((m, c) => (c.checked_on > m ? c.checked_on : m), "");
  return (
    <main>
      <PageHero theme="career" shape="icon:check" icon="check" eyebrow="Changelog" title="What's new" lead="What changed, in plain words, newest first." />
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-6 md:py-12">
        {last && (
          <p className="border-l-2 border-brand-700 pl-4 leading-7 dark:border-brand-300">
            Course links are checked every Monday. Last check: <time dateTime={last}>{day(last)}</time>, {checks.length} courses and videos.
          </p>
        )}
        <ol className="mt-10 space-y-10">
          {getChangelog().map((e) => (
            <li key={`${e.on}-${e.title}`}>
              <time dateTime={e.on} className={`text-sm ${muted}`}>
                {day(e.on)}
              </time>
              <h2 className="mt-1 text-xl font-semibold">{e.title}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7">
                {e.changes.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
