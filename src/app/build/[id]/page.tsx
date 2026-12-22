import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { ContentGate } from "@/components/account/content-gate";
import { Prose } from "@/components/practice/prose";
import { textLink } from "@/components/ui";
import { getMission, getMissions, getStop } from "@/lib/content";
import { aiEnabled } from "@/lib/ai/settings";
import { MissionBuilder } from "./mission-builder";

export function generateStaticParams() {
  return getMissions().map((m) => ({ id: m.id }));
}

export async function generateMetadata({ params }: PageProps<"/build/[id]">): Promise<Metadata> {
  const m = getMission((await params).id);
  return m ? pageMeta({ title: [`${m.title}: AI System Builder`, m.title], description: m.summary, path: `/build/${m.id}`, type: "article" }) : {};
}

/** EX-8: one builder mission from a role's expert track. */
export default async function MissionPage({ params }: PageProps<"/build/[id]">) {
  const m = getMission((await params).id);
  if (!m) notFound();
  const lessons = m.lessons.map((id) => getStop(id)).filter((s) => s !== undefined);
  return (
    <main>
      <PageHero theme="retrieval" icon="flow" eyebrow={`${m.case ? "Architecture case" : "System builder"} · about ${m.minutes} minutes`} title={m.title} lead={m.summary} crumbs={[{ href: "/paths", label: "Roadmaps" }]} />
      <div className="mx-auto flex max-w-page flex-col gap-8 px-4 pt-6 pb-12 md:px-6">
        <section aria-labelledby="mission-brief" className="max-w-3xl">
          <h2 id="mission-brief" className="text-h2">
            {m.case ? "1. The brief" : "The mission"}
          </h2>
          <Prose text={m.brief} className="mt-3" />
        </section>
        {/* CG-1: the brief is open; building needs a free account. */}
        <ContentGate reason="practice" title="Sign up free to build it" text={m.case ? "Question the client, design the system, fix what breaks after launch, and defend your choices." : "Pick a block for each stage and watch quality, speed and cost change against the targets."}>
          <MissionBuilder mission={m} aiOn={aiEnabled()} />
        </ContentGate>
        {lessons.length > 0 && (
          <p className="text-sm leading-6">
            Lessons behind this {m.case ? "case" : "mission"}:{" "}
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
