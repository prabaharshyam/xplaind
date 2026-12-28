import type { Metadata } from "next";
import { withArticle } from "@/lib/article";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { primaryButton, secondaryButton } from "@/components/ui";
import { getPath, getPaths } from "@/lib/content";
import { getInterviewViews, topInterview } from "@/lib/content/interview";
import { roadmapHref } from "@/lib/paths";
import { siteUrl } from "@/lib/site";
import { InterviewList } from "../../interview-list";

export function generateStaticParams() {
  return getPaths().map((p) => ({ path: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/interview/for/[path]">): Promise<Metadata> {
  const path = getPath((await params).path);
  if (!path) return {};
  const n = getInterviewViews().filter((q) => q.paths.includes(path.id)).length;
  // SE-8: "<role> interview questions and answers for freshers".
  return pageMeta({
    title: [`${path.name} Interview Questions and Answers (${n})`, `${path.name} Interview Questions and Answers`, `${path.name} Interview Questions`],
    description: `${n} ${path.name} interview questions and answers for freshers and experienced: a short answer to say out loud, a deeper answer, follow-ups and common mistakes.`,
    path: `/interview/for/${path.id}`,
  });
}

/** IQ-3: one role's interview questions, for people who search by job title. */
export default async function PathInterviewPage({ params }: PageProps<"/interview/for/[path]">) {
  const path = getPath((await params).path);
  if (!path) notFound();
  const questions = getInterviewViews().filter((q) => q.paths.includes(path.id));
  const top = topInterview(path.id);
  const first = (top.length ? top : questions).slice(0, 10);
  const base = siteUrl();

  return (
    <main className="[overflow-wrap:anywhere]">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          name: `${path.name} interview questions`,
          url: `${base}/interview/for/${path.id}`,
          mainEntity: questions.map((q) => ({
            "@type": "Question",
            name: q.question,
            url: `${base}/interview/${q.id}`,
            acceptedAnswer: { "@type": "Answer", text: q.short_answer },
          })),
        }}
      />
      <PageHero shape="microphone"
        theme={path.theme}
        seed={`interview-${path.id}`}
        icon="mic"
        eyebrow="Interview prep"
        title={`${path.name} interview questions`}
        lead={`${questions.length} likely ${questions.length === 1 ? "question" : "questions"}, each with a short answer to say out loud.`}
        crumbs={[{ href: "/interview", label: "Interview questions" }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link href={`/interview/simulator?path=${path.id}`} className={primaryButton}>
            Start {withArticle(path.name)} mock interview
          </Link>
          <Link href={roadmapHref(path.id)} className={secondaryButton}>
            {path.name} roadmap
          </Link>
        </div>
      </PageHero>
      <div className="mx-auto max-w-3xl px-4 py-8">
        {/* SL-1: the first ten in full, in the page itself: the model answer, the follow-up trap and what earns marks. */}
        <h2 className="text-2xl font-semibold tracking-tight">Ten to start with</h2>
        <ol className="mt-4 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
          {first.map((q, i) => (
            <li key={q.id} className="py-6">
              <h3 className="text-lg leading-7 font-semibold">
                {i + 1}.{" "}
                <Link href={`/interview/${q.id}`} className="underline-offset-4 hover:underline">
                  {q.question}
                </Link>
              </h3>
              <p className="mt-2 leading-7">{q.short_answer}</p>
              <p className="mt-3 leading-7">
                <span className="font-medium">The follow-up trap:</span> {q.follow_ups[0]}
              </p>
              <details className="mt-1">
                <summary className="inline-flex min-h-11 cursor-pointer items-center font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">What earns marks</summary>
                <ul className="list-disc pl-5 leading-7">
                  {q.rubric.map((r) => (
                    <li key={r.point}>{r.point}</li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ol>
        <h2 className="mt-12 mb-4 text-2xl font-semibold tracking-tight">All {questions.length} questions</h2>
        <InterviewList questions={questions} />
      </div>
    </main>
  );
}
