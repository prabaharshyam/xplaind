import Link from "next/link";
import type { ReactNode } from "react";
import { ParticleScene } from "@/components/three/particle-scene";
import { type ParticleShape, THEME_SHAPE } from "@/components/three/particle-shapes";
import { type IconName, type ThemeId, particleColorsOf, themeOf } from "@/lib/themes";

/**
 * A page's banner: picture, title and one line on what the page is for. "compact" (the default)
 * suits pages people come to for their content, such as the library, lists and guides; "full" is for
 * hub pages and is taller. Neither shows the sculpture on phones, so the content starts on the first screen.
 */
export function PageHero({
  theme,
  size = "compact",
  icon,
  shape,
  eyebrow,
  title,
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
  lead?: ReactNode;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
  size?: "compact" | "full";
  /** UX-14: a tool page shows the tool working in a product frame instead of the particle sculpture. */
  demo?: ReactNode;
}) {
  const full = size === "full";
  return (
    <header className="page-hero relative overflow-clip border-b border-zinc-200 bg-[var(--hero)] dark:border-zinc-800 dark:bg-zinc-950">
      <div className={`mx-auto flex max-w-page flex-col px-4 md:flex-row md:items-center md:gap-10 md:px-6 ${full ? "gap-4 py-8 md:py-12" : "gap-4 py-6 md:py-8"}`}>
        <div className="min-w-0 flex-1">
          {crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="page-hero-crumbs mb-3 text-sm text-zinc-600 dark:text-zinc-400">
              {crumbs.map((c, i) => (
                <span key={c.href}>
                  {i > 0 && " / "}
                  <Link href={c.href} className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-white">
                    {c.label}
                  </Link>
                </span>
              ))}
            </nav>
          )}
          {eyebrow && <p className="page-hero-eyebrow text-sm font-semibold text-brand-800 dark:text-brand-300">{eyebrow}</p>}
          <h1 data-hero-title className="mt-1 text-3xl leading-tight font-semibold tracking-tight text-balance md:text-[2.75rem] md:leading-[1.1]">{title}</h1>
          {lead && <div className={`page-hero-lead mt-3 max-w-2xl text-zinc-700 dark:text-zinc-300 ${full ? "text-lg leading-8" : "text-base leading-7 md:text-lg md:leading-8"}`}>{lead}</div>}
          {children && <div className={`page-hero-extra ${full ? "mt-5" : "mt-4"}`}>{children}</div>}
        </div>
        {/* MO-8: the page's own particle sculpture, in its theme's colours, or (UX-14) the tool shown working.
            UX-10: neither on a phone, where they only pushed the content down. */}
        {demo ? (
          <div className="page-hero-art w-[20rem] shrink-0 max-md:hidden lg:w-[24rem]">{demo}</div>
        ) : (
          <div className="page-hero-art lx-hero-art shrink-0 [perspective:1000px] max-md:hidden">
            <ParticleScene shape={shape ?? THEME_SHAPE[theme]} colors={particleColorsOf(theme)} icon={icon ?? themeOf(theme).icon} className={full ? "h-44 w-full md:h-72 md:w-[26rem]" : "h-52 w-80"} />
          </div>
        )}
      </div>
    </header>
  );
}
