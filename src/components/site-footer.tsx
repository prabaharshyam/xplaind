import Link from "next/link";
import { BUSINESS } from "@/lib/business";
import { NAV_GROUPS, PRO_LINK } from "@/lib/nav";
import { pressItem } from "@/components/ui";

// FT-2 (2026-11-27, owner: "I want it to be like earlier, with all the information about the site, with all the
// Menu options, but with a great design"). The four menu groups come from the menu itself (NAV_GROUPS), so the
// footer and the menu can never drift apart; Resources and Company hold the rest of the site. On phones each column
// folds into a row that opens, so the footer stays short there (FT-1's reason).
type Col = { title: string; dot: string; links: { href: string; label: string }[] };
/** UX-13: each column carries a dot in its menu colour. */
const DOT: Record<string, string> = { learn: "bg-brand-600", interview: "bg-rose-500", career: "bg-amber-500", ai: "bg-sky-500" };
const COLUMNS: Col[] = [
  ...NAV_GROUPS.map((g) => ({
    title: g.label,
    dot: DOT[g.id] ?? "bg-brand-600",
    links: [
      ...g.items.map((i) => ({ href: i.href, label: i.label })),
      ...(g.id === "interview" ? [{ href: "/practice", label: "Practice cards" }, { href: "/interview/drill", label: "Daily drill" }, { href: "/interview/reports", label: "My interviews" }] : []),
      ...(g.id === "learn" ? [{ href: "/videos", label: "Videos" }, { href: "/glossary", label: "Glossary" }, { href: "/papers", label: "Papers and free books" }] : []),
    ],
  })),
  {
    title: "Resources",
    dot: "bg-emerald-500",
    links: [
      { href: "/resources", label: "Courses" },
      { href: "/books", label: "Books" },
      { href: "/blog", label: "Blog" },
      { href: "/how-we-rank", label: "How we rank" },
      { href: "/disclosure", label: "Affiliate disclosure" },
    ],
  },
  {
    title: "Company",
    dot: "bg-zinc-400",
    links: [
      { href: "/about", label: "About" },
      { href: "/about#founder", label: "Meet the founder" },
      { href: "/stories", label: "Learner stories" },
      { href: "/colleges", label: "For colleges" },
      { href: PRO_LINK.href, label: PRO_LINK.label },
      { href: "/contact", label: "Contact" },
      { href: "/explore", label: "All pages" },
    ],
  },
];

// AQ-5: a link darkens while pressed (the -mx-1 px-1 gives the wash room without moving the text).
const link = `xp-arrow-link -mx-1 inline-flex min-h-11 items-center rounded px-1 text-zinc-600 underline-offset-4 hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-white sm:min-h-0 sm:py-1.5 ${pressItem}`;
// HD-4 follow-up (17 Dec): sentence-case group names, not small tracked capitals.
const heading = "flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100";

function Links({ col }: { col: Col }) {
  return (
    <ul>
      {col.links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} className={link}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The site footer. FT-4 (2026-11-29, owner): the six menu sections stay, folding into rows on a phone; the policies and
 * company pages are on Contact and Terms (PolicyLinks). Below them, the copyright and the contact email, nothing else.
 */
export function SiteFooter() {
  return (
    <footer className="site-footer relative mt-16 border-t border-zinc-200 bg-[var(--hero)] text-sm dark:border-white/10 dark:bg-[#071a1d]">
      <div className="mx-auto max-w-page px-4 pt-8 pb-5 md:px-6 md:pt-12">
        <nav aria-label="Footer" className="dark:border-white/10">
          {/* Larger screens: every column open. */}
          <div className="hidden gap-x-6 gap-y-10 sm:grid sm:grid-cols-3 lg:grid-cols-6">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className={heading}>
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${col.dot}`} />
                  {col.title}
                </h2>
                <div className="mt-3">
                  <Links col={col} />
                </div>
              </div>
            ))}
          </div>
          {/* Phones: one row per column, opened on tap. Works without JavaScript. */}
          <div className="-mt-2 divide-y divide-zinc-300/70 sm:hidden dark:divide-white/10">
            {COLUMNS.map((col) => (
              <details key={col.title} className="group">
                <summary className={`-mx-2 flex min-h-12 cursor-pointer list-none items-center justify-between rounded-2xl px-2 [&::-webkit-details-marker]:hidden ${pressItem}`}>
                  <h2 className={heading}>
                    <span aria-hidden="true" className={`size-1.5 rounded-full ${col.dot}`} />
                    {col.title}
                  </h2>
                  <span aria-hidden="true" className="text-lg text-zinc-500 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <div className="pb-3">
                  <Links col={col} />
                </div>
              </details>
            ))}
          </div>
        </nav>


        <div className="mt-6 flex flex-col gap-1 border-t border-zinc-300/70 pt-4 text-zinc-700 sm:flex-row sm:items-center sm:justify-between md:mt-10 dark:border-white/10 dark:text-zinc-300">
          <p className="inline-flex min-h-11 items-center">© Xplaind, a brand of {BUSINESS.legalName}</p>
          <a href={`mailto:${BUSINESS.email}`} className={`-mx-1 inline-flex min-h-11 items-center rounded px-1 underline-offset-4 hover:underline ${pressItem} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}>
            {BUSINESS.email}
          </a>
        </div>
      </div>
    </footer>
  );
}
