import type { Metadata } from "next";
import Link from "next/link";
import { getDesigns } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { InterviewHeader } from "../interview-header";

export const metadata: Metadata = pageMeta({
  title: "LLM system design interview: worked answers",
  description: "Worked answers to the LLM system design questions AI interviews ask, in the 35-minute shape: clarify, requirements, estimates, design, deep dives, failures, evals and trade-offs.",
  path: "/interview/design",
});

/** IP-2: every worked system design answer. */
export default function DesignsPage() {
  const designs = getDesigns();
  return (
    <main>
      <InterviewHeader current="design" title="LLM system design answers" lead="Worked answers in the 35-minute order." />
      <div className="mx-auto max-w-page px-4 py-10 md:px-6">
        {/* UX-23: the answer order as a strip rather than a sentence. */}
        <ol aria-label="The 35-minute order" className="mb-6 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-sm font-medium">
          {["Clarify", "Size", "Draw", "Deep dive", "Failures", "Evals"].map((s, i) => (
            <li key={s} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden="true" className="text-zinc-400">&rarr;</span>}
              <span className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">{s}</span>
            </li>
          ))}
        </ol>
        <ul className="grid gap-4 md:grid-cols-2">
          {designs.map((d) => (
            <li key={d.id}>
              <Link
                href={`/interview/design/${d.id}`}
                className="flex h-full flex-col gap-2 rounded-2xl border border-zinc-200 bg-white p-6 transition-colors dark:border-zinc-800 dark:bg-zinc-900"
              >
                <span className="text-lg font-semibold">{d.title}</span>
                <span className="text-sm leading-6 text-zinc-600 italic dark:text-zinc-400">&ldquo;{d.prompt}&rdquo;</span>
                <span className="mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{d.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
