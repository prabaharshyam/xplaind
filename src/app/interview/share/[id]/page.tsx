import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ShareCard } from "@/components/interview/share-card";
import { Skeleton } from "@/components/skeleton";
import { sharedReport } from "@/lib/interview/shared-report";

// VI-32, AQ-1: a learner's shared AI interview score card. Shown only while the learner shares it; not indexed.
export const metadata: Metadata = { title: "AI mock interview score", robots: { index: false, follow: false } };

async function Card({ params }: { params: PageProps<"/interview/share/[id]">["params"] }) {
  const shared = await sharedReport((await params).id);
  if (!shared) notFound();
  return <ShareCard {...shared} />;
}

export default function SharedScorePage({ params }: PageProps<"/interview/share/[id]">) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <Suspense fallback={<Skeleton label="Loading the score card…" />}>
        <Card params={params} />
      </Suspense>
    </main>
  );
}
