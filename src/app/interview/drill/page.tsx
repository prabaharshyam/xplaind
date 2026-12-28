import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getPaths } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { DrillToday } from "./drill-today";

export const metadata: Metadata = pageMeta({
  title: "Daily interview drill: one question a day, out loud",
  description: "One AI interview question a day, picked from what you find hard, answered out loud and scored in about 10 minutes. Keep your streak.",
  path: "/interview/drill",
});

/** DR-1: today's drill. */
export default function DrillPage() {
  const bank = getInterviewViews().map((q) => ({ id: q.id, question: q.question, paths: q.paths, topic: q.topic, basic: q.level.startsWith("B") }));
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-16 md:px-8 md:pt-8 md:pb-24">
      <DrillToday bank={bank} paths={getPaths().map((p) => ({ id: p.id, name: p.name }))} />
    </main>
  );
}
