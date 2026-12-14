import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { Cover } from "@/components/art/cover";
import { Icon } from "@/components/art/icons";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MiniRoadmap } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import { muted } from "@/components/ui";
import { getPaths } from "@/lib/content";
import { pathView } from "@/lib/content/paths";
import { CODING_LABEL, roadmapHref } from "@/lib/paths";
import { YourPath } from "./your-path";

export const metadata: Metadata = {
  // SE-8: "ai career roadmap", "ai career paths", "how to start a career in ai".
  ...pageMeta({
    title: "Learn AI Online: 10 AI Career Roadmaps, Step by Step (2026)",
    description:
      "10 AI career roadmaps, from first lesson to job-ready: AI engineer, generative AI, agentic AI, ML, MLOps, FDE, AI product manager, automation, governance and AI security, and who each suits.",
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
        eyebrow="Role roadmaps"
        title="Choose your AI role"
        lead={
          <>
            <p>Ten roadmaps, step by step.</p>
            {/* UX-23: what every topic gives you, as chips rather than a sentence to read. */}
            <ul className="mt-3 flex flex-wrap gap-2 text-sm">
              {["Short lesson", "Best course", "Quick check", "Progress counts everywhere"].map((t) => (
                <li key={t} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">
                  <Icon name="tick" size={14} className="text-emerald-700 dark:text-emerald-400" />
                  {t}
                </li>
              ))}
            </ul>
          </>
        }
      />
      <div className="mx-auto max-w-page px-4 py-8 md:px-6">
        <YourPath paths={paths.map((p) => ({ id: p.id, name: p.name }))} />
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paths.map((p) => (
            <li key={p.id} className="">
              <Link
                href={roadmapHref(p.id)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900"
              >
                {/* BR-4 keeps the line graphic on wider screens; UX-10 leaves it out on phones, where ten of them pushed the list down. */}
                <Cover theme={p.theme ?? "llm"} seed={p.id} className="h-28 max-sm:hidden" iconSize={36} />
                <span className="flex flex-1 flex-col gap-2 p-5">
                  <h2 className="text-xl font-semibold group-hover:underline">{p.name}</h2>
                  <span className="leading-7">{p.tagline}</span>
                  <span className={`mt-auto flex flex-wrap gap-1.5 pt-2 text-xs ${muted}`}>
                    {[
                      CODING_LABEL[p.coding],
                      `${p.stages.length} stages`,
                      `${p.counts.lessons} lessons`,
                    ].map((c) => (
                      <span key={c} className="rounded-full bg-zinc-100 px-2 py-0.5 dark:bg-zinc-800">
                        {c}
                      </span>
                    ))}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
