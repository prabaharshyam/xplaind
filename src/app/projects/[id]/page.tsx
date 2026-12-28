import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { ContentGate } from "@/components/account/content-gate";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { Panel } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { primaryButton, secondaryButtonSm, textLink } from "@/components/ui";
import { acceptanceFor, getProject, getProjects, getStop, stagesWithGuide } from "@/lib/content";
import { aiEnabled } from "@/lib/ai/settings";
import { isWritten, newRepoUrl } from "@/lib/projects/starter";
import { RepoCheck } from "./repo-check";
import { roadmapHref } from "@/lib/paths";
import { DIFFICULTY_LABEL, DIFFICULTY_TAG } from "../shared";
import { ProjectGuide } from "./project-guide";
import { ProjectProgress } from "./project-progress";
import { ProTag } from "@/components/pro-tag";

export function generateStaticParams() {
  return getProjects().map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[id]">): Promise<Metadata> {
  const p = getProject((await params).id);
  return p ? pageMeta({ title: [`${p.title}: Guided AI Portfolio Project`, `${p.title}: AI Project`, p.title], description: p.summary, path: `/projects/${p.id}`, type: "article" }) : {};
}

/** GP-2: one guided project, from brief to submission. */
export default async function ProjectPage({ params }: PageProps<"/projects/[id]">) {
  const p = getProject((await params).id);
  if (!p) notFound();
  const lessons = p.lessons.map((id) => getStop(id)!);
  const on = stagesWithGuide(p.id);
  const acceptance = acceptanceFor(p.id);
  const theme = lessons[lessons.length - 1]?.theme ?? "code";

  return (
    <main>
      <PageHero shape="rocket" theme={theme} seed={p.id} icon="trophy" eyebrow="Guided project" title={p.title} lead={p.summary} crumbs={[{ href: "/projects", label: "Projects" }]} />

      <div className="mx-auto max-w-page px-4 pt-6 pb-10 md:px-6">
        {/* UX-28 backlog row 10: the facts and the roadmap stages sit in the progress header, so both frames show them. */}
        <ProjectProgress id={p.id} steps={p.steps.length} criteria={p.rubric.length}>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${DIFFICULTY_TAG[p.difficulty]}`}>{DIFFICULTY_LABEL[p.difficulty]}</span>
            <span>
              about {p.hours} hours · {p.steps.length} steps
            </span>
          </p>
          {on.length > 0 && (
            <p className="mt-1">
              On{" "}
              {on.map((o, i) => (
                <span key={`${o.path.id}-${o.stageId}`}>
                  {i > 0 && ", "}
                  <Link href={`${roadmapHref(o.path.id)}#projects`} className={textLink}>
                    {o.path.name}: {o.stageTitle}
                  </Link>
                </span>
              ))}
            </p>
          )}
        </ProjectProgress>

        <div className="mt-8 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0 lg:order-2">
            <div className="flex flex-col gap-4 lg:sticky lg:top-20">
              <Panel title="You will need">
                <ul className="flex flex-col gap-2 text-sm leading-6">
                  {p.you_will_need.map((n) => (
                    <li key={n} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-zinc-400" />
                      <span className="min-w-0">{n}</span>
                    </li>
                  ))}
                </ul>
              </Panel>
              <Panel title="Lessons it uses" padded={false}>
                <ul className="flex flex-col pb-2">
                  {lessons.map((l) => (
                    <li key={l.id}>
                      <Link href={`/stop/${l.id}`} className="flex min-h-11 items-center justify-between gap-3 px-5 py-2 text-sm text-brand-800 transition-colors hover:bg-zinc-50 hover:text-brand-950 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 md:px-6 dark:text-brand-300 dark:hover:bg-white/5">
                        <span className="min-w-0 underline-offset-2 hover:underline">
                          {l.title} <ProTag id={l.id} level={l.level} />
                        </span>
                        <span aria-hidden="true" className="text-zinc-400">
                          ›
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Panel>
            </div>
          </div>

          <div className="flex min-w-0 flex-col gap-8 lg:order-1">
            <Panel title="What you will show">
              <ul className="flex flex-col gap-2 leading-7">
                {p.deliverables.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <Icon name="tick" size={16} strokeWidth={2.5} className="mt-1.5 shrink-0 text-brand-700 dark:text-brand-300" />
                    <span className="min-w-0">{d}</span>
                  </li>
                ))}
              </ul>
            </Panel>

            {/* CP-1, CP-2: a flagship capstone says what production-ready means, and starts from a repository that runs. */}
            {acceptance.length > 0 && (
              <Panel title="Production-ready means">
                <ul className="flex flex-col gap-2 leading-7">
                  {acceptance.map((a) => (
                    <li key={a} className="flex gap-2.5">
                      <Icon name="tick" size={16} strokeWidth={2.5} className="mt-1.5 shrink-0 text-brand-700 dark:text-brand-300" />
                      <span className="min-w-0">{a}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-zinc-200 pt-4 dark:border-zinc-800">
                  <h3 className="font-semibold">Start from our kit</h3>
                  <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                    {isWritten(p.id) ? "The document with its sections, this checklist and practice questions." : "Working code with a test, an eval, CI and Docker, plus this checklist. You write the project."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <a href={`/projects/${p.id}/starter`} download className={secondaryButtonSm}>
                      Download the starter kit
                    </a>
                    <a href={newRepoUrl(p)} target="_blank" rel="noopener noreferrer" className={secondaryButtonSm}>
                      Create my GitHub repository <span aria-hidden="true">↗</span>
                      <span className="sr-only">(opens in a new tab)</span>
                    </a>
                  </div>
                </div>
              </Panel>
            )}

            {/* CG-1: the brief, what you need and what you deliver are open; the steps need a free account. */}
            <ContentGate reason="project" title="Sign up free to see every step" text={`The ${p.steps.length} steps and the rubric to check yourself against.`}>
              <div className="flex flex-col gap-8">
                <ProjectGuide id={p.id} steps={p.steps} rubric={p.rubric} />
                {!isWritten(p.id) && <RepoCheck projectId={p.id} aiOn={aiEnabled()} />}
              </div>
            </ContentGate>
            {p.design_review && (
              <Panel title="Defend it in a design review">
                <p className="leading-7">Zarina reads a short summary of your design and questions you out loud, like a senior architecture panel. You get a scored report.</p>
                <Link href={`/interview/simulator?mode=project&project=${p.id}`} className={`${primaryButton} mt-4`}>
                  Start the design review
                </Link>
              </Panel>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
