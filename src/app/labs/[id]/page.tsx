import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/page-hero";
import { ContentGate } from "@/components/account/content-gate";
import { Prose } from "@/components/practice/prose";
import { textLink } from "@/components/ui";
import { getLab, getLabs, getStop } from "@/lib/content";
import { aiEnabled } from "@/lib/ai/settings";
import { LabPlayer } from "./lab-player";

export function generateStaticParams() {
  return getLabs().map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/labs/[id]">): Promise<Metadata> {
  const l = getLab((await params).id);
  return l ? pageMeta({ title: [`${l.title}: Hands-on AI Lab`, l.title], description: l.summary, path: `/labs/${l.id}`, type: "article" }) : {};
}

/** EX-3: one lab from a role's expert track, run in the browser. */
export default async function LabPage({ params }: PageProps<"/labs/[id]">) {
  const l = getLab((await params).id);
  if (!l) notFound();
  const lessons = l.lessons.map((id) => getStop(id)).filter((s) => s !== undefined);
  return (
    <main>
      <PageHero theme="retrieval" icon="code" eyebrow={`Hands-on lab · about ${l.minutes} minutes · runs in your browser`} title={l.title} lead={l.summary} crumbs={[{ href: "/paths", label: "Roadmaps" }]} />
      <div className="mx-auto flex max-w-4xl flex-col gap-8 px-4 pt-6 pb-12 md:px-6">
        <section aria-labelledby="task">
          <h2 id="task" className="text-h2">
            The task
          </h2>
          <Prose text={l.brief} className="mt-3" />
        </section>
        {/* CG-1: the task is open; running the lab needs a free account. */}
        <ContentGate reason="practice" title="Sign up free to run the lab" text="Your code runs in your own browser and is scored against the targets.">
          <LabPlayer lab={l} aiOn={aiEnabled()} />
        </ContentGate>
        {lessons.length > 0 && (
          <p className="text-sm leading-6">
            Lessons behind this lab:{" "}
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
