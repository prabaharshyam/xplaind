import type { Metadata } from "next";
import { getPaths } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { DrillToday } from "./drill-today";

export const metadata: Metadata = {
  title: "Daily interview drill: one question a day, out loud",
  description: "One AI interview question a day, picked from what you find hard, answered out loud and scored in about 10 minutes. Keep your streak.",
  alternates: { canonical: "/interview/drill" },
};

/** DR-1: today's drill. */
export default function DrillPage() {
  const bank = getInterviewViews().map((q) => ({ id: q.id, question: q.question, paths: q.paths, topic: q.topic }));
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 md:px-6 md:py-12">
      <DrillToday bank={bank} paths={getPaths().map((p) => ({ id: p.id, name: p.name }))} />
    </main>
  );
}
