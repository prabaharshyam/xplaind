import type { ReactNode } from "react";

/**
 * A11Y-2: a calm placeholder while a part of the page loads, shaped like what is coming, so the
 * page never looks broken. Screen readers hear the label; the shimmer stops under reduced motion.
 */
export function Skeleton({ label, rows = 3, className = "" }: { label: string; rows?: number; className?: string }) {
  return (
    <div role="status" className={`flex flex-col gap-3 ${className}`}>
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="h-7 w-2/5 rounded-full bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-800" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} aria-hidden="true" className="h-20 rounded-2xl bg-zinc-100 motion-safe:animate-pulse dark:bg-zinc-900" />
      ))}
    </div>
  );
}

/** AQ-5: the pieces of a page-shaped placeholder (loading.tsx). Bars stand for text, blocks for cards and media. */
export function Bar({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`rounded-full bg-zinc-200 motion-safe:animate-pulse dark:bg-zinc-800 ${className}`} />;
}

export function Block({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`bg-zinc-100 motion-safe:animate-pulse dark:bg-zinc-900 ${className}`} />;
}

/**
 * AQ-5: a whole page's placeholder, shown by a route's loading.tsx while the page arrives after a tap.
 * Shaped like the page, in the page's own frame, so nothing jumps when the content swaps in.
 */
export function PagePlaceholder({ label, className, children }: { label: string; className: string; children: ReactNode }) {
  return (
    <div role="status" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
