import type { ReactNode } from "react";

/**
 * HD-5 (owner, 2026-12-20: "Build the career line"): the home page is one line from the job you have to the AI job
 * you want. Every section after the hero sits on a thick teal rail down the left edge of the page; each section's
 * eyebrow is a station on it. On the dark Zarina band the rail turns sea glass; it ends at the brass "Your AI job"
 * station in the final call. The rail is decoration (aria-hidden); the eyebrows carry the words.
 */

type Rail = "full" | "start" | "end";

const RAIL: Record<Rail, string> = {
  full: "inset-y-0",
  // The first section's rail starts at its first station; the last one's stops at the brass station.
  start: "top-[3.75rem] bottom-0 md:top-[5.75rem]",
  end: "top-0 h-[3.75rem] md:h-[5.75rem]",
};

export function LineSection({
  id,
  labelledBy,
  rail = "full",
  dark = false,
  className = "",
  children,
}: {
  id?: string;
  labelledBy: string;
  rail?: Rail;
  /** The one dark band: the rail turns sea glass and the section's dark styles turn on. */
  dark?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-theme={dark ? "dark" : undefined}
      className={`cl-stop relative scroll-mt-20 py-12 md:py-20 ${dark ? "bg-page-deep text-white" : ""} ${className}`}
    >
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 ${RAIL[rail]}`}>
        <div className="mx-auto h-full max-w-page px-4 md:px-6">
          <span data-rail className={`relative block h-full w-1 overflow-hidden md:w-[5px] ${dark ? "bg-brand-300" : "bg-brand-700 dark:bg-brand-300"}`}>
            {/* HD-5: a soft light travels down the rail as the section scrolls past (scroll-driven, where browsers support it). */}
            <span className={`cl-rail-light absolute inset-x-0 h-32 bg-linear-to-b from-transparent to-transparent ${dark ? "via-white" : "via-brand-200 dark:via-white"}`} />
          </span>
        </div>
      </div>
      <div className="relative mx-auto max-w-page px-4 md:px-6">
        <div className="pl-7 md:pl-14">{children}</div>
      </div>
    </section>
  );
}

/** A section's station: a ring on the rail and the eyebrow beside it ("Stop 2 · Lessons"). */
export function Stop({ n, label, end = false, deep = false }: { n?: number; label: string; end?: boolean; /** On the dark band. */ deep?: boolean }) {
  return (
    <p className="relative flex min-h-6 items-center text-sm font-semibold text-brand-700 dark:text-brand-300">
      <span
        aria-hidden="true"
        className={`absolute top-1/2 left-[calc(-1.75rem+2px)] -translate-x-1/2 -translate-y-1/2 rounded-full md:left-[calc(-3.5rem+2.5px)] ${
          end
            ? "size-6 border-[5px] border-brass-300 bg-background md:size-7"
            : `size-4 border-4 md:size-5 ${deep ? "border-brand-300 bg-page-deep" : "border-brand-700 bg-background dark:border-brand-300"}`
        }`}
      />
      {n ? `Stop ${n} · ${label}` : label}
    </p>
  );
}
