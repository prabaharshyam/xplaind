// The level test. All paths with placement "ladder" share one question bank; the path only decides which lessons come next.
import { getContent, getPaths } from "@/lib/content";
import type { PublicQuestion } from "@/lib/placement/types";
import { PlacementTest } from "./placement-test";

/** `asked` is the role the page is for (/start/<role>); without it the learner's own role is offered first (PL-9). */
export function TestPage({ asked }: { asked?: string }) {
  const bank: PublicQuestion[] = getContent().placement.map(({ data: q }) => ({
    id: q.id,
    level: q.level,
    topic_tags: q.topic_tags,
    stem: q.stem,
    options: q.options,
    correct: q.correct,
    explanation: q.explanation,
  }));
  return (
    <main className="mx-auto max-w-xl px-4 py-8">
      <PlacementTest roles={getPaths().map((p) => ({ id: p.id, name: p.name, tested: p.placement === "ladder" }))} asked={asked} bank={bank} />
    </main>
  );
}
