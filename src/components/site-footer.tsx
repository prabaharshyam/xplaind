import { AdChoiceButton } from "@/components/ad-consent";
import { adTagsOn } from "@/lib/ads";
import Link from "next/link";
import { BUSINESS } from "@/lib/business";
import { PRO_LINK } from "@/lib/nav";
import { pad } from "@/components/notebook";
import { pressItem } from "@/components/ui";

// FT-2 (2026-11-27, owner: the footer holds the site's information with a great design). AQ-3 (2026-12-19, owner:
// "Yes, build AQ-3"): four written-out columns of about 22 links, not one per menu group plus extras (about 35). The pages
// that left (practice cards, the daily drill, videos, glossary, courses, books, colleges, the AI Studio tools and more)
// stay live and are listed on /explore, in search and in the sitemap. On phones each column folds into a row (FT-1).
type FooterLink = { href: string; label: string };
type Col = { title: string; links: FooterLink[] };
export const FOOTER_COLUMNS: Col[] = [
  {
    title: "Learn",
    links: [
      { href: "/switch", label: "Switch to AI" },
      { href: "/paths", label: "All roadmaps" },
      // SE-22: the three roadmaps people search for most, one link from every page.
      { href: "/roadmap/ai-engineer", label: "AI Engineer roadmap" },
      { href: "/roadmap/forward-deployed-engineer", label: "FDE roadmap" },
      { href: "/roadmap/genai-engineer", label: "Gen AI roadmap" },
      { href: "/library", label: "Library" },
      { href: "/xplorables", label: "Xplorables" },
      { href: "/projects", label: "Projects" },
    ],
  },
  {
    title: "Interview",
    links: [
      { href: "/interview/simulator", label: "Mock interview" },
      { href: "/interview/sample-report", label: "Sample report" },
      { href: "/ai/resume", label: "Resume review" },
      { href: "/interview", label: "Question bank" },
      { href: "/interview/prep", label: "Prep plan" },
    ],
  },
  {
    title: "Career",
    links: [
      { href: "/jobs", label: "Jobs and salaries" },
      { href: "/certifications", label: "Certifications" },
      { href: "/sprint", label: "Proof Sprint" },
      { href: "/blog", label: "Blog" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/about#founder", label: "Meet the founder" },
      { href: "/stories", label: "Learner stories" },
      { href: PRO_LINK.href, label: PRO_LINK.label },
      { href: "/contact", label: "Contact" },
    ],
  },
];
/** AQ-3: the small links on the bottom row, beside the copyright. */
export const FOOTER_SMALL: FooterLink[] = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refunds", label: "Refunds" },
  { href: "/how-we-rank", label: "How we rank" },
  { href: "/disclosure", label: "Affiliate disclosure" },
  { href: "/compare", label: "How we compare" },
  { href: "/changelog", label: "What's new" },
  { href: "/explore", label: "All pages" },
];

// AQ-5: a link darkens while pressed (the -mx-1 px-1 gives the wash room without moving the text).
const link = `xp-arrow-link -mx-1 inline-flex min-h-11 items-center rounded px-1 text-zinc-600 underline-offset-4 hover:text-zinc-950 hover:underline dark:text-zinc-400 dark:hover:text-white sm:min-h-0 sm:py-1.5 ${pressItem}`;
// HD-4 follow-up (17 Dec): sentence-case group names, not small tracked capitals. HD-7: numbered lowercase mono notes,
// like the home page's section labels.
const heading = "flex items-baseline gap-2 font-mono text-sm text-brand-800 lowercase dark:text-brand-300";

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
 * The site footer. FT-4 (2026-11-29, owner): the sections fold into rows on a phone. AQ-3: four columns, then the
 * copyright on the left and the policies, "All pages" and the contact email as small links on the right.
 */
export function SiteFooter() {
  return (
    // HD-7: the notebook's last page: grid paper in the ruled frame, the wordmark in the margin, numbered columns.
    <footer className="site-footer nb-grid relative mt-16 border-t border-zinc-950 bg-background text-sm dark:border-white/20">
      <div className="mx-auto max-w-page md:grid md:grid-cols-[6.5rem_minmax(0,1fr)] md:border-x md:border-zinc-200 dark:md:border-zinc-800">
        <div aria-hidden="true" className="hidden md:block md:border-r-[1.5px] md:border-brand-400/40 dark:md:border-brand-300/25">
          <span className="block pt-12 pl-6 font-mono text-xs leading-4 text-brand-800 dark:text-brand-300">
            <span className="block">index</span>
            <span className="mt-2 block h-0.5 w-9 bg-brand-700 dark:bg-brand-300" />
          </span>
        </div>
        <div className="min-w-0 px-4 pt-8 pb-5 md:px-12 md:pt-12">
        <nav aria-label="Footer" className="dark:border-white/10">
          {/* Larger screens: every column open. */}
          <div className="hidden gap-x-6 gap-y-10 sm:grid sm:grid-cols-2 lg:grid-cols-4">
            {FOOTER_COLUMNS.map((col, i) => (
              <div key={col.title}>
                <h2 className={heading}>
                  <span aria-hidden="true" className="tabular-nums">{pad(i + 1)}</span>
                  {col.title}
                </h2>
                <div className="mt-3 border-t border-zinc-950 pt-2 dark:border-white">
                  <Links col={col} />
                </div>
              </div>
            ))}
          </div>
          {/* Phones: one row per column, opened on tap. Works without JavaScript. */}
          <div className="-mt-2 divide-y divide-zinc-300/70 sm:hidden dark:divide-white/10">
            {FOOTER_COLUMNS.map((col, i) => (
              <details key={col.title} className="group">
                <summary className={`-mx-2 flex min-h-12 cursor-pointer list-none items-center justify-between rounded-2xl px-2 [&::-webkit-details-marker]:hidden ${pressItem}`}>
                  <h2 className={heading}>
                    <span aria-hidden="true" className="tabular-nums">{pad(i + 1)}</span>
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


        <div className="mt-6 flex flex-col gap-1 border-t border-zinc-300/70 pt-4 font-mono text-xs text-zinc-700 lg:flex-row lg:items-center lg:justify-between lg:gap-6 md:mt-10 dark:border-white/10 dark:text-zinc-300">
          <p className="inline-flex min-h-11 items-center">© Xplaind, a brand of {BUSINESS.legalName}</p>
          {/* The list's -mx-1 gives each link's pressed wash room without the links' own negative margins pushing past the edge. */}
          <ul className="-mx-1 flex flex-wrap items-center gap-x-2">
            {FOOTER_SMALL.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className={`inline-flex min-h-11 items-center rounded px-1 underline-offset-4 hover:underline ${pressItem}`}>
                  {l.label}
                </Link>
              </li>
            ))}
            {adTagsOn() && (
              <li>
                <AdChoiceButton className={`inline-flex min-h-11 items-center rounded px-1 underline-offset-4 hover:underline ${pressItem}`} />
              </li>
            )}
            <li>
              <a href={`mailto:${BUSINESS.email}`} className={`inline-flex min-h-11 items-center rounded px-1 underline-offset-4 hover:underline ${pressItem} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}>
                {BUSINESS.email}
              </a>
            </li>
          </ul>
        </div>
        </div>
      </div>
    </footer>
  );
}
