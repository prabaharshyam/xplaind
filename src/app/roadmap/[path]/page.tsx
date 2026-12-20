import type { Metadata } from "next";
import { pageMeta, roadmapTitles } from "@/lib/seo";
import { notFound } from "next/navigation";
import { getPath, getPaths } from "@/lib/content";
import { pathView } from "@/lib/content/paths";
import { ROLES_YEAR, liveStages, liveTopicCount } from "@/lib/paths";
import { RoadmapPage } from "../roadmap-page";

// Paths laid out in stages. Generative AI & LLM Engineer, laid out by level, has its own route for its level pages.
export function generateStaticParams() {
  return getPaths()
    .filter((p) => p.layout === "stages")
    .map((p) => ({ path: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/roadmap/[path]">): Promise<Metadata> {
  const path = getPath((await params).path);
  return path
    ? pageMeta({
        // SE-8: matches "<role> roadmap 2027", "... for beginners" and "... free" searches. Item 5: the year is the pitch's, 2027.
        title: roadmapTitles(path.name, ROLES_YEAR),
        description: `${path.name} roadmap ${ROLES_YEAR}, from beginner to job-ready: ${liveTopicCount(pathView(path))} lessons in ${liveStages(pathView(path).stages).length} stages, each with the best course and a project. ${path.tagline}`,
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
