import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { primaryButton } from "@/components/ui";
import { NbLabel } from "@/components/notebook";

export const metadata: Metadata = { title: "Emails stopped", robots: { index: false } };

const TEXT = {
  ok: ["Weekly emails stopped", "You will not get any more weekly emails from Xplaind. Your progress and roadmap stay as they are, and you can start again from your dashboard."],
  // PREP-7: the daily interview prep email lands here too.
  prep: ["Daily emails stopped", "You will not get any more daily interview prep emails from Xplaind. Your plan stays as it is, and you can turn them on again from your plan."],
  // SP-8: the Proof Sprint emails land here too.
  sprint: ["Sprint emails stopped", "You will not get any more Proof Sprint emails. Your sprint and your project stay as they are."],
  failed: ["That link did not work", "The link may be old or already used. You can stop the emails from your dashboard or your interview prep plan."],
} as const;

/** CM-90: where the one-click unsubscribe lands. */
export default function StoppedPage({ searchParams }: PageProps<"/commit/stopped">) {
  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <Suspense fallback={<Message kind="ok" />}>
        <Result searchParams={searchParams} />
      </Suspense>
      <Link href="/dashboard" className={`${primaryButton} mt-6`}>
        Go to my dashboard
      </Link>
    </main>
  );
}

async function Result({ searchParams }: { searchParams: PageProps<"/commit/stopped">["searchParams"] }) {
  const q = await searchParams;
  return <Message kind={q.error === "1" ? "failed" : q.emails === "prep" ? "prep" : q.emails === "sprint" ? "sprint" : "ok"} />;
}

function Message({ kind }: { kind: keyof typeof TEXT }) {
  const [title, body] = TEXT[kind];
  return (
    <>
      <NbLabel className="mb-3">Your plan</NbLabel>
      <h1 className="text-3xl font-semibold tracking-[-0.03em]">{title}</h1>
      <p className="mt-3 text-lg leading-8 text-zinc-700 dark:text-zinc-300">{body}</p>
    </>
  );
}
