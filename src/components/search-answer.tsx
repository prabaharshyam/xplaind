// SE-22: the answers for a page people reach from a search ("AI basic", "How to transition into AI"): what it means, the steps
// and the questions, in server-rendered text that people, search engines and AI answers read the same way.
import Link from "next/link";
import { pad } from "@/components/notebook";
import { textLink } from "@/components/ui";
import type { SearchAnswer as Answer } from "@/lib/content/site-schema";

const H2 = "text-2xl font-semibold tracking-[-0.03em] text-balance";
const H3 = "text-lg font-semibold text-balance";
const BODY = "leading-7 text-zinc-700 dark:text-zinc-300";

/** `short` is off where the page's own first lines already say it. */
export function SearchAnswer({ a, short = true, className = "" }: { a: Answer; short?: boolean; className?: string }) {
  return (
    <section aria-labelledby="answer-h" className={className}>
      <h2 id="answer-h" className={H2}>
        {a.title}
      </h2>
      {short && <p className="mt-3 max-w-2xl leading-7 text-zinc-800 dark:text-zinc-200">{a.short}</p>}

      {a.terms.length > 0 && (
        <dl className="mt-6 border-t border-zinc-200 dark:border-zinc-800">
          {a.terms.map((t) => (
            <div key={t.term} className="grid gap-x-8 gap-y-1 border-b border-zinc-200 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1.2fr)] dark:border-zinc-800">
              <dt className="font-medium">{t.term}</dt>
              <dd className={BODY}>{t.meaning}</dd>
              <dd className="leading-7 text-zinc-600 dark:text-zinc-400">{t.example}</dd>
            </div>
          ))}
        </dl>
      )}

      {a.steps_title && <h3 className={`mt-10 ${H3}`}>{a.steps_title}</h3>}
      <ol className="mt-5 grid gap-x-12 gap-y-6 md:grid-cols-2">
        {a.steps.map((s, i) => (
          <li key={s.title} className="flex gap-4">
            <span aria-hidden="true" className="w-7 shrink-0 pt-0.5 font-mono text-base font-medium text-brand-800 tabular-nums dark:text-brand-300">
              {pad(i + 1)}
            </span>
            <span>
              <span className="block font-semibold">{s.title}</span>
              <span className={`mt-0.5 block ${BODY}`}>{s.text}</span>
            </span>
          </li>
        ))}
      </ol>

      <h2 className={`mt-12 ${H2}`}>Questions people ask</h2>
      <div className="mt-5 grid gap-x-12 gap-y-8 md:grid-cols-2">
        {a.faq.map((f) => (
          <div key={f.q}>
            <h3 className={H3}>{f.q}</h3>
            <p className={`mt-1.5 ${BODY}`}>{f.a}</p>
          </div>
        ))}
      </div>

      {a.links.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-1">
          {a.links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} prefetch={false} className={`inline-flex min-h-11 items-center ${textLink}`}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
