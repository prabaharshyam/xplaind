import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { getGlossary } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import { GlossaryBody } from "./glossary-body";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Glossary: AI Terms Explained in Simple English", "AI Glossary: Terms Explained Simply"],
  description:
    "AI terms explained in simple English, from tokens, embeddings and RAG to agents, fine-tuning and MLOps, each linked to the lesson that teaches it.",
  path: "/glossary",
  ownImage: true,
});

export default function GlossaryPage() {
  const terms = getGlossary();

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
      <GlossaryBody />
      </div>
    </main>
  );
}
