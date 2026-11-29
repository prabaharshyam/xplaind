import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { muted, textLink } from "@/components/ui";
import { getGlossary, lessonsWithTerm } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { GlossarySearch } from "./glossary-search";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Glossary: AI Terms Explained in Simple English", "AI Glossary: Terms Explained Simply"],
  description:
    "AI terms explained in simple English, from tokens, embeddings and RAG to agents, fine-tuning and MLOps, each linked to the lesson that teaches it.",
  path: "/glossary",
  ownImage: true,
});

const letterOf = (term: string) => (/^[a-z]/i.test(term) ? term[0].toUpperCase() : "#");

export default function GlossaryPage() {
  const terms = getGlossary();
  const names = new Map(terms.map((t) => [t.id, t.term]));
  const letters = [...new Set(terms.map((t) => letterOf(t.term)))];

  return (
    <main>
      <PageHero shape="bulb" theme="ai-basics" seed="glossary" icon="book" eyebrow="Glossary" title="AI glossary" lead={`${terms.length} AI terms in plain words. Each links to the lessons that teach it.`} />
      <div className="mx-auto max-w-3xl px-4 py-8">
      {/* SE-10: the glossary as a defined-term set, so search engines can show a term's meaning. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "DefinedTermSet",
            name: "Xplaind AI glossary",
            url: `${siteUrl()}/glossary`,
            hasDefinedTerm: terms.map((t) => ({ "@type": "DefinedTerm", name: t.term, description: t.definition, url: `${siteUrl()}/glossary#${t.id}` })),
          }).replace(/</g, "\\u003c"),
        }}
      />
      <GlossarySearch total={terms.length} />
      <nav aria-label="Letters" data-glossary-letters className="mt-4">
        <ol className="flex flex-wrap gap-1.5">
          {letters.map((l) => (
            <li key={l}>
              <a
                href={`#letter-${l}`}
                className="flex size-11 items-center justify-center rounded-2xl border border-zinc-300 font-semibold hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-brand-700 dark:border-zinc-700 dark:hover:bg-zinc-900"
              >
                {l}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {letters.map((l) => (
        <section key={l} aria-labelledby={`letter-${l}`} data-glossary-letter className="mt-10">
          <h2 id={`letter-${l}`} className="scroll-mt-20 text-2xl font-semibold">
            {l}
          </h2>
          <dl className="mt-4 flex flex-col gap-6">
            {terms
              .filter((t) => letterOf(t.term) === l)
              .map((t) => {
                const lessons = lessonsWithTerm(t.id);
                return (
                  <div key={t.id} id={t.id} data-glossary-term={[t.term, ...t.also, t.definition].join(" ").toLowerCase()} className="scroll-mt-36">
                    <dt className="text-lg font-semibold">
                      {t.term}
                      {t.also.length > 0 && <span className={`text-sm font-normal ${muted}`}> (also: {t.also.join(", ")})</span>}
                    </dt>
                    <dd className="mt-1 leading-7">{t.definition}</dd>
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
      </div>
    </main>
  );
}
