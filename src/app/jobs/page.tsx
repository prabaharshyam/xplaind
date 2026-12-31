import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { PageHero } from "@/components/page-hero";
import { getPaths } from "@/lib/content";
import { JOB_REGIONS, type JobRegion, getJobs, jobLinks } from "@/lib/content/jobs";
import { arrowLink, muted, secondaryButtonSm } from "@/components/ui";
import { RoleSwitch } from "./role-switch";
import { REGION_SCRIPT, RegionSwitch } from "./region-switch";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description. GL-1: the US, the UK and India.
  title: ["AI Engineer Salary in India, the US and UK: Pay by AI Role", "AI Job Salaries by Role: US, UK and India"],
  description:
    `What ${getPaths().length} AI roles pay by experience in the US, the UK and India, the skills AI job posts ask for, and live openings. Salary figures show the date we checked them.`,
  path: "/jobs",
});

const fmtDate = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

type Band = { years: string; min: number; max: number };

/** GL-1: how each region's bands are written, what the unit is and what to bear in mind. */
const REGION_TEXT: Record<JobRegion, { unit: string; label: (b: Band) => string; notes: (checked: string) => string[] }> = {
  us: {
    unit: "Typical base salary, in thousand US dollars a year",
    label: (b) => `$${b.min}k–${b.max}k`,
    notes: (c) => [`Base salary, checked on ${c}`, "A guide, not an offer", "Big tech, AI labs, San Francisco and New York pay more"],
  },
  uk: {
    unit: "Typical base salary, in thousand pounds a year",
    label: (b) => `£${b.min}k–${b.max}k`,
    notes: (c) => [`Base salary, checked on ${c}`, "A guide, not an offer", "London and AI labs pay more"],
  },
  in: {
    unit: "Typical salary, in lakh rupees a year",
    label: (b) => `₹${b.min}–${b.max} LPA`,
    notes: (c) => [`Typical CTC, checked on ${c}`, "A guide, not an offer", "Big tech pays more, IT services less; Bengaluru leads"],
  },
};

/** JB-1 to JB-3, GL-1: salary bands, skills and live openings for each role, in the US, the UK and India; JB-5: one role at a time. */
export default function JobsPage() {
  const jobs = getJobs();
  const paths = getPaths();
  const roles = paths.flatMap((p) => {
    const r = jobs.roles.find((x) => x.path === p.id);
    return r ? [{ path: p, role: r }] : [];
  });
  const bandsOf = (role: (typeof jobs.roles)[number], region: JobRegion): Band[] | undefined => (region === "in" ? role.bands : role[region]);
  // Each region's bars share one scale, so roles compare fairly within a country.
  const top = Object.fromEntries(
    JOB_REGIONS.map(({ id }) => [id, Math.max(...jobs.roles.flatMap((r) => (bandsOf(r, id) ?? []).map((b) => b.max)))]),
  ) as Record<JobRegion, number>;
  const checked: Record<JobRegion, string> = { in: fmtDate(jobs.checked), us: fmtDate(jobs.global.checked), uk: fmtDate(jobs.global.checked) };

  return (
    <main>
      {/* GL-1: pick the visitor's region before paint, so the right country's table shows first. */}
      <script dangerouslySetInnerHTML={{ __html: REGION_SCRIPT }} />
      <PageHero
        shape="briefcase"
        theme="career"
        seed="jobs"
        icon="target"
        eyebrow="Jobs and salaries"
        title="AI jobs and salaries"
        lead={
          <p>
            What AI roles pay, by level. New to these titles?{" "}
            <Link href="/blog/top-ai-roles" className="underline decoration-brand-300 underline-offset-4">
              Compare the top AI roles
            </Link>
            .
          </p>
        }
      />

      <div className="mx-auto w-full max-w-page px-4 pt-6 pb-16 md:px-6 md:pb-24">
        <div className="mb-6">
          <RegionSwitch regions={JOB_REGIONS.map(({ id, name }) => ({ id, name }))} />
        </div>
        <RoleSwitch
          roles={roles.map(({ path, role }) => ({
            id: path.id,
            name: path.name,
            panel: (
              <>
                <h2 className="text-xl font-semibold tracking-tight">{path.name}</h2>
                <p className={`mt-1 ${muted}`}>{path.tagline}</p>

                {JOB_REGIONS.map(({ id: region, name: country }) => {
                  const bands = bandsOf(role, region);
                  const t = REGION_TEXT[region];
                  const on = region === "in" && role.checked ? fmtDate(role.checked) : checked[region];
                  return (
                    <div key={region} className={`rg-${region}`}>
                      <h3 className="mt-6 text-sm font-semibold">
                        {t.unit}, {country}
                      </h3>
                      {bands ? (
                        <>
                          <table className="mt-2 w-full max-w-xl text-sm">
                            <caption className="sr-only">
                              {path.name} salary in {country} by experience, checked {on}
                            </caption>
                            <tbody>
                              {bands.map((b) => (
                                <tr key={b.years} className="align-middle">
                                  <th scope="row" className="w-24 py-1.5 pr-3 text-left font-medium whitespace-nowrap">
                                    {b.years}
                                  </th>
                                  <td className="py-1.5" aria-hidden="true">
                                    <span className="relative block h-3 rounded-full bg-zinc-100 dark:bg-zinc-800">
                                      <span
                                        className="absolute inset-y-0 rounded-full bg-brand-600 dark:bg-brand-400"
                                        style={{ left: `${(b.min / top[region]) * 100}%`, width: `${Math.max(3, ((b.max - b.min) / top[region]) * 100)}%` }}
                                      />
                                    </span>
                                  </td>
                                  <td className="w-32 py-1.5 pl-3 text-right font-semibold whitespace-nowrap tabular-nums">{t.label(b)}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {/* UX-22: the caveats as short chips; the date stays on screen (JB-4). */}
                          <ul className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm ${muted}`}>
                            {t.notes(on).map((n) => (
                              <li key={n}>{n}</li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <p className={`mt-2 text-sm ${muted}`}>
                          Not enough public salary data for this role in {country} yet. We show a band only when a source we can check supports it.
                        </p>
                      )}
                    </div>
                  );
                })}

                <h3 className="mt-6 text-sm font-semibold">Skills job posts ask for</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {role.skills.map((sk) => (
                    <li key={sk} className="rounded-full bg-zinc-100 px-3 py-1 text-sm dark:bg-zinc-800">
                      {sk}
                    </li>
                  ))}
                </ul>

                {/* UX-11: the job sites' own blues gave way to the site's buttons. GL-1: the sites each region uses. */}
                {JOB_REGIONS.map(({ id: region }) => (
                  <div key={region} className={`rg-${region} mt-6`}>
                    <div className="flex flex-wrap gap-2">
                      {jobLinks(role.search, region).map((l) => (
                        <a key={l.name} href={l.href} target="_blank" rel="noopener noreferrer" className={secondaryButtonSm}>
                          Live jobs on {l.name} <span aria-hidden="true">↗</span>
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      ))}
                      <Link href={`/roadmap/${path.id}`} className={`${arrowLink} px-2 text-sm`}>
                        <Icon name="map" size={16} /> Roadmap to get there
                      </Link>
                    </div>
                  </div>
                ))}
              </>
            ),
          }))}
        />

        {/* UX-32: the ~40 source links fold away; each figure keeps its check date beside it (RM-6, JB-4). */}
        <details className="group mt-10 max-w-3xl rounded-2xl bg-white text-sm text-zinc-700 ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-white/10">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold text-zinc-900 dark:text-zinc-100 [&::-webkit-details-marker]:hidden">
            Sources and check dates
            <span aria-hidden="true" className="text-zinc-400 transition-transform group-open:rotate-90">›</span>
          </summary>
          <section aria-labelledby="sources" className="px-5 pb-5">
          <h2 id="sources" className="sr-only">
            Sources
          </h2>
          <p className="mt-1">
            Median bands, checked on the dates shown and re-checked quarterly. Job links open a live search; we earn nothing from jobs.
          </p>
          {(
            [
              ["United States", jobs.global.us.sources, checked.us],
              ["United Kingdom", jobs.global.uk.sources, checked.uk],
              ["India", jobs.sources, checked.in],
            ] as const
          ).map(([country, sources, date]) => (
            <div key={country} className="mt-3">
              <h3 className="font-medium">
                {country}, checked on {date}
              </h3>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          </section>
        </details>
      </div>
    </main>
  );
}
