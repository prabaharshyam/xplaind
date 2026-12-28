import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { goButtonLg, muted, textLink } from "@/components/ui";
import { fillFacts } from "@/lib/compare";
import { getComparisons } from "@/lib/content";
import { pageMeta } from "@/lib/seo";

const find = (id: string) => getComparisons().find((c) => c.id === id);
const day = (iso: string) => new Date(`${iso}T00:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

export function generateStaticParams() {
  return getComparisons().map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/compare/[slug]">): Promise<Metadata> {
  const c = find((await params).slug);
  return c ? pageMeta({ title: [`Xplaind vs ${c.other}: Which Should You Use to Learn AI?`, `Xplaind vs ${c.other}`], description: c.verdict, path: `/compare/${c.id}` }) : {};
}

/** CM-1: one comparison: who each suits first, then the facts, then where we read them. */
export default async function ComparisonPage({ params }: PageProps<"/compare/[slug]">) {
  const c = find((await params).slug);
  if (!c) notFound();
  return (
    <main className="[overflow-wrap:anywhere]">
      <PageHero theme="career" shape="icon:scale" icon="scale" eyebrow={c.kind} title={`Xplaind vs ${c.other}`} lead={c.verdict} crumbs={[{ href: "/compare", label: "How we compare" }]} />
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-12">
        <div className="grid gap-8 md:grid-cols-2">
          {[
            { h: `Choose ${c.other} if`, items: c.choose_other },
            { h: "Choose Xplaind if", items: c.choose_us },
          ].map((s) => (
            <section key={s.h}>
              <h2 className="text-xl font-semibold">{s.h}</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-7">
                {s.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <h2 id="facts-h" className="mt-12 text-xl font-semibold">
          Side by side
        </h2>
        {/* On a phone each point is its own block, so nothing scrolls sideways. */}
        <dl className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {c.rows.map((r) => (
            <div key={r.point} className="grid gap-3 py-4 md:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)] md:gap-6">
              <dt className="font-semibold">{r.point}</dt>
              <dd className="leading-7">
                <span className={`block text-sm ${muted}`}>Xplaind</span>
                {fillFacts(r.us)}
              </dd>
              <dd className="leading-7">
                <span className={`block text-sm ${muted}`}>{c.other}</span>
                {r.other}
              </dd>
            </div>
          ))}
        </dl>

        <h2 className="mt-12 text-xl font-semibold">Use both</h2>
        <p className="mt-2 text-lg leading-8">{c.together}</p>
        <Link href="/switch" className={`${goButtonLg} mt-6`}>
          Find my path into AI
        </Link>

        <p className={`mt-12 text-sm leading-6 ${muted}`}>
          {c.sources.length > 0 ? (
            <>
              Checked on {day(c.checked_on)} on{" "}
              {c.sources.map((s, i) => (
                <span key={s}>
                  {i > 0 && ", "}
                  <a href={s} rel="nofollow noopener noreferrer" target="_blank" className={textLink}>
                    {s.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "")}
                  </a>
                </span>
              ))}
              . We are not connected to {c.other}. Something out of date?{" "}
            </>
          ) : (
            <>Written on {day(c.checked_on)}, about bootcamps in general and no single school. Something wrong? </>
          )}
          <Link href="/contact" className={textLink}>
            Tell us
          </Link>{" "}
          and we will fix it.
        </p>
      </div>
    </main>
  );
}
