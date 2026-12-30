import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSampleReport, getStops } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { VoiceReportView, type Lessons } from "../simulator/voice-interviewer";

export const metadata: Metadata = {
  ...pageMeta({
    title: "Sample AI mock interview report",
    description: "What you get after an AI mock interview with Zarina, the AI interviewer: a score, a hiring verdict, skill scores, what to fix next and a 4-week plan.",
    path: "/interview/sample-report",
  }),
  robots: { index: true, follow: true },
};

/**
 * AQ-2: a labelled sample of the report a voice interview ends with, rendered by the real report view from
 * content/interview/sample-report.yaml. The answers in it are fictional, and the banner says it is a sample.
 */
export default function SampleReportPage() {
  const sample = getSampleReport();
  if (!sample) notFound();
  const titles = new Map(getStops().map((s) => [s.id, s.title]));
  const lessons: Lessons = Object.fromEntries(Object.entries(sample.lessons).map(([q, id]) => [q, { id, title: titles.get(id) ?? id }]));
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-16 md:px-8 md:pt-8 md:pb-24">
      <p data-sample-banner className="rounded-2xl bg-sky-50 px-4 py-3 text-card leading-6 text-sky-900 print:hidden dark:bg-sky-950 dark:text-sky-100">
        Sample report. This is what you get after an AI mock interview.{" "}
        <Link href="/interview/simulator" prefetch={false} className="font-medium underline underline-offset-4">
          Try one free
        </Link>
      </p>
      <VoiceReportView report={sample.report} readiness={null} trial={false} sample role={sample.role} date={`${sample.date}T12:00:00Z`} lessons={lessons} />
    </main>
  );
}
