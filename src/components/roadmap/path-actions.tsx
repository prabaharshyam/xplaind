"use client";

import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { useAttempt, useCurrentPathId, useProgress } from "@/lib/browser/hooks";
import { setPath } from "@/lib/browser/progress-store";
import { testHref } from "@/lib/paths";
import { headerLink } from "./styles";

/**
 * UX-28: the roadmap header's small actions for this path: the level test (paths with one) and "Make this my path",
 * which turns into a quiet "This is your path" once chosen. Before, these sat in a box of their own.
 */
export function PathActions({ pathId, ladder, known }: { pathId: string; ladder: boolean; known: string[] }) {
  const progress = useProgress();
  const { attempt } = useAttempt();
  const current = useCurrentPathId(known);
  const mine = current === pathId && progress.path === pathId;
  // Only this role's own check counts: after a check for one role, the others still say "Find my level".
  const tested = attempt?.goal === pathId;
  return (
    <>
      {ladder && (
        <Link href={testHref(pathId)} className={headerLink}>
          {tested ? "Retake the level test" : "Find my level"}
        </Link>
      )}
      {mine ? (
        <span className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950">
            <Icon name="tick" size={12} />
          </span>
          This is your path
        </span>
      ) : (
        <button type="button" className={headerLink} onClick={() => setPath(pathId)}>
          <Icon name="target" size={16} /> Make this my path
        </button>
      )}
    </>
  );
}
