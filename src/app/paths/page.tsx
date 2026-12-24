import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Cover } from "@/components/art/cover";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MiniRoadmap } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import { muted } from "@/components/ui";
import { getPaths, pathLessons } from "@/lib/content";
import { pathView } from "@/lib/content/paths";
import { CODING_LABEL, lessonCountLabel, liveStages, roadmapHref } from "@/lib/paths";
import { RoleProgress, YourPathTag } from "./your-path";

export const metadata: Metadata = {
  // SE-8: "ai career roadmap", "ai career paths", "how to start a career in ai".
  ...pageMeta({
    title: "Learn AI Online: 11 AI Career Roadmaps, Step by Step (2027)",
    description:
      "11 AI career roadmaps, from first lesson to job-ready: AI engineer, generative AI, agentic AI, ML, MLOps, FDE, AI product manager, automation, governance, security and AI architect.",
    path: "/paths",
  }),
};

export default function PathsPage() {
  const paths = getPaths().map(pathView);
  return (
    <main>
      <PageHero
        demo={<ProductFrame tone={toolTone("/paths")} label="AI Engineer roadmap"><MiniRoadmap /></ProductFrame>}
        size="full" shape="compass"
        theme="career"
        seed="paths"
        icon="map"
        title="Choose your AI role"
        mark="AI role"
        // UX-28: one quiet line on what every topic gives you, instead of a row of check chips.
        lead={<p>Eleven roadmaps for the hottest AI roles of 2027, step by step. Every topic has a short lesson, the best course and a quick check.</p>}
      />
      <div className="mx-auto max-w-page px-4 py-8 md:px-6">
        {/* UX-28: role cards in the app's one card style: art kept but lower, the facts as one line, and progress
            once the learner has started the role. */}
        <ul data-no-motion="" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {paths.map((p) => {
            const lessons = pathLessons(p.id).map((l) => l.id);
            return (
              <li key={p.id}>
                <Link
                  href={roadmapHref(p.id)}
                  className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 transition-[box-shadow,transform,background-color] duration-100 hover:ring-zinc-900/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:scale-[0.99] active:bg-zinc-50 motion-reduce:transition-none dark:bg-zinc-900 dark:active:bg-white/5 dark:ring-white/10 dark:hover:ring-white/25"
                >
                  {/* BR-4 keeps the line graphic on wider screens; UX-10 leaves it out on phones, where ten of them pushed the list down. */}
                  <Cover theme={p.theme ?? "llm"} seed={p.id} className="h-20 max-sm:hidden" iconSize={28} />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h2 className="text-lg leading-snug font-semibold group-hover:underline">{p.name}</h2>
                      <YourPathTag pathId={p.id} />
                    </div>
                    <p className="mt-1 text-card leading-6 text-zinc-700 dark:text-zinc-300">{p.tagline}</p>
                    {p.needs && <p className="mt-2 text-sm leading-6 font-medium text-zinc-900 dark:text-zinc-100">{p.needs}</p>}
                    {/* HD-4 follow-up (17 Dec): where the road starts and ends, as on the home cards. */}
                    <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                      From {liveStages(p.stages)[0].title} to {liveStages(p.stages).at(-1)!.title}.
                    </p>
                    <p className={`mt-auto pt-3 text-sm ${muted}`}>
                      {CODING_LABEL[p.coding]} · {liveStages(p.stages).length} stages · {lessonCountLabel(p.counts)}
                    </p>
                    <RoleProgress name={p.name} lessons={lessons} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
