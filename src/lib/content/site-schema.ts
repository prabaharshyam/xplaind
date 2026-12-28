// CP-1, CM-1, OP-1 and CL-1 (2026-12-28, site audit): the small one-file sets under content/site.
import { z } from "zod";

const Text = z.string().trim().min(1);
const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const Day = z.iso.date();
const review = { drafted_with_ai: z.boolean(), reviewed_by: Text, reviewed_on: Day };

/** CP-1: each role's three flagship capstones, and the acceptance lines each project must meet. */
export const Capstones = z.strictObject({
  ...review,
  roles: z.record(Slug, z.array(Slug).length(3)),
  acceptance: z.record(Slug, z.array(Text.max(160)).min(4).max(6)),
});
export type Capstones = z.infer<typeof Capstones>;

/** CM-1: one honest comparison. Every fact about the other side was read on its own pages, on checked_on. */
export const Comparison = z.strictObject({
  id: Slug,
  other: Text.max(40),
  kind: Text.max(40),
  checked_on: Day,
  verdict: Text.max(260),
  choose_other: z.array(Text.max(140)).min(2).max(4),
  choose_us: z.array(Text.max(140)).min(2).max(4),
  together: Text.max(200),
  rows: z.array(z.strictObject({ point: Text.max(40), us: Text.max(180), other: Text.max(180) })).min(4).max(10),
  sources: z.array(z.url()),
});
export type Comparison = z.infer<typeof Comparison>;
export const Comparisons = z.strictObject({ ...review, pages: z.array(Comparison).min(1) });

/** OP-1: a made-up, labelled resume before and after its review. */
export const ResumeSample = z.strictObject({
  ...review,
  person: Text.max(120),
  target: Text.max(60),
  score_before: z.number().int().min(0).max(100),
  score_after: z.number().int().min(0).max(100),
  missing_keywords: z.array(Text.max(40)).min(1).max(8),
  summary_before: Text.max(300),
  summary_after: Text.max(300),
  lines: z.array(z.strictObject({ before: Text.max(200), after: Text.max(240), why: Text.max(200) })).min(3).max(6),
});
export type ResumeSample = z.infer<typeof ResumeSample>;

/** CL-1: the public changelog, newest first. */
export const Changelog = z.strictObject({
  entries: z
    .array(z.strictObject({ on: Day, title: Text.max(90), changes: z.array(Text.max(220)).min(1).max(8) }))
    .min(1)
    .refine((e) => e.every((x, i) => i === 0 || e[i - 1].on >= x.on), "newest first"),
});
export type Changelog = z.infer<typeof Changelog>;

export type SiteContent = { capstones: Capstones | null; comparisons: z.infer<typeof Comparisons> | null; resumeSample: ResumeSample | null; changelog: Changelog | null };
export const SITE_FILES = {
  capstones: { file: "site/capstones.yaml", schema: Capstones },
  comparisons: { file: "site/compare.yaml", schema: Comparisons },
  resumeSample: { file: "site/resume-sample.yaml", schema: ResumeSample },
  changelog: { file: "site/changelog.yaml", schema: Changelog },
} as const;
