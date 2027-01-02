import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getPath } from "@/lib/content";
import { RoadmapPage } from "../roadmap-page";
import { GOAL_ID } from "./data";

export const metadata: Metadata = pageMeta({
  // SE-8, SE-22: "gen ai roadmap" is how people type it; "generative ai roadmap 2027" follows.
  title: ["Gen AI Roadmap 2027: Learn Generative AI Step by Step", "Gen AI Roadmap 2027"],
  description:
    "A Gen AI roadmap for 2027, from beginner to LLM engineer in nine stages: Python, LLM APIs, prompts, RAG, agents, testing and deployment.",
  path: "/roadmap/genai-engineer",
  ownImage: true,
});

export default function GenAiRoadmapPage() {
  return <RoadmapPage path={getPath(GOAL_ID)!} />;
}
