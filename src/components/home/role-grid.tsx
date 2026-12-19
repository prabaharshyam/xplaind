import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/art/icons";
import { THEMES, type ThemeId, themeOf, tint } from "@/lib/themes";
import { arrowLink } from "@/components/ui";

export type RoleCard = {
  id: string;
  name: string;
  tagline: string;
  theme: ThemeId;
  coding: string;
  months: number;
  lessons: number;
  /** HD-3: the roadmap's stage titles, in order; the card names the first and the last. */
  stages: string[];
};

/**
 * AQ-7: a mixed grid with no lone card at any width. From 1024 px four columns: the first two roles (content order) are
 * featured, two columns wide with their first four stages, then two rows of four compact cards. From 640 px two columns
 * give five full rows. Phones keep the compact list of the first four roles and a link to all of them.
 */
export function RoleGrid({ roles }: { roles: RoleCard[] }) {
  return (
    <>
      {/* SE-13 (2026-11-18): a compact list on phones (mark, name, lessons, arrow). SW-2 (2026-12-01): phones show the first
          4 roles; the link under the list goes to the rest. */}
      <ul aria-label="AI roles" className="grid gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4 max-sm:[&>li:nth-child(n+5)]:hidden">
        {roles.map((r, i) => (
          <li key={r.id} className={i < 2 ? "lg:col-span-2" : undefined}>
            <RoleLink role={r} featured={i < 2} />
          </li>
        ))}
      </ul>
      <Link href="/paths" className={`${arrowLink} mt-3 sm:hidden`}>
        See all {roles.length} roles <span aria-hidden="true">→</span>
      </Link>
    </>
  );
}

function RoleLink({ role: r, featured }: { role: RoleCard; featured: boolean }) {
  const theme = themeOf(r.theme);
  // The role's own colour mark: its topic icon in the theme's hue on a soft tile of the same hue.
  const mark = { "--tile": tint(theme.from, 0.86), "--ink": theme.from, "--tile-dark": theme.from, "--ink-dark": theme.to } as CSSProperties;
  return (
    <Link
      href={`/roadmap/${r.id}`}
      className={`group flex h-full items-center gap-3 rounded-2xl bg-white px-4 py-3 ring-1 ring-zinc-200 transition-[translate,scale,background-color,box-shadow] duration-150 hover:ring-zinc-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:scale-[0.99] active:bg-zinc-50 sm:flex-col sm:items-start sm:hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:sm:hover:translate-y-0 dark:bg-zinc-900 dark:ring-zinc-800 dark:hover:ring-zinc-600 dark:active:bg-white/5 ${
        featured ? "sm:min-h-[15rem] sm:rounded-3xl sm:p-6" : "sm:min-h-[12rem] sm:p-5"
      }`}
    >
      <span
        aria-hidden="true"
        style={mark}
        className="grid size-10 shrink-0 place-items-center rounded-2xl bg-[var(--tile)] text-[var(--ink)] sm:size-12 dark:bg-[var(--tile-dark)] dark:text-[var(--ink-dark)]"
      >
        <Icon name={theme.icon} size={26} strokeWidth={1.9} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:w-full sm:gap-3">
        <span className="font-semibold text-zinc-900 sm:text-xl sm:tracking-[-0.01em] dark:text-white">{r.name}</span>
        <span className="text-card hidden text-zinc-700 sm:block dark:text-zinc-300">{r.tagline}</span>
        {featured ? (
          <ul className="hidden flex-col gap-1.5 sm:flex">
            {r.stages.slice(0, 4).map((st) => (
              <li key={st} className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brand-600 dark:bg-brand-300" />
                {st}
              </li>
            ))}
          </ul>
        ) : (
          <span className="hidden text-sm text-zinc-700 sm:block dark:text-zinc-300">
            From {r.stages[0]} to {r.stages.at(-1)}, in {r.stages.length} stages.
          </span>
        )}
        <span className="text-sm text-zinc-600 sm:mt-auto sm:pt-1 dark:text-zinc-400">
          {r.coding} · {r.lessons} lessons
        </span>
      </div>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 sm:hidden" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}

/** Topic roadmaps: every lesson grouped by subject, for people who want one skill. */
export function TopicChips({ counts }: { counts: Record<string, number> }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {THEMES.filter((t) => counts[t.id]).map((t) => (
        <li key={t.id} className="">
          <Link
            href={`/topics/${t.id}`}
            className="group flex min-h-11 items-center gap-2 rounded-full bg-white py-2 pr-4 pl-2 text-sm text-zinc-900 ring-1 ring-zinc-200 transition-colors duration-150 hover:bg-zinc-900 hover:text-white hover:ring-zinc-900 focus-visible:outline-2 focus-visible:outline-brand-700 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-brand-900 dark:hover:bg-white dark:hover:text-zinc-900 dark:hover:ring-white"
          >
            <span aria-hidden="true" className="mx-1 size-2 shrink-0 rounded-full group-hover:ring-1 group-hover:ring-white/70" style={{ background: t.from }} />
            {t.label}
            <span className="text-zinc-600 group-hover:text-zinc-300 dark:text-zinc-400 dark:group-hover:text-zinc-600">{counts[t.id]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
