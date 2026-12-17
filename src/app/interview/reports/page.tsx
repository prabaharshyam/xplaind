import type { Metadata } from "next";
import { getPaths } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { MyInterviews } from "./my-interviews";

export const metadata: Metadata = { title: "My interviews", robots: { index: false, follow: false } };

/** VI-24: the learner's saved AI interview reports: reopen one, see progress, delete. */
export default function MyInterviewsPage() {
  const roles = Object.fromEntries(getPaths().map((p) => [p.id, p.name]));
  const lessons = Object.fromEntries(getInterviewViews().map((q) => [q.id, { id: q.stop.id, title: q.stop.title }]));
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-16 md:px-8 md:pt-8 md:pb-24">
      <MyInterviews roles={roles} lessons={lessons} />
    </main>
  );
}
