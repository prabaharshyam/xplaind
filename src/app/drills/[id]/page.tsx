import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { ContentGate } from "@/components/account/content-gate";
import { Prose } from "@/components/practice/prose";
import { textLink } from "@/components/ui";
import { getDrill, getDrills, getStop } from "@/lib/content";
import { aiEnabled } from "@/lib/ai/settings";
import { DrillPlayer } from "./drill-player";

export function generateStaticParams() {
  return getDrills().map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: PageProps<"/drills/[id]">): Promise<Metadata> {
  const d = getDrill((await params).id);
  return d ? pageMeta({ title: [`${d.title}: Debugging Drill`, d.title], description: d.summary, path: `/drills/${d.id}`, type: "article" }) : {};
}

/** EX-2: one debugging drill from a role's expert track. */
export default async function DrillPage({ params }: PageProps<"/drills/[id]">) {
  const d = getDrill((await params).id);
  if (!d) notFound();
  const lessons = d.lessons.map((id) => getStop(id)).filter((s) => s !== undefined);
  return (
    <main>
      <PageHero theme="retrieval" icon="search" eyebrow={`Debugging drill · about ${d.minutes} minutes`} title={d.title} lead={d.summary} crumbs={[{ href: "/paths", label: "Roadmaps" }]} />
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-4 pt-6 pb-12 md:px-6">
        <section aria-labelledby="brief">
          <h2 id="brief" className="text-h2">
            What was reported
          </h2>
          <Prose text={d.brief} className="mt-3" />
        </section>
        {/* CG-1: the brief is open; the drill itself needs a free account. */}
        <ContentGate reason="practice" title="Sign up free to run the drill" text="Read the evidence, name the cause, choose the fixes and see the system run again.">
          <DrillPlayer drill={d} aiOn={aiEnabled()} />
        </ContentGate>
        {lessons.length > 0 && (
          <p className="text-sm leading-6">
            Lessons behind this drill:{" "}
            {lessons.map((l, i) => (
              <span key={l.id}>
                {i > 0 && ", "}
                <Link href={`/stop/${l.id}`} className={textLink}>
                  {l.title}
                </Link>
              </span>
            ))}
          </p>
        )}
      </div>
    </main>
  );
}
