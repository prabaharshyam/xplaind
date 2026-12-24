import Link from "next/link";

export type RoleRow = { id: string; name: string; coding: string; needs?: string; lessons: string; stages: string[] };

/**
 * HD-6: the roles as a notebook's contents page, two ruled columns from 1280 px: number, role, a dotted leader, then
 * how much code and how many lessons. On hover the leader turns into a solid teal line and the arrow steps forward.
 * An odd last role takes both columns, so no gap is left beside it (SA-1).
 * Phones list the first five (the rest are one tap away on /paths), so the page stays short. Order is the content
 * order; nothing here reads affiliate fields (ED-2).
 */
export function RoleIndex({ roles }: { roles: RoleRow[] }) {
  return (
    <div className="mt-8 md:mt-10">
      <ol aria-label="AI roles" className="grid xl:grid-cols-2 xl:gap-x-12">
        {roles.map((r, i) => (
          <li key={r.id} className={`border-t xl:last:odd:col-span-2 ${i < 2 ? "border-zinc-950 dark:border-white" : "border-zinc-200 dark:border-zinc-800"} ${i === 1 ? "max-xl:border-zinc-200 dark:max-xl:border-zinc-800" : ""} ${i >= 5 ? "max-md:hidden" : ""}`}>
            <Link href={`/roadmap/${r.id}`} className="group flex min-h-16 items-center gap-4 rounded-2xl py-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700">
              <span aria-hidden="true" className="w-6 shrink-0 font-mono text-sm text-brand-800 tabular-nums dark:text-brand-300">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                {/* Owner, 2026-12-21: every role's name on one line (from 640 px), the dotted leader after it, and the
                    facts on the line under it. Two columns from 1280 px, where the longest name still fits. */}
                <span className="flex min-w-0 items-center gap-3">
                  <span className="font-semibold text-zinc-950 sm:whitespace-nowrap md:text-lg dark:text-white">{r.name}</span>
                  <span aria-hidden="true" className="nb-leader hidden h-px min-w-6 flex-1 sm:block" />
                </span>
                <span className="mt-1 block text-sm leading-6 text-zinc-600 dark:text-zinc-400">
                  <span className="font-mono text-xs text-zinc-700 sm:text-sm dark:text-zinc-300">
                    {r.coding} · {r.lessons}
                  </span>
                  {r.needs && <span className="block">{r.needs}</span>}
                  {/* Re-audit quick fix (2026-12-20), kept in HD-7: every role says its path the same way. From 640 px. */}
                  {r.stages.length > 0 && (
                    <span className="hidden sm:block">
                      From {r.stages[0]} to {r.stages.at(-1)}, in {r.stages.length} {r.stages.length === 1 ? "stage" : "stages"}.
                    </span>
                  )}
                </span>
              </span>
              <svg aria-hidden="true" viewBox="0 0 24 24" className="ml-auto size-5 shrink-0 text-zinc-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-brand-700 dark:group-hover:text-brand-300" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </Link>
          </li>
        ))}
      </ol>
      <div className="border-t border-zinc-200 pt-5 dark:border-zinc-800">
        <Link href="/paths" className="inline-flex min-h-11 items-center gap-1 font-semibold text-brand-800 underline-offset-4 hover:underline md:hidden dark:text-brand-300">
          See all {roles.length} roles <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
