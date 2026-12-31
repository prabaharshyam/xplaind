import type { Metadata } from "next";
import { pageMeta, roadmapTitles } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getPath, getPaths } from "@/lib/content";
import { pathView } from "@/lib/content/paths";
import { ROLES_YEAR, liveStages } from "@/lib/paths";
import { RoadmapPage } from "../roadmap-page";

// Paths laid out in stages. Generative AI & LLM Engineer, laid out by level, has its own route for its level pages.
export function generateStaticParams() {
  return getPaths()
    .filter((p) => p.layout === "stages")
    .map((p) => ({ path: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/roadmap/[path]">): Promise<Metadata> {
  const path = getPath((await params).path);
  const view = path && pathView(path);
  return path && view
    ? pageMeta({
        // SE-8: matches "<role> roadmap 2027", "... for beginners" and "... free" searches. Item 5: the year is the pitch's, 2027.
        // SA-1: a path for people with experience never promises "beginner" or "job-ready".
        title: roadmapTitles(path.name, ROLES_YEAR).slice(path.after ? 1 : 0),
        description: path.after
          ? `${path.name} roadmap ${ROLES_YEAR} for people who already build software: ${view.counts.all} lessons in ${liveStages(view.stages).length} stages, client cases and a full design to defend. ${path.tagline}`
          : `${path.id === "ai-engineer" ? "AI engineering" : path.name} roadmap ${ROLES_YEAR}, from beginner to ${view.counts.expert > 0 ? "expert" : "job-ready"}: ${view.counts.all} lessons in ${liveStages(view.stages).length} stages, with the best courses and projects to build along the way. ${path.tagline}`,
        path: `/roadmap/${path.id}`,
    ownImage: true,
      })
    : {};
}

export default async function PathPage({ params }: PageProps<"/roadmap/[path]">) {
  const path = getPath((await params).path);
  if (!path || path.layout !== "stages") notFound();
  return <RoadmapPage path={path} />;
}
