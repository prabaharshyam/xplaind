import { showsPro } from "@/lib/lesson-access";

/**
 * PAY-23: marks a lesson that comes with a Pro pass, in every list of lessons. Quiet on purpose: a learner with a pass
 * sees the same lists. Nothing shows while passes are not on sale. (Brass stays for the live offer, PAY-22.)
 */
export function ProTag({ id, level, className = "" }: { id: string; level: string | null | undefined; className?: string }) {
  if (!showsPro(id, level)) return null;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full bg-brand-50 px-2 py-0.5 align-middle font-sans text-xs leading-4 font-semibold text-brand-900 normal-case ring-1 ring-brand-200 dark:bg-brand-950 dark:text-brand-200 dark:ring-brand-800 ${className}`}>
      Pro
    </span>
  );
}
