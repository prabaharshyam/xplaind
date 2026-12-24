import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { muted, textLink } from "@/components/ui";
import { CertsView } from "./certs-view";
import { getCertifications, getContent, getPath, getResource } from "@/lib/content";
import { levelText } from "@/lib/levels";
import { formatDay } from "@/lib/roadmap/cost";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Certifications 2027: Exam Fees & Prep Courses", "AI Certifications: Fees & Prep"],
  description:
    "AI certifications from Anthropic (Claude), AWS, Microsoft, Google Cloud, NVIDIA and Databricks: who each suits, the exam fee with its check date, and free courses to prepare.",
  path: "/certifications",
});

/** US dollars, labelled so nobody reads them as rupees. */
const usd = (n: number) => `US$${n.toLocaleString("en-US")}`;

/** Paid exams with free prep (RM-6: a fee always shows its check date), then free certificates of completion. */
export default function CertificationsPage() {
  const certs = getCertifications();
  const freeCerts = getContent()
    .resources.map((r) => r.data)
    .filter((r) => r.certificate && r.cost === "free")
    .sort((a, b) => a.provider.localeCompare(b.provider) || a.title.localeCompare(b.title));

  return (
    <main>
      <PageHero shape="medal"
        theme="career"
        seed="certifications"
        icon="cert"
        eyebrow="Certifications"
        title="AI certifications"
        lead="Who it suits, the fee and free prep. Projects still matter more."
      >
</PageHero>
      <div className="mx-auto w-full max-w-page px-4 pt-6 pb-16 md:px-6 md:pb-24">
        <CertsView
          providers={[...new Set(certs.map((c) => c.provider))]}
          freeCount={freeCerts.length}
          exams={certs.map((c) => ({
            id: c.id,
            provider: c.provider,
            row: (
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between md:gap-6">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base leading-snug font-semibold">{c.name}</h2>
                  <p className={`mt-0.5 text-sm ${muted}`}>
                    {c.provider}
                    {c.exam_code ? ` · exam ${c.exam_code}` : ""} · {levelText(c.level)}
                  </p>
                  <ul className="mt-2 flex flex-wrap gap-1.5 text-xs font-medium">
                    {c.paths.map((id) => (
                      <li key={id}>
                        <Link href={`/roadmap/${id}`} className="inline-flex min-h-7 items-center rounded-full bg-brand-50 px-2.5 text-brand-900 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-200">
                          {getPath(id)?.name ?? id}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <details className="group mt-1">
                    <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 text-sm font-medium text-brand-800 dark:text-brand-300 [&::-webkit-details-marker]:hidden">
                      Format, who it suits, free prep
                      <span aria-hidden="true" className="transition-transform group-open:rotate-90">›</span>
                    </summary>
                    <dl className="mt-1 flex max-w-2xl flex-col gap-2 text-sm leading-6">
                      <div>
                        <dt className="font-medium">Format</dt>
                        <dd>{c.format}</dd>
                      </div>
                      <div>
                        <dt className="font-medium">Who it suits</dt>
                        <dd>{c.audience}</dd>
                      </div>
                      <div>
                        <dt className="font-medium">What it covers</dt>
                        <dd>{c.covers}</dd>
                      </div>
                      <div>
                        <dt className="font-medium">Free prep</dt>
                        <dd>
                          <ul className="list-disc pl-5">
                            {c.prep.map((id) => {
                              const r = getResource(id)!;
                              return (
                                <li key={id}>
                                  <a href={`/go/${id}`} target="_blank" rel="noopener" className={textLink}>
                                    {r.title}
                                    <span className="sr-only"> (opens in a new tab)</span>
                                  </a>{" "}
                                  <span className={muted}>{r.provider}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </dd>
                      </div>
                    </dl>
                  </details>
                </div>
                <div className="flex shrink-0 flex-col gap-1 text-sm md:w-64 md:items-end md:text-right">
                  <p className={c.fee_usd !== undefined ? "font-semibold tabular-nums" : muted}>
                    {c.fee_usd !== undefined && c.fee_checked_on ? `${usd(c.fee_usd)} plus tax (checked on ${formatDay(c.fee_checked_on)})` : c.fee_note}
                  </p>
                  <a href={c.official_url} target="_blank" rel="noopener" className={textLink}>
                    Official exam page<span className="sr-only"> for {c.name} (opens in a new tab)</span>
                  </a>
                </div>
              </div>
            ),
          }))}
          free={
            <>
              <p className={`mb-2 text-sm ${muted}`}>Free, with a LinkedIn badge. Shows completion, not a proctored exam.</p>
              <ul className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
                {freeCerts.map((r) => (
                  <li key={r.id}>
                    <a href={`/go/${r.id}`} target="_blank" rel="noopener" className="flex min-h-14 items-center gap-3 px-4 py-3 transition-colors hover:bg-zinc-50 md:px-5 dark:hover:bg-white/5">
                      <span className="min-w-0 flex-1">
                        <span className="block text-card font-medium">{r.title}</span>
                        <span className="block truncate text-sm text-zinc-600 dark:text-zinc-400">
                          {r.provider} · about {r.hours} h
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-zinc-400">↗</span>
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm">
                <Link href="/resources" className={textLink}>
                  Browse every free course
                </Link>
              </p>
            </>
          }
        />
      </div>
    </main>
  );
}
