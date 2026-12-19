import Link from "next/link";
import { muted, textLink } from "@/components/ui";
import { getGlossary, lessonsWithTerm } from "@/lib/content";
import { GlossarySearch } from "./glossary-search";

const letterOf = (term: string) => (/^[a-z]/i.test(term) ? term[0].toUpperCase() : "#");

/** The glossary list with its search and letter index. LY-5: the Glossary page and the Library's Glossary tab share it. */
export function GlossaryBody() {
  const terms = getGlossary();
  const names = new Map(terms.map((t) => [t.id, t.term]));
  const letters = [...new Set(terms.map((t) => letterOf(t.term)))];
  return (
    <>
      <GlossarySearch total={terms.length} />
      <nav aria-label="Letters" data-glossary-letters className="mt-4">
        {/* UX-33 (batch 5): one quiet row of letters that scrolls sideways on a phone, and each letter as one panel. */}
        <ol className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:mx-0 md:flex-wrap md:px-0">
          {letters.map((l) => (
            <li key={l}>
              <a
                href={`#letter-${l}`}
                className="flex size-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-zinc-700 transition-colors hover:bg-white hover:ring-1 hover:ring-zinc-900/[0.08] focus-visible:outline-2 focus-visible:outline-brand-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
              >
                {l}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {letters.map((l) => (
        <section key={l} aria-labelledby={`letter-${l}`} data-glossary-letter className="mt-8">
          <h2 id={`letter-${l}`} className="scroll-mt-36 px-1 text-lg font-semibold">
            {l}
          </h2>
          <dl className="mt-3 divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
            {terms
              .filter((t) => letterOf(t.term) === l)
              .map((t) => {
                const lessons = lessonsWithTerm(t.id);
                return (
                  <div key={t.id} id={t.id} data-glossary-term={[t.term, ...t.also, t.definition].join(" ").toLowerCase()} className="scroll-mt-36 px-4 py-4 md:px-5">
                    <dt className="text-base font-semibold">
                      {t.term}
                      {t.also.length > 0 && <span className={`text-sm font-normal ${muted}`}> (also: {t.also.join(", ")})</span>}
                    </dt>
                    <dd className="mt-1 text-[0.9375rem] leading-7">{t.definition}</dd>
                    {t.explanation && <dd className="mt-2 leading-7 text-zinc-700 dark:text-zinc-300">{t.explanation}</dd>}
                    {lessons.length > 0 && (
                      <dd className="mt-2 text-sm">
                        Learn it in:{" "}
                        {lessons.map((s, i) => (
                          <span key={s.id}>
                            {i > 0 && ", "}
                            <Link href={`/stop/${s.id}`} className={textLink}>
                              {s.title}
                            </Link>
                          </span>
                        ))}
                      </dd>
                    )}
                    {t.related.length > 0 && (
                      <dd className={`mt-1 text-sm ${muted}`}>
                        Related:{" "}
                        {t.related.map((r, i) => (
                          <span key={r}>
                            {i > 0 && ", "}
                            <a href={`#${r}`} className={textLink}>
                              {names.get(r)}
                            </a>
                          </span>
                        ))}
                      </dd>
                    )}
                  </div>
                );
              })}
          </dl>
        </section>
      ))}
    </>
  );
}
