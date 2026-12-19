import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { Icon } from "@/components/art/icons";
import { pageMeta } from "@/lib/seo";
import { XPLORABLES, X_TOPICS, type XTopic } from "@/lib/xplorables/catalog";
import { IconTile } from "@/components/app";
import type { IconName } from "@/lib/themes";
import type { Tone } from "@/lib/tones";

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
        <nav aria-label="Topics" className="-mx-4 -mt-1 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pt-1 pb-1 no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] md:mx-0 md:flex-wrap md:px-0">
          {X_TOPICS.map((t) => (
            <a key={t} href={`#${slug(t)}`} className="flex min-h-11 shrink-0 snap-start items-center gap-2 rounded-full bg-white px-4 text-sm font-medium ring-1 ring-zinc-900/[0.08] transition-colors hover:bg-zinc-50 dark:bg-zinc-900 dark:ring-white/10 dark:hover:bg-white/5">
              {t}
              <span className="text-zinc-500 tabular-nums dark:text-zinc-400">{XPLORABLES.filter((x) => x.topic === t).length}</span>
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
                      className="group flex h-full gap-4 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/[0.06] transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-zinc-900 dark:ring-white/10 dark:hover:bg-white/5"
                    >
                      {/* UX-32 (audit row 17): one card style with a topic tile, instead of identical text boxes. */}
                      <IconTile icon={TOPIC[t].icon} tone={TOPIC[t].tone} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-base leading-6 font-semibold text-balance">{x.title}</span>
                        <span className="mt-1 flex-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{x.summary}</span>
                        <span className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                          {x.name} · {x.minutes} min
                        </span>
                      </span>
                      <span aria-hidden="true" className="self-center text-zinc-400 transition-transform group-hover:translate-x-0.5">›</span>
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

/** A tile per topic, so the cards are told apart at a glance. */
const TOPIC: Record<XTopic, { icon: IconName; tone: Tone }> = {
  "Language models": { icon: "chat", tone: "teal" },
  Retrieval: { icon: "search", tone: "sky" },
  Agents: { icon: "robot", tone: "emerald" },
  "Safety and trust": { icon: "shield", tone: "rose" },
  "Machine learning": { icon: "neural", tone: "amber" },
  "Cost and speed": { icon: "timer", tone: "sky" },
};

const slug = (t: string) => t.toLowerCase().replace(/[^a-z]+/g, "-");
