import Link from "next/link";
import type { ProCatalog } from "@/lib/content/pro-lessons";

const roleSummary = "flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-5 py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 [&::-webkit-details-marker]:hidden";

/**
 * PAY-24: every Pro lesson, by role, folded so the passes stay the page's first thing. Plain lists built from the
 * roadmaps; `prefetch` is off because one role holds up to a hundred links.
 */
export function ProLessons({ catalog }: { catalog: ProCatalog }) {
  const list = (lessons: { id: string; title: string }[]) => (
    <ul className="mt-1 text-card leading-6 text-zinc-800 dark:text-zinc-200 [&_a]:inline-block [&_a]:py-1.5 [&_a]:underline-offset-2 [&_a]:hover:underline">
      {lessons.map((l) => (
        <li key={l.id}>
          <Link href={`/stop/${l.id}`} prefetch={false}>
            {l.title}
          </Link>
        </li>
      ))}
    </ul>
  );
  const plus = (
    <span aria-hidden="true" className="shrink-0 text-2xl leading-none text-brand-700 transition-transform group-open:rotate-45 dark:text-brand-300">
      +
    </span>
  );
  return (
    <section aria-labelledby="pro-lessons-h" id="pro-lessons" className="mx-auto mt-20 max-w-page scroll-mt-24 px-4 md:mt-28 md:px-6">
      <p className="mb-3 font-mono text-sm text-brand-800 lowercase dark:text-brand-300">lessons in pro</p>
      <h2 id="pro-lessons-h" className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">
        {catalog.pro} lessons, from intermediate to expert
      </h2>
      <p className="mt-4 max-w-2xl text-lg leading-8 text-zinc-700 dark:text-zinc-300">
        Every role is included in every pass, with {catalog.expert} expert lessons. The {catalog.free} basics lessons are free. Open a role to see its lessons.
      </p>
      <div className="mt-8 grid items-start gap-3 md:grid-cols-2">
        {catalog.roles.map((r) => (
          <details key={r.id} className="group rounded-2xl bg-white dark:bg-zinc-900">
            <summary className={roleSummary}>
              <span>
                <span className="block font-semibold">{r.name}</span>
                <span className="block text-sm text-zinc-700 dark:text-zinc-300">
                  {r.pro} in Pro · {r.free} free
                </span>
              </span>
              {plus}
            </summary>
            <div className="flex flex-col gap-4 px-5 pb-5">
              {r.groups.map((g) => (
                <div key={g.title}>
                  <h3 className="text-sm font-semibold">{g.title}</h3>
                  {list(g.lessons)}
                </div>
              ))}
            </div>
          </details>
        ))}
        {catalog.more.length > 0 && (
          <details className="group rounded-2xl bg-white dark:bg-zinc-900">
            <summary className={roleSummary}>
              <span>
                <span className="block font-semibold">More in the Library</span>
                <span className="block text-sm text-zinc-700 dark:text-zinc-300">{catalog.more.length} in Pro, for any role</span>
              </span>
              {plus}
            </summary>
            <div className="px-5 pb-5">{list(catalog.more)}</div>
          </details>
        )}
      </div>
    </section>
  );
}
