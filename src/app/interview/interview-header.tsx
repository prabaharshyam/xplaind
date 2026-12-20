import Link from "next/link";
import type { ReactNode } from "react";
import { AppPageHeader } from "@/components/app";

const TABS = [
  { id: "questions", href: "/interview", label: "Questions" },
  { id: "patterns", href: "/interview/patterns", label: "Patterns" },
  { id: "design", href: "/interview/design", label: "System design" },
] as const;

/**
 * IP-6 (2026-11-27, owner request): the Interview menu's "Questions" is one place with three tabs, in
 * place of four menu entries. A compact app header: the page's title, one line, and the tabs.
 * UX-28 row 6 (2026-12-16): the shared app header, with the page's other places (daily drill, my interviews) as actions.
 */
export function InterviewHeader({ current, title, lead, actions }: { current: (typeof TABS)[number]["id"]; title: string; lead: string; actions?: ReactNode }) {
  return (
    <header className="mx-auto max-w-page px-4 pt-6 md:px-6 md:pt-8">
      <AppPageHeader label={`interview · ${TABS.find((t) => t.id === current)?.label ?? ""}`} title={title} subtitle={lead} actions={actions} />
      <nav aria-label="Interview questions and guides" className="no-scrollbar max-md:[mask-image:linear-gradient(to_right,black_calc(100%-24px),transparent)] mt-6 flex gap-1 overflow-x-auto border-b border-zinc-200 dark:border-zinc-800">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={t.id === current ? "page" : undefined}
            className={`-mb-px flex min-h-11 shrink-0 items-center border-b-2 px-3 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 ${
              t.id === current ? "border-brand-700 text-brand-800 dark:border-brand-300 dark:text-brand-200" : "border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
