import { useId, type ReactNode } from "react";

/**
 * HD-6 (owner, 2026-12-20: "Have this exact design for the home page", the engineer's notebook, F): the home page reads
 * like a working notebook made by people who explain AI. The page sits in a ruled frame; a teal margin line carries each
 * section's number and short margin notes; product pictures are framed figures on a solid teal block, captioned
 * "fig. n"; a hand-drawn teal line underlines the phrase that matters. Labels are set in Geist Mono, lowercase, like
 * notes in a margin (docs/brand.md, HD-6). Text never animates: figures move by position and angle only.
 */

export const pad = (n: number) => String(n).padStart(2, "0");

type SectionProps = {
  id?: string;
  labelledBy: string;
  /** The section's number in the margin ("01"). */
  n?: number;
  /** The mono label above the heading, lowercase. */
  eyebrow?: ReactNode;
  /** A short note in the margin, from 768 px, with a dashed arrow into the page. */
  note?: { text: string[]; top: string };
  dark?: boolean;
  /** Grid paper behind the section (the hero and the last page). */
  grid?: boolean;
  /** PAY-21: less space above and below, where the next section must start on the first screen (pricing). */
  compact?: boolean;
  className?: string;
  children: ReactNode;
};

/** One page of the notebook: the frame, the margin with its number and note, then the content. */
export function NbSection({ id, labelledBy, n, eyebrow, note, dark, grid, compact, className = "", children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-nb-section
      data-theme={dark ? "dark" : undefined}
      className={`relative scroll-mt-20 overflow-x-clip ${dark ? "nb-grid-dark bg-page-deep text-white" : grid ? "nb-grid" : ""} ${className}`}
    >
      <div
        className={`mx-auto max-w-page border-t md:grid md:grid-cols-[6.5rem_minmax(0,1fr)] md:border-x ${
          dark ? "border-white/10" : "border-zinc-200 dark:border-zinc-800"
        }`}
      >
        <div aria-hidden="true" className={`relative hidden md:block md:border-r-[1.5px] ${dark ? "border-brand-300/25" : "border-brand-400/40 dark:border-brand-300/25"}`}>
          {n !== undefined && (
            <span className="sticky top-28 block pt-24 pl-6">
              <span className={`block font-mono text-base font-medium tabular-nums ${dark ? "text-brand-300" : "text-brand-800 dark:text-brand-300"}`}>{pad(n)}</span>
              <span className={`mt-2 block h-0.5 w-9 ${dark ? "bg-brand-300" : "bg-brand-700 dark:bg-brand-300"}`} />
            </span>
          )}
          {note && <MarginNote text={note.text} top={note.top} dark={dark} />}
        </div>
        <div className={`min-w-0 px-4 md:px-12 ${compact ? "py-8 md:py-12" : "py-10 md:py-24"}`}>
          {eyebrow && (
            <p className={`font-mono text-sm ${dark ? "text-brand-300" : "text-brand-800 dark:text-brand-300"}`}>
              {n !== undefined && <span className="md:hidden">{pad(n)} · </span>}
              {eyebrow}
            </p>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

/** The curve every notebook arrow follows; .nb-arrow-head in globals.css rides the same path, so keep the two in step. */
const ARROW = "M2 8 C 52 8, 60 62, 112 62";

/**
 * A dashed arrow drawn in a 120 × 70 px box (decoration). Owner, 2026-12-21: it grows along its curve as it scrolls in,
 * and its head rides the tip of the line the whole way, so the head is never loose. The hero's arrow draws with the
 * page's first scroll; the others draw as they come into view. Without scroll timelines, or with reduced motion, it
 * shows whole.
 */
export function DrawnArrow({ hero, className = "" }: { hero?: boolean; className?: string }) {
  const mask = `nb-arrow-${useId().replace(/[^\w-]/g, "")}`;
  return (
    <span aria-hidden="true" className={`nb-arrow pointer-events-none absolute block h-[70px] w-[120px] ${hero ? "nb-arrow-hero" : ""} ${className}`}>
      <svg viewBox="0 0 120 70" className="absolute inset-0 size-full overflow-visible" fill="none">
        <mask id={mask} maskUnits="userSpaceOnUse" x="-10" y="-10" width="140" height="90">
          <path className="nb-arrow-line" d={ARROW} stroke="white" strokeWidth="6" pathLength={1} strokeDasharray="1 1" />
        </mask>
        <path d={ARROW} stroke="currentColor" strokeWidth="1.4" strokeDasharray="4 4" mask={`url(#${mask})`} />
      </svg>
      <svg viewBox="0 0 12 14" className="nb-arrow-head absolute top-0 left-0 h-3.5 w-3" fill="none">
        <path d="M2 1 L11 7 L2 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/** A note in the margin with a dashed arrow that reaches into the page (decoration). */
export function MarginNote({ text, top, dark }: { text: string[]; top: string; dark?: boolean }) {
  return (
    <span className="absolute left-5 hidden md:block" style={{ top }}>
      <span className={`block font-mono text-xs leading-4 ${dark ? "text-brand-300" : "text-brand-800 dark:text-brand-300"}`}>
        {text.map((t) => (
          <span key={t} className="block">
            {t}
          </span>
        ))}
      </span>
      {/* The 120 × 70 drawing shown at 60%, where the old 72 px wide arrow sat. */}
      <span className={`absolute top-[18px] left-12 block h-[42px] w-[72px] ${dark ? "text-brand-300" : "text-brand-700 dark:text-brand-300"}`}>
        <DrawnArrow className="top-0 left-0 origin-top-left scale-[0.6]" />
      </span>
    </span>
  );
}

/**
 * A figure's number at each width: phones and tablets leave out some of the home page's figures, and the count never
 * skips (VC-2). `below` is under 768 px, `md` under 1024 px, `lg` from there.
 */
export function FigNo({ below, md, lg }: { below: number; md: number; lg: number }) {
  return (
    <>
      fig. <span className="md:hidden">{below}</span>
      <span className="max-md:hidden lg:hidden">{md}</span>
      <span className="max-lg:hidden">{lg}</span>
    </>
  );
}

/**
 * A framed figure: a white plate with a dark hairline, sitting on a solid teal block, captioned "fig. n". On hover the
 * plate lifts off its block and tilts toward the pointer (MO-3); it settles from a slight 3D angle as it scrolls in.
 */
export function Figure({
  caption,
  children,
  dark,
  className = "",
  land,
}: {
  caption?: ReactNode;
  children: ReactNode;
  dark?: boolean;
  className?: string;
  /** The hero's figure: it lands on the page at load instead of settling on scroll. */
  land?: boolean;
}) {
  return (
    <figure className={`nb-persp ${className}`}>
      <div data-tilt="4" className={`nb-fig relative isolate ${land ? "nb-land" : "nb-rise"} rounded-2xl`}>
        <span aria-hidden="true" className={`nb-fig-block absolute inset-0 -z-10 rounded-2xl ${dark ? "bg-brand-500" : "bg-brand-700 dark:bg-brand-400/70"}`} />
        <div
          className={`nb-plate relative overflow-hidden rounded-2xl ring-[1.5px] ${
            dark ? "bg-page-deep text-white ring-white/20" : "bg-white text-zinc-950 ring-zinc-950 dark:bg-zinc-900 dark:text-white dark:ring-zinc-500"
          }`}
        >
          {children}
        </div>
      </div>
      {caption && <figcaption className={`mt-6 font-mono text-xs md:mt-7 ${dark ? "text-brand-200" : "text-zinc-600 dark:text-zinc-400"}`}>{caption}</figcaption>}
    </figure>
  );
}

/** The hand-drawn teal line under a short phrase. It draws in once (at load in the hero, on scroll elsewhere). */
export function Mark({ children, hero }: { children: ReactNode; hero?: boolean }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className={`nb-mark ${hero ? "nb-mark-hero" : ""} absolute inset-x-0 -bottom-[0.24em] h-[0.2em] w-full overflow-visible text-brand-400`} fill="none">
        <path d="M1 6 C 30 1, 60 9.5, 99 3" stroke="currentColor" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </span>
  );
}

/** HD-7: a page's lowercase mono note with the margin's short teal rule, set above a title on pages without a banner. */
export function NbLabel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`flex items-center gap-3 font-mono text-xs text-brand-800 lowercase dark:text-brand-300 ${className}`}>
      <span aria-hidden="true" className="nb-rule shrink-0" />
      {children}
    </p>
  );
}
