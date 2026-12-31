import Link from "next/link";
import { goButtonOnDark, secondaryButtonOnDark } from "@/components/ui";
import { IconTile, List, ListRow } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { JsonLd } from "@/components/json-ld";
import { roadmapGraph } from "@/lib/content/structured";
import { PathActions } from "@/components/roadmap/path-actions";
import { headerLink } from "@/components/roadmap/styles";
import { RoadmapView } from "@/components/roadmap/roadmap-view";
import { TryJob } from "@/components/roadmap/try-job";
import { RememberRoadmap } from "@/components/roadmap/remember-roadmap";
import { OtherRoadmaps, RoleAnswers } from "@/components/roadmap/role-answers";
import { ExpertTrack } from "@/components/roadmap/expert-track";
import { getPaths, getStops, roleCapstones } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { payAnswer } from "@/lib/content/jobs";
import { roadmapFaq } from "@/lib/content/roadmap-faq";
import { pathView } from "@/lib/content/paths";
import { proCatalog } from "@/lib/content/pro-lessons";
import { proOpen } from "@/lib/billing/config";
import { expertChecklist, roadmapModel } from "@/lib/content/roadmap";
import type { Goal } from "@/lib/content/schema";
import { CODING_LABEL, ROLES_YEAR, lessonCountLabel } from "@/lib/paths";

/** Coding roles whose interviews include DSA and system design rounds. */
const INTERVIEW_TRACKS = new Set(["ai-engineer", "genai-engineer", "forward-deployed-engineer", "agentic-ai-expert", "ml-engineer", "mlops-engineer"]);

/** Every path's roadmap page, so they all look and work the same (RM-1). */
export function RoadmapPage({ path }: { path: Goal }) {
  const view = pathView(path);
  const model = roadmapModel(path);
  const lessons = view.stages.flatMap((st) => st.lessons);
  const faq = roadmapFaq(view);
  // SE-22: the role's own questions, then what it pays, from the salary file.
  const pay = payAnswer(path.id);
  const roleFaq = [...(path.answers?.faq ?? []), ...(pay ? [{ q: `How much does ${/^(AI|Agentic|MLOps)/.test(path.name) ? "an" : "a"} ${path.name} earn?`, a: pay }] : [])];
  const sections = model.sections.length;
  const pythonFirst = view.coding === "yes" && !lessons.some((l) => l.id === "python-basics");
  // PS-2: each stage offers one of its own interview questions to answer out loud.
  const interview = getInterviewViews();
  const stageQuestions: Record<string, string> = {};
  for (const s of model.sections) {
    const ids = new Set(s.topics.map((t) => t.stopId).filter(Boolean));
    const q = interview.find((iq) => ids.has(iq.stop.id));
    if (q) stageQuestions[s.id] = q.id;
  }
  return (
    <main className="mx-auto max-w-page px-4 pt-6 pb-16 md:px-6 md:pt-10">
      <JsonLd data={roadmapGraph(path.id, lessons, [...roleFaq, ...faq])} />
      <RememberRoadmap pathId={path.id} />
      <RoadmapView
        model={model}
        expert={expertChecklist(path)}
        lessons={lessons}
        stageQuestions={stageQuestions}
        aside={path.try && <TryJob role={path.id} job={path.try} lesson={getStops().find((s) => s.id === path.try!.lesson)?.title} />}
        split={proOpen() ? proCatalog().roles.find((r) => r.id === path.id) : undefined}
        head={
          <>
            {/* The app frame's top bar already says where you are, so the crumb is for the website only. */}
            {/* HD-7: the notebook's page head: a lowercase mono crumb with the margin's teal rule, the title, mono facts. */}
            <nav aria-label="Breadcrumb" className="mb-3 flex items-center gap-3 font-mono text-xs text-brand-800 lowercase [html[data-frame=app]_&]:hidden dark:text-brand-300">
              <span aria-hidden="true" className="nb-rule" />
              <Link href="/paths" className="underline decoration-brand-300 underline-offset-4 hover:text-brand-950 dark:hover:text-white">
                Roadmaps
              </Link>
              <span aria-hidden="true">/ {view.name}</span>
            </nav>
            <h1 className="text-h2 leading-9 font-semibold tracking-[-0.035em] text-balance md:text-5xl md:leading-[1.05]">
              {/* SE-22: the words people search for, "<role> roadmap 2027", in the page's own title. */}
              {view.name} roadmap {ROLES_YEAR}
            </h1>
            <p className="mt-3 font-mono text-xs text-zinc-600 lowercase dark:text-zinc-400">
              {/* Item 5 (owner, 2026-12-20): a roadmap's steps are "stages" and its count is "lessons", everywhere. */}
              {[CODING_LABEL[view.coding], lessonCountLabel(view.counts), `${sections} ${sections === 1 ? "stage" : "stages"}`].join(" · ")}
            </p>
            {view.needs && <p className="mt-2 text-sm leading-6 font-medium text-zinc-900 dark:text-zinc-100">{view.needs}</p>}
          </>
        }
        body={
          <>
            <p className="max-w-2xl text-card leading-6 text-zinc-700 dark:text-zinc-300">{view.description}</p>
            {/* Quick fix (re-audit, 2026-12-20): a no-code roadmap is shorter on purpose; say why, so it never reads as thin. */}
            {view.coding === "none" && (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                Fewer lessons than the engineering roadmaps, on purpose: this role has no coding track, so every lesson goes to the
                decisions you make on the job.
              </p>
            )}
            {pythonFirst && <PythonFirst />}
            {/* PS-2: the roadmap's last step is the paid one, said from the top. */}
            <p className="mt-2 flex items-start gap-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
              <Icon name="mic" size={16} className="mt-1 shrink-0 text-brand-800 dark:text-brand-300" /> Ends with an AI mock interview for this role, scored like a hiring panel.
            </p>
            <details className="group mt-1 max-w-2xl">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:text-zinc-100 [&::-webkit-details-marker]:hidden">
                Who it is for
                <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 text-zinc-500 transition-transform duration-200 group-open:rotate-180">
                  <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </summary>
              <p className="pb-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{view.who_for}</p>
            </details>
            {/* JB-3: what the role pays and live openings, one tap away. */}
            <div className="flex flex-wrap items-center gap-x-5">
              <Link href={`/jobs#${path.id}`} className={headerLink}>
                Salaries and live jobs for this role →
              </Link>
              <Link href="/plan" className={headerLink}>
                Plan my week →
              </Link>
              <PathActions pathId={path.id} ladder={model.placement === "ladder"} known={getPaths().map((p) => p.id)} />
            </div>
          </>
        }
      />
      <RoleAnswers view={view} answers={path.answers} faq={roleFaq} />
      <Capstones path={path} />
      <ExpertTrack path={path} />
      <RelatedPaths path={path} />
      {INTERVIEW_TRACKS.has(path.id) && <InterviewTracks />}
      <section aria-labelledby="roadmap-faq-h" className="mt-12">
        <h2 id="roadmap-faq-h" className="text-lg font-semibold">
          Questions before you start
        </h2>
        <dl className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {faq.map((f) => (
            <div key={f.q} className="grid gap-1 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-8">
              <dt className="font-medium">{f.q}</dt>
              <dd className="leading-7 text-zinc-700 dark:text-zinc-300">{f.a}</dd>
            </div>
          ))}
        </dl>
      </section>
      <OtherRoadmaps paths={getPaths().filter((p) => p.id !== path.id)} />
      <ProveIt pathId={path.id} />
    </main>
  );
}

/** The free Python lessons, in order, for the coding roadmaps that start after them. */
const PYTHON_LESSONS = ["python-setup", "python-basics", "python-functions", "python-data-structures", "python-files-errors"];

/** VC-2: "learn Python from zero" is true on every coding roadmap: this one says which lessons to take before stage 1. */
function PythonFirst() {
  const lessons = PYTHON_LESSONS.flatMap((id) => getStops().find((s) => s.id === id) ?? []);
  return (
    <section aria-labelledby="python-first-h" className="mt-3 mb-1 max-w-2xl rounded-2xl p-4 ring-1 ring-zinc-900/15 dark:ring-white/15">
      <h2 id="python-first-h" className="text-card font-semibold">
        New to Python? Start here
      </h2>
      <p className="mt-0.5 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{lessons.length} free short lessons to take before stage 1.</p>
      <ol className="mt-1 flex flex-wrap gap-x-5 text-sm">
        {lessons.map((s, i) => (
          <li key={s.id} className="flex min-h-11 items-center gap-1.5">
            <span aria-hidden="true" className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
              {i + 1}
            </span>
            <Link href={`/stop/${s.id}`} className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
              {s.title}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** SA-1: the path to take first, or the one to take next. A suggestion: every path is open to start. */
function RelatedPaths({ path }: { path: Goal }) {
  const before = getPaths().find((p) => p.id === path.after);
  const next = getPaths().filter((p) => p.after === path.id);
  if (!before && !next.length) return null;
  return (
    <section aria-labelledby="related-paths-h" className="mt-12">
      <h2 id="related-paths-h" className="text-lg font-semibold">
        {before ? "New to AI? Start here first" : "Your next step after this roadmap"}
      </h2>
      <div className="mt-3">
        <List label="Related roadmaps">
          {(before ? [before] : next).map((p) => (
            <ListRow key={p.id} href={`/roadmap/${p.id}`} leading={<IconTile icon="map" />} title={p.name} meta={p.tagline} />
          ))}
        </List>
      </div>
    </section>
  );
}

/** CP-1: the three projects to build for this role, the ones worth showing in an interview. */
function Capstones({ path }: { path: Goal }) {
  const three = roleCapstones(path.id);
  if (!three.length) return null;
  return (
    <section id="capstones" aria-labelledby="capstones-h" className="mt-12 scroll-mt-24">
      <h2 id="capstones-h" className="text-lg font-semibold">
        Three projects to show an employer
      </h2>
      <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">Each has a starter kit and a list of what production-ready means.</p>
      <div className="mt-3">
        <List label="Capstone projects">
          {three.map((c) => (
            <ListRow key={c.id} href={`/projects/${c.id}`} leading={<IconTile icon="trophy" />} title={c.title} meta={c.summary} trailing={<span className="shrink-0 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">{c.hours} hours</span>} />
          ))}
        </List>
      </div>
    </section>
  );
}

/** PS-2: the last step of every roadmap: the mock interview for this role, then the resume. */
function ProveIt({ pathId }: { pathId: string }) {
  return (
    // HD-7: the last page of the roadmap is the notebook's dark grid page, as the interview is on the home page.
    <section aria-labelledby="prove-it-h" data-theme="dark" className="nb-grid-dark mt-12 flex flex-col gap-5 rounded-3xl bg-page-deep p-6 text-white sm:flex-row sm:items-center sm:justify-between md:p-10">
      <div>
        <p className="font-mono text-sm text-brand-300">last stage · the interview</p>
        <h2 id="prove-it-h" className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
          Walk into your interview ready
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-300 md:text-base md:leading-7">An AI mock interview for this role, scored like a hiring panel, with a detailed report.</p>
      </div>
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
        <Link href={`/interview/simulator?path=${pathId}`} className={goButtonOnDark}>
          Start the AI mock interview
        </Link>
        <Link href="/ai/resume" className={secondaryButtonOnDark}>
          Match my resume to a job
        </Link>
      </div>
    </section>
  );
}

/** The DSA and system design topic tracks, offered alongside coding roles for their interview rounds. */
function InterviewTracks() {
  const count = (theme: string) => getStops().filter((s) => s.theme === theme).length;
  const tracks = [
    { theme: "dsa", icon: "tree" as const, tone: "sky" as const, title: "Data structures and algorithms", lead: "Big-O, hash maps, trees and graphs, binary search, dynamic programming." },
    { theme: "system-design", icon: "server" as const, tone: "emerald" as const, title: "System design", lead: "Scaling, databases, caching, queues and a full URL shortener design." },
    { theme: "software-engineering", icon: "code" as const, tone: "teal" as const, title: "Software engineering and Git", lead: "Git branches and undo, tests, debugging, clean code, code review and design principles." },
  ];
  return (
    // UX-28: one list in one panel instead of three grey cards.
    <section aria-labelledby="interview-tracks-h" className="mt-12">
      <h2 id="interview-tracks-h" className="text-lg font-semibold">
        Interview foundations for this role
      </h2>
      <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">Coding interviews here add DSA and system design rounds.</p>
      <div className="mt-3">
        <List label="Interview foundations">
          {tracks.map((t) => (
            <ListRow
              key={t.theme}
              href={`/topics/${t.theme}`}
              leading={<IconTile icon={t.icon} tone={t.tone} />}
              title={t.title}
              meta={t.lead}
              trailing={<span className="shrink-0 text-sm text-zinc-600 tabular-nums dark:text-zinc-400">{count(t.theme)} lessons</span>}
            />
          ))}
        </List>
      </div>
    </section>
  );
}
