import type { IconName } from "@/lib/themes";

/** IP-1: how each pattern category is named and drawn. */
export const CATEGORY: Record<string, { label: string; lead: string; icon: IconName }> = {
  retrieval: { label: "Retrieval and RAG", lead: "Find the right text and answer from it.", icon: "search" },
  agents: { label: "Agents", lead: "Models that take steps and use tools, safely.", icon: "bolt" },
  evals: { label: "Evaluation", lead: "Prove it works, and keep it working.", icon: "check" },
  serving: { label: "Serving and cost", lead: "Fast, reliable and affordable in production.", icon: "flow" },
  safety: { label: "Safety", lead: "Limit what can go wrong.", icon: "shield" },
};

const LEVEL_TONE = {
  B: "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  I: "bg-sky-50 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200",
  P: "bg-brand-50 text-brand-800 dark:bg-brand-950/60 dark:text-brand-200",
} as const;

/** UX-28 row 6: a question's level as a small tag, one tint per band (beginner, intermediate, pro). */
export const levelTag = (level: string): string =>
  `inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${LEVEL_TONE[level[0] as keyof typeof LEVEL_TONE] ?? "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"}`;
