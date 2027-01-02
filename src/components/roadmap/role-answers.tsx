// SE-22 (2026-12-31, owner: rank on search and AI answers): what someone who searched for the role wants to know, in plain
// text on its roadmap: the roadmap in short, each stage with its time, then the questions people ask. Server-rendered, so
// search engines and AI answer engines read it as people do.
import Link from "next/link";
import { textLink } from "@/components/ui";
import type { RoleAnswers as Answers } from "@/lib/content/schema";
import { ROLES_YEAR, type PathView, liveStages } from "@/lib/paths";
import { formatDay } from "@/lib/roadmap/cost";
import { SWITCH_HOURS, roughly } from "@/lib/switch";

export function RoleAnswers({ view, answers, faq }: { view: PathView; answers?: Answers; faq: { q: string; a: string }[] }) {
  return (
    <section aria-labelledby="in-short-h" className="mt-12">
      <h2 id="in-short-h" className="text-2xl font-semibold tracking-[-0.03em] text-balance">
        The {view.name} roadmap, in short
      </h2>
      {answers && <p className="mt-3 max-w-2xl leading-7 text-zinc-800 dark:text-zinc-200">{answers.short}</p>}
      <ol className="mt-5 border-t border-zinc-200 dark:border-zinc-800">
        {liveStages(view.stages).map((s, i) => (
          <li key={s.id} className="grid gap-x-8 gap-y-1 border-b border-zinc-200 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] dark:border-zinc-800">
            <h3 className="font-medium">
              <span className="mr-2 font-mono text-sm text-brand-800 tabular-nums dark:text-brand-300">{i + 1}.</span>
              {s.title}
            </h3>
            <p className="leading-7 text-zinc-700 dark:text-zinc-300">{s.summary}</p>
            <p className="font-mono text-xs leading-7 text-zinc-600 md:w-32 md:text-right dark:text-zinc-400">{roughly(Math.ceil(s.lessons.reduce((n, l) => n + l.hours, 0) / SWITCH_HOURS))}</p>
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Times are for {SWITCH_HOURS} hours a week. Skip what you already know.</p>

      {faq.length > 0 && (
        <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
          {faq.map((f) => (
            <div key={f.q}>
              <h3 className="text-lg font-semibold text-balance">{f.q}</h3>
              <p className="mt-1.5 leading-7 text-zinc-700 dark:text-zinc-300">{f.a}</p>
            </div>
          ))}
        </div>
      )}
      {answers && (
        <p className="mt-6 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          {answers.sources.length > 0 && (
            <>
              Sources:{" "}
              {answers.sources.map((s, i) => (
                <span key={s.url}>
                  {i > 0 && "; "}
                  <a href={s.url} rel="noopener" className={textLink}>
                    {s.name}
                  </a>
                </span>
              ))}
              .{" "}
            </>
          )}
          Checked {formatDay(answers.checked)}.
        </p>
      )}
    </section>
  );
}

/** SE-22: every other roadmap, named as people search for it, so no roadmap is a dead end for readers or crawlers. */
export function OtherRoadmaps({ paths }: { paths: { id: string; name: string }[] }) {
  return (
    <nav aria-labelledby="other-roadmaps-h" className="mt-12">
      <h2 id="other-roadmaps-h" className="text-lg font-semibold">
        Other AI roadmaps for {ROLES_YEAR}
      </h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {paths.map((p) => (
          <li key={p.id}>
            <Link
              href={`/roadmap/${p.id}`}
              prefetch={false}
              className="inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium ring-1 ring-zinc-300 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:ring-zinc-700 dark:hover:bg-zinc-800"
            >
              {p.name} roadmap
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
