import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { Icon } from "@/components/art/icons";
import { pageMeta } from "@/lib/seo";
import { XPLORABLES, X_TOPICS } from "@/lib/xplorables/catalog";

export const metadata: Metadata = pageMeta({
  title: ["Xplorables: interactive AI explainers you can play with", "Xplorables"],
  description: "Free interactive explainers for AI: watch text turn into tokens, tune temperature, search by meaning, step through an agent, check if a model fits your GPU. Runs in your browser.",
  path: "/xplorables",
});

/** XP-1: the Xplorables hub, grouped by topic. */
export default function XplorablesPage() {
  return (
    <main>
      <PageHero
        size="full"
        theme="llm"
        icon="bolt"
        eyebrow="Learn · Xplorables"
        title="AI ideas you can move with your hands"
        lead={`${XPLORABLES.length} explainers you drag, switch and type into.`}
      >
        <ul className="grid grid-cols-1 gap-y-2 text-sm font-medium text-zinc-800 sm:flex sm:flex-wrap sm:gap-x-5 dark:text-zinc-200" aria-label="Good to know">
          {["Free", "No account", "Runs on your device"].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <Icon name="tick" size={16} className="shrink-0 text-brand-700 dark:text-brand-300" /> {t}
            </li>
          ))}
        </ul>
      </PageHero>
      <div className="mx-auto max-w-page px-4 py-8 md:px-6 md:py-12">
        <nav aria-label="Topics" className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
          {X_TOPICS.map((t) => (
            <a key={t} href={`#${slug(t)}`} className="flex min-h-11 shrink-0 snap-start items-center rounded-full border border-zinc-200 px-4 text-sm font-medium hover:border-brand-700 dark:border-zinc-800 dark:hover:border-brand-300">
              {t}
            </a>
          ))}
        </nav>
        {X_TOPICS.map((t) => {
          const list = XPLORABLES.filter((x) => x.topic === t);
          if (!list.length) return null;
          return (
            <section key={t} id={slug(t)} aria-labelledby={`${slug(t)}-h`} className="mt-10 scroll-mt-24">
              <h2 id={`${slug(t)}-h`} className="text-xl font-semibold md:text-2xl">
                {t}
              </h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((x) => (
                  <li key={x.id}>
                    <Link
                      href={`/xplorables/${x.id}`}
                      className="group flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-brand-300"
                    >
                      <span className="text-xs font-medium text-brand-800 dark:text-brand-300">
                        {x.name} · {x.minutes} min
                      </span>
                      <span className="mt-1.5 text-lg leading-6 font-semibold text-balance">{x.title}</span>
                      <span className="mt-2 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{x.summary}</span>
                      <span className="mt-4 text-sm font-medium text-brand-800 group-hover:underline dark:text-brand-300">Open →</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}

const slug = (t: string) => t.toLowerCase().replace(/[^a-z]+/g, "-");
