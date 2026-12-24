import Link from "next/link";
import { pressCard } from "@/components/ui";
import { Cover } from "@/components/art/cover";
import { ProTag } from "@/components/pro-tag";
import type { ThemeId } from "@/lib/themes";
import { themeOf } from "@/lib/themes";
import { levelText } from "@/lib/levels";
import { studyTime } from "@/lib/text";

export type LessonCardData = { id: string; title: string; outcome: string; hours: number; level: string; theme: ThemeId };

/** A lesson as a picture card, for topic pages and lists. */
export function LessonCard({ l }: { l: LessonCardData }) {
  return (
    <Link
     
      href={`/stop/${l.id}`}
      className={`group flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white ${pressCard} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900`}
    >
      {/* UX-10: the picture is left out on phones, where a list of cards showed the same scene again and again. */}
      <Cover theme={l.theme} seed={l.id} className="h-24 max-sm:hidden" iconSize={30} />
      <span className="flex flex-1 flex-col p-4">
        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
          {themeOf(l.theme).label} · {levelText(l.level)} · {studyTime(l.hours)} <ProTag id={l.id} level={l.level} />
        </span>
        <span className="mt-1 font-semibold leading-6 group-hover:underline">{l.title}</span>
        <span className="mt-1 text-card text-zinc-600 dark:text-zinc-400">{l.outcome}</span>
      </span>
    </Link>
  );
}
