import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { ContentGate } from "@/components/account/content-gate";
import { Prose } from "@/components/practice/prose";
import { card, primaryButton, textLink } from "@/components/ui";
import { getGuidedPaper, getGuidedPapers, getStop } from "@/lib/content";
import { aiEnabled } from "@/lib/ai/settings";
import { PaperReader } from "./paper-reader";

export function generateStaticParams() {
  return getGuidedPapers().map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/papers/[id]">): Promise<Metadata> {
  const p = getGuidedPaper((await params).id);
  return p ? pageMeta({ title: [`${p.paper.title}: Guided Reading`, p.title], description: p.summary, path: `/papers/${p.id}`, type: "article" }) : {};
}

/** EX-7: one guided reading of an original paper, from a role's expert track. */
export default async function GuidedPaperPage({ params }: PageProps<"/papers/[id]">) {
  const p = getGuidedPaper((await params).id);
  if (!p) notFound();
  const lessons = p.lessons.map((id) => getStop(id)).filter((s) => s !== undefined);
  return (
    <main>
      <PageHero theme="retrieval" icon="book" eyebrow={`Paper club · about ${p.minutes} minutes`} title={p.title} lead={p.summary} crumbs={[{ href: "/papers", label: "Papers" }]} />
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 pt-6 pb-12 md:px-6">
        <section aria-labelledby="the-paper" className={card}>
          <h2 id="the-paper" className="text-card font-semibold">
            {p.paper.title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            {p.paper.authors} · {p.paper.venue} · hosted by {p.paper.hosted_by}
          </p>
          <a href={p.paper.url} target="_blank" rel="noopener noreferrer" className={`${primaryButton} mt-4`}>
            Open the paper (PDF)
          </a>
          <Prose text={p.why} className="mt-4" />
        </section>
        {/* CG-1: the paper and why it matters are open; the guided reading needs a free account. */}
        <ContentGate reason="practice" title="Sign up free for the guided reading" text="Part-by-part questions, your own explanation checked against the key points, and stars.">
          <PaperReader paper={p} aiOn={aiEnabled()} />
        </ContentGate>
        {lessons.length > 0 && (
          <p className="text-sm leading-6">
            Lessons behind this paper:{" "}
            {lessons.map((s, i) => (
              <span key={s.id}>
                {i > 0 && ", "}
                <Link href={`/stop/${s.id}`} className={textLink}>
                  {s.title}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </main>
  );
}
