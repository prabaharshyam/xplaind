import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/skeleton";
import { getPath } from "@/lib/content";
import { accountsEnabled } from "@/lib/supabase/config";
import { currentUser, userClient } from "@/lib/supabase/server";
import { FinalExam } from "./final-exam";

// EX-1: a role's final exam. Signed-in learners only; not indexed.
export const metadata: Metadata = { title: "Final exam", robots: { index: false, follow: false } };

async function Exam({ params }: { params: PageProps<"/exam/[path]">["params"] }) {
  const { path: pathId } = await params;
  const path = getPath(pathId);
  if (!path) notFound();
  await connection();
  const client = await userClient();
  const user = client ? await currentUser(client) : null;
  if (!user) redirect(`/signin?next=/exam/${path.id}`);
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">{path.name} final exam</h1>
      <div className="mt-6">
        <FinalExam pathId={path.id} roleName={path.name} />
      </div>
    </>
  );
}

export default function ExamPage({ params }: PageProps<"/exam/[path]">) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-8 md:py-12">
      {accountsEnabled() ? (
        <Suspense fallback={<Skeleton label="Loading the exam…" />}>
          <Exam params={params} />
        </Suspense>
      ) : (
        <p className="leading-7">Sign-ups are paused for a short while, so the final exam is not open yet.</p>
      )}
    </main>
  );
}
