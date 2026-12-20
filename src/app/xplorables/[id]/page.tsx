import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LabHost } from "@/components/xplorables/lab-host";
import { getStops } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { XPLORABLES, xplorable } from "@/lib/xplorables/catalog";

export const generateStaticParams = () => XPLORABLES.map((x) => ({ id: x.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const x = xplorable((await params).id);
  if (!x) return {};
  return pageMeta({ title: [`${x.name}: interactive AI explainer`, x.name], description: `${x.title}. ${x.summary} Runs in your browser, free.`, path: `/xplorables/${x.id}` });
}

/** XP-1: one Xplorable: the title as a promise, the lab, what to notice, and the lessons it belongs to. */
export default async function XplorablePage({ params }: { params: Promise<{ id: string }> }) {
  const x = xplorable((await params).id);
  if (!x) notFound();
  const stops = getStops();
  const lessons = x.lessons.flatMap((id) => stops.filter((s) => s.id === id)).map((s) => ({ id: s.id, title: s.title }));
  const more = XPLORABLES.filter((o) => o.topic === x.topic && o.id !== x.id).slice(0, 3);
  return (
    <main className="mx-auto max-w-page px-4 py-6 md:px-6 md:py-10">
      <Link href="/xplorables" className="text-sm text-zinc-700 underline underline-offset-2 dark:text-zinc-300">
        ← All Xplorables
      </Link>
      <p className="mt-4 font-mono text-xs text-brand-800 lowercase dark:text-brand-300">
        {x.topic} · about {x.minutes} min · runs on your device
      </p>
      <h1 className="mt-1 max-w-3xl text-3xl font-semibold tracking-[-0.03em] text-balance md:text-5xl">{x.title}</h1>
      <p className="mt-3 max-w-2xl text-lg leading-8 text-zinc-700 dark:text-zinc-300">{x.summary}</p>
      <div className="mt-6">
        <LabHost id={x.id} />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="notice-h" className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <h2 id="notice-h" className="font-semibold">What to notice</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 leading-7">
            {x.notice.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </section>
        {lessons.length > 0 && (
          <section aria-labelledby="lessons-h" className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <h2 id="lessons-h" className="font-semibold">Learn it properly</h2>
            <ul className="mt-2 space-y-1.5">
              {lessons.map((l) => (
                <li key={l.id}>
                  <Link href={`/stop/${l.id}`} className="underline underline-offset-2">
                    {l.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      {more.length > 0 && (
        <section aria-labelledby="more-h" className="mt-10">
          <h2 id="more-h" className="text-xl font-semibold">More on {x.topic.toLowerCase()}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-3">
            {more.map((o) => (
              <li key={o.id}>
                <Link href={`/xplorables/${o.id}`} className="block h-full rounded-2xl border border-zinc-200 p-4 hover:border-brand-700 dark:border-zinc-800 dark:hover:border-brand-300">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">{o.name}</span>
                  <span className="mt-1 block font-semibold">{o.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
