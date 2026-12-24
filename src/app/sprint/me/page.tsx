import type { Metadata } from "next";
import { sprintCatalog } from "@/lib/sprint/catalog";
import { SprintStudio } from "./sprint-studio";

export const metadata: Metadata = {
  title: "My Proof Sprint",
  description: "Your 4-week Proof Sprint: the lessons your project needs, weekly check-ins, shipping and the defence interview.",
  robots: { index: false },
};

/** SP-3 (2026-12-15): the learner's own sprint, week by week. */
export default function MySprintPage() {
  const projects = Object.fromEntries(sprintCatalog().flatMap((f) => f.projects.map((p) => [p.id, p])));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 md:px-6">
      <SprintStudio projects={projects} />
    </main>
  );
}
