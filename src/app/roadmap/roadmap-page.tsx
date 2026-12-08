import Link from "next/link";
import { primaryButton, secondaryButton } from "@/components/ui";
import { Icon } from "@/components/art/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { roadmapGraph } from "@/lib/content/structured";
import { RoadmapStart } from "@/components/roadmap/roadmap-start";
import { RoadmapView } from "@/components/roadmap/roadmap-view";
import { RememberRoadmap } from "@/components/roadmap/remember-roadmap";
import { getPaths, getStops } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { pathView } from "@/lib/content/paths";
import { roadmapModel } from "@/lib/content/roadmap";
import type { Goal } from "@/lib/content/schema";
import { CODING_LABEL } from "@/lib/paths";

/** Coding roles whose interviews include DSA and system design rounds. */
const INTERVIEW_TRACKS = new Set(["ai-engineer", "genai-engineer", "forward-deployed-engineer", "agentic-ai-expert", "ml-engineer", "mlops-engineer"]);

/** Every path's roadmap page, so they all look and work the same (RM-1). */
export function RoadmapPage({ path }: { path: Goal }) {
  const view = pathView(path);
  const model = roadmapModel(path);
  const lessons = view.stages.flatMap((st) => st.lessons);
  const sections = model.sections.length;
  // PS-2: each stage offers one of its own interview questions to answer out loud.
  const interview = getInterviewViews();
  const stageQuestions: Record<string, string> = {};
  for (const s of model.sections) {
    const ids = new Set(s.topics.map((t) => t.stopId).filter(Boolean));
    const q = interview.find((iq) => ids.has(iq.stop.id));
    if (q) stageQuestions[s.id] = q.id;
  }
  return (
    <main>
      <JsonLd data={roadmapGraph(path.id, lessons.map((l) => ({ id: l.id, title: l.title })))} />
      <PageHero theme={path.theme ?? "llm"} seed={path.id} eyebrow="Role roadmap" title={view.name} lead={view.description} crumbs={[{ href: "/paths", label: "Roadmaps" }]}>
        <p className="flex flex-wrap gap-2 text-sm">
          {[CODING_LABEL[view.coding], `${sections} ${path.layout === "levels" ? "levels" : "stages"}`, `${view.counts.lessons} lessons`].map((c) => (
            <span key={c} className="rounded-full bg-white px-3 py-1 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
              {c}
            </span>
          ))}
        </p>
        <p className="mt-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          <span className="font-medium">Who it is for:</span> {view.who_for}
        </p>
        {/* PS-2: the roadmap's last step is the paid one, said from the top. */}
        <p className="mt-2 flex items-center gap-2 text-sm leading-6 font-medium text-zinc-800 dark:text-zinc-200">
          <Icon name="mic" size={16} className="text-brand-800 dark:text-brand-300" /> Ends with a mock interview for this role, scored like a hiring panel.
        </p>
        {/* RM-1: one main action, the first lesson (or the next one for a returning learner). */}
        <div className="mt-5">
          <RoadmapStart lessons={lessons.map((l) => ({ id: l.id, title: l.title }))} />
        </div>
        {/* JB-3: what the role pays and live openings, one tap away. */}
        <p className="mt-3 flex flex-wrap gap-x-5 text-sm">
          <Link href={`/jobs#${path.id}`} className="inline-flex min-h-11 items-center gap-1 font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
            Salaries and live jobs for this role →
          </Link>
          <Link href="/plan" className="inline-flex min-h-11 items-center gap-1 font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
            Plan my week →
          </Link>
        </p>
      </PageHero>
      <div className="mx-auto max-w-page px-4 py-8 md:px-6">
        <RememberRoadmap pathId={path.id} />
        <RoadmapView model={model} lessons={lessons} known={getPaths().map((p) => p.id)} stageQuestions={stageQuestions} />
        {INTERVIEW_TRACKS.has(path.id) && <InterviewTracks />}
        <FinalExamCard pathId={path.id} role={view.name} />
        <ProveIt pathId={path.id} role={view.name} />
      </div>
    </main>
  );
}

/** EX-1: the role's final exam, which opens once every lesson is done and leads to the certificate. */
function FinalExamCard({ pathId, role }: { pathId: string; role: string }) {
  return (
    <section aria-labelledby="final-exam-h" className="mt-12 rounded-2xl border border-zinc-200 p-5 md:p-8 dark:border-zinc-800">
      <h2 id="final-exam-h" className="text-xl font-semibold text-balance">
        Final exam and certificate
      </h2>
      <p className="mt-2 max-w-2xl leading-7 text-zinc-800 dark:text-zinc-200">
        Finished every lesson? Take the {role} final exam: 60 questions in 60 minutes from across the roadmap. Pass it and submit a guided project to claim your certificate.
      </p>
      <Link href={`/exam/${pathId}`} prefetch={false} className={`${secondaryButton} mt-5`}>
        See the final exam
      </Link>
    </section>
  );
}

/** PS-2: the last step of every roadmap: the mock interview for this role, then the resume. */
function ProveIt({ pathId, role }: { pathId: string; role: string }) {
  return (
    <section aria-labelledby="prove-it-h" className="mt-12 rounded-2xl bg-brand-50 p-5 md:p-8 dark:bg-brand-950/40">
      <h2 id="prove-it-h" className="text-xl font-semibold text-balance">
        Last step: prove you are ready
      </h2>
      <p className="mt-2 max-w-2xl leading-7 text-zinc-800 dark:text-zinc-200">
        This roadmap covers what {role} interviews ask about. Run a mock interview for this role, then match your resume to a real job post.
      </p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link href={`/interview/simulator?path=${pathId}`} prefetch={false} className={primaryButton}>
          Start the mock interview
        </Link>
        <Link href="/ai/resume" prefetch={false} className={secondaryButton}>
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
    { theme: "dsa", icon: "tree" as const, title: "Data structures and algorithms", lead: "Big-O, hash maps, trees and graphs, binary search, dynamic programming." },
    { theme: "system-design", icon: "server" as const, title: "System design", lead: "Scaling, databases, caching, queues and a full URL shortener design." },
    { theme: "software-engineering", icon: "code" as const, title: "Software engineering and Git", lead: "Git branches and undo, tests, debugging, clean code, code review and design principles." },
  ];
  return (
    // UX-12: one level of box: the section is plain and the three tracks are the boxes.
    <section aria-labelledby="interview-tracks-h" className="mt-12">
      <h2 id="interview-tracks-h" className="text-lg font-semibold">
        Interview foundations for this role
      </h2>
      <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-300">Coding interviews for this role usually include a DSA round and a system design round, and the job expects solid engineering habits. Add these tracks alongside your roadmap.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {tracks.map((t) => (
          <Link key={t.theme} href={`/topics/${t.theme}`} className="flex items-start gap-3 rounded-2xl bg-zinc-100/80 p-4 hover:bg-zinc-200/70 dark:bg-zinc-900 dark:hover:bg-zinc-800">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
              <Icon name={t.icon} size={22} />
            </span>
            <span>
              <span className="block font-semibold">{t.title}</span>
              <span className="mt-0.5 block text-sm text-zinc-700 dark:text-zinc-300">{t.lead}</span>
              <span className="mt-1 block text-xs font-medium text-brand-800 dark:text-brand-300">{count(t.theme)} lessons with video lessons</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
