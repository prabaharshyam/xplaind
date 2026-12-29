import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import { JsonLd } from "@/components/json-ld";
import { Figure, Mark } from "@/components/notebook";
import { ParticleScene } from "@/components/three/particle-scene";
import { type ParticleShape, THEME_SHAPE } from "@/components/three/particle-shapes";
import { breadcrumbGraph } from "@/lib/breadcrumbs";
import { type IconName, type ThemeId, particleColorsOf, themeOf } from "@/lib/themes";

/**
 * A page's banner: picture, title and one line on what the page is for. "compact" (the default)
 * suits pages people come to for their content, such as the library, lists and guides; "full" is for
 * hub pages and is taller. Neither shows the sculpture on phones, so the content starts on the first screen.
 *
 * HD-7 (owner, 2026-12-21: "implement this design for the entire app, end to end"): every banner is a page of the
 * engineer's notebook, like the home page (HD-6): grid paper inside the ruled frame, the page's icon at the top of the
 * teal margin line, crumbs and the eyebrow as lowercase mono notes, and the sculpture as a framed figure on its teal
 * block with a "fig." caption. Signed in, globals.css folds it into the compact app header as before.
 */
export function PageHero({
  theme,
  size = "compact",
  icon,
  shape,
  eyebrow,
  title,
  mark,
  lead,
  crumbs = [],
  children,
  demo,
}: {
  theme: ThemeId;
  /** Kept for callers; the road panel needs only the theme. */
  seed?: string;
  icon?: IconName;
  /** The particle sculpture that stands for this page; defaults to the theme's. */
  shape?: ParticleShape;
  eyebrow?: string;
  title: string;
  /** HD-7: the words of the title that get the hand-drawn teal line (they must appear in the title). */
  mark?: string;
  lead?: ReactNode;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
  size?: "compact" | "full";
  /** UX-14: a tool page shows the tool working in a product frame instead of the particle sculpture. */
  demo?: ReactNode;
}) {
  const full = size === "full";
  const pageIcon = icon ?? themeOf(theme).icon;
  const at = mark ? title.indexOf(mark) : -1;
  return (
    <header className="page-hero nb-grid relative overflow-x-clip border-b border-zinc-200 dark:border-zinc-800">
      {/* CR-2: the crumbs shown below, for search engines. */}
      {crumbs.length > 0 && <JsonLd data={breadcrumbGraph(crumbs, title)} />}
      <div className="page-hero-frame mx-auto max-w-page md:grid md:grid-cols-[6.5rem_minmax(0,1fr)] md:border-x md:border-zinc-200 dark:md:border-zinc-800">
        <div aria-hidden="true" className="page-hero-margin hidden md:block md:border-r-[1.5px] md:border-brand-400/40 dark:md:border-brand-300/25">
          <span className={`block pl-6 text-brand-800 dark:text-brand-300 ${full ? "pt-14" : "pt-10"}`}>
            <Icon name={pageIcon} size={22} />
            <span className="mt-2 block h-0.5 w-9 bg-brand-700 dark:bg-brand-300" />
          </span>
        </div>
        <div className={`page-hero-body flex min-w-0 flex-col gap-4 px-4 md:flex-row md:items-center md:gap-10 md:px-12 ${full ? "py-9 md:py-16" : "py-7 md:py-11"}`}>
          <div className="min-w-0 flex-1">
            {crumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="page-hero-crumbs mb-3 font-mono text-xs text-zinc-600 lowercase dark:text-zinc-400">
                {crumbs.map((c, i) => (
                  <span key={c.href}>
                    {i > 0 && <span aria-hidden="true"> / </span>}
                    <Link href={c.href} className="underline decoration-zinc-300 underline-offset-4 hover:text-zinc-900 hover:decoration-brand-700 dark:decoration-zinc-600 dark:hover:text-white">
                      {c.label}
                    </Link>
                  </span>
                ))}
              </nav>
            )}
            {/* Signed in, the banner folds into an app header: the margin's teal rule moves above the title (globals.css). */}
            <span aria-hidden="true" className="page-hero-apprule nb-rule mb-3" />
            {eyebrow && <p className="page-hero-eyebrow font-mono text-sm text-brand-800 lowercase dark:text-brand-300">{eyebrow}</p>}
            <h1
              data-hero-title
              className={`mt-2 font-semibold tracking-[-0.035em] text-balance text-zinc-950 dark:text-white ${full ? "text-4xl leading-[1.05] md:text-6xl" : "text-3xl leading-tight md:text-h1 md:leading-[1.08]"}`}
            >
              {at >= 0 && mark ? (
                <>
                  {title.slice(0, at)}
                  <Mark hero>{mark}</Mark>
                  {title.slice(at + mark.length)}
                </>
              ) : (
                title
              )}
            </h1>
            {lead && <div className={`page-hero-lead mt-4 max-w-2xl text-zinc-700 dark:text-zinc-300 ${full ? "text-lg leading-8" : "text-base leading-7 md:text-lg md:leading-8"}`}>{lead}</div>}
            {children && <div className={`page-hero-extra ${full ? "mt-6" : "mt-5"}`}>{children}</div>}
          </div>
          {/* MO-8: the page's own particle sculpture, in its theme's colours, or (UX-14) the tool shown working.
              UX-10: neither on a phone, where they only pushed the content down. HD-7: the sculpture is a framed figure. */}
          {demo ? (
            <Figure caption={`fig. 1  ${(eyebrow ?? title).toLowerCase()}`} className="page-hero-art w-[20rem] shrink-0 max-md:hidden lg:w-[24rem]">
              {demo}
            </Figure>
          ) : (
            <Figure caption={`fig. 1  ${(eyebrow ?? title).toLowerCase()}`} className={`page-hero-art shrink-0 max-md:hidden ${full ? "w-[22rem] lg:w-[26rem]" : "w-[18rem] lg:w-[20rem]"}`}>
              <div className="lx-hero-art [perspective:1000px]">
                <ParticleScene shape={shape ?? THEME_SHAPE[theme]} colors={particleColorsOf(theme)} icon={pageIcon} className={full ? "h-56 w-full md:h-64" : "h-44 w-full"} />
              </div>
            </Figure>
          )}
        </div>
      </div>
    </header>
  );
}
