import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { muted, textLink } from "@/components/ui";
import { BridgeCard } from "@/components/bridge-card";
import { lessonBridge } from "@/lib/content";
import { getInterviewView, getInterviewViews } from "@/lib/content/interview";
import { interviewTopicLabel } from "@/lib/interview-topics";
import { levelText } from "@/lib/levels";
import { NbLabel } from "@/components/notebook";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbGraph } from "@/lib/breadcrumbs";

export function generateStaticParams() {
  return getInterviewViews().map((q) => ({ id: q.id }));
}

export async function generateMetadata({ params }: PageProps<"/interview/[id]">): Promise<Metadata> {
  const q = getInterviewView((await params).id);
  return q ? pageMeta({ title: [`${q.question} (Interview Answer)`, q.question], description: q.short_answer, path: `/interview/${q.id}`, type: "article", ownImage: true }) : {};
}

export default async function InterviewQuestionPage({ params }: PageProps<"/interview/[id]">) {
  const q = getInterviewView((await params).id);
  if (!q) notFound();
  const sameTopic = getInterviewViews().filter((o) => o.topic === q.topic && o.id !== q.id);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 [overflow-wrap:anywhere]">
      <JsonLd data={breadcrumbGraph([{ href: "/interview", label: "Interview questions" }], q.question)} />
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link href="/interview" className={textLink}>
          Interview questions
        </Link>
        <span className={muted}> / {interviewTopicLabel(q.topic)}</span>
      </nav>
      <NbLabel className="mt-4">Interview question</NbLabel>
      <h1 className="mt-4 text-2xl leading-9 font-semibold tracking-[-0.03em] text-balance">{q.question}</h1>
      <p className={`mt-2 text-sm ${muted}`}>
        {interviewTopicLabel(q.topic)} · {levelText(q.level)}
      </p>

      <BridgeCard id="bridge" className="mt-8" understand={lessonBridge(q.stop.id)} say={q.short_answer} trap={q.follow_ups[0]} practiceHref={`/interview/simulator?question=${q.id}`} />

      <h2 className="mt-8 text-xl font-semibold">Deeper answer</h2>
      {q.deeper_answer.split(/\n\s*\n/).map((para, i) => (
        <p key={i} className="mt-3 leading-7">
          {para}
        </p>
      ))}

      <h2 className="mt-8 text-xl font-semibold">What a strong answer covers</h2>
      <ul className="mt-2 list-disc pl-6 leading-7 [&_li]:mt-1">
        {q.rubric.map((r) => (
          <li key={r.point}>{r.point}</li>
        ))}
      </ul>
      <p className="mt-3">
        <Link href={`/interview/simulator?question=${q.id}`} className={textLink}>
          Answer it out loud in the mock interview
        </Link>{" "}
        <span className={`text-sm ${muted}`}>about {Math.round(q.answer_seconds / 60 * 2) / 2} min</span>
      </p>

      {q.follow_ups.length > 1 && (
        <>
          <h2 className="mt-8 text-xl font-semibold">More follow-ups to expect</h2>
          <ul className="mt-2 list-disc pl-6 leading-7 [&_li]:mt-1">
            {q.follow_ups.slice(1).map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </>
      )}

      <h2 className="mt-8 text-xl font-semibold">Common mistakes</h2>
      <ul className="mt-2 list-disc pl-6 leading-7 [&_li]:mt-1">
        {q.common_mistakes.map((m) => (
          <li key={m}>{m}</li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-semibold">Learn it</h2>
      <p className="mt-2 leading-7">
        <Link href={`/stop/${q.stop.id}`} className={textLink}>
          {q.stop.title}
        </Link>
      </p>

      <div className="mt-8 flex flex-col gap-2">
        <Link href={`/practice/${q.topic}`} className={textLink}>
          Practice {interviewTopicLabel(q.topic)} questions
        </Link>
        {sameTopic.length > 0 && (
          <>
            <h2 className="mt-6 text-lg font-semibold">More on this topic</h2>
            <ul className="flex flex-col gap-1">
              {sameTopic.map((o) => (
                <li key={o.id}>
                  <Link href={`/interview/${o.id}`} className={textLink}>
                    {o.question}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </main>
  );
}
