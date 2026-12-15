// SP-4, SP-5, SP-7: what a learner sends during a Proof Sprint, checked the same way on the client and the
// server, and what the public proof page may show. Pure: no database or UI imports.
import { z } from "zod";

const Https = z
  .string()
  .trim()
  .max(500)
  .regex(/^https:\/\/[^\s]+$/, "Use a full https:// link");

export const SprintNumber = z.strictObject({
  label: z.string().trim().min(2).max(40),
  value: z.string().trim().min(1).max(24),
});
export type SprintNumber = z.infer<typeof SprintNumber>;

export const JoinInput = z.strictObject({
  field: z.string().trim().min(1).max(40),
  projectId: z.string().trim().min(1).max(80),
  /** SP-8: the learner ticked "Email me each Monday during the sprint". */
  emails: z.boolean().default(false),
});

/** The words the learner agrees to when ticking the sprint email box (SP-8), stored with the consent. */
export const SPRINT_EMAIL_CONSENT = "Email me each Monday during the sprint: what to do this week, and a reminder to ship and defend. Stop with one click.";

export const CheckinInput = z.strictObject({
  week: z.number().int().min(1).max(4),
  shipped: z.string().trim().min(3, "Say in a few words what you did").max(280),
});

export const ShipInput = z
  .strictObject({
    demoUrl: Https.optional().or(z.literal("").transform(() => undefined)),
    repoUrl: Https.optional().or(z.literal("").transform(() => undefined)),
    writeup: z.string().trim().min(80, "Write at least two sentences: the problem and how you built it").max(1200),
    numbers: z.array(SprintNumber).min(2, "Add at least 2 numbers you measured").max(3),
  })
  .refine((v) => v.demoUrl || v.repoUrl, { message: "Add a demo link or a code link", path: ["demoUrl"] });
export type ShipInput = z.infer<typeof ShipInput>;

export const PublicInput = z.strictObject({ public: z.boolean() });

/** The fields of a sprint entry the proof page may read. */
export type ProofEntry = {
  proof_id: string;
  project_id: string;
  sprint_start: string;
  shipped_at: string | null;
  demo_url: string | null;
  repo_url: string | null;
  writeup: string | null;
  numbers: unknown;
  public: boolean;
};

export type Proof = {
  id: string;
  projectId: string;
  sprintStart: string;
  shippedOn: string;
  demoUrl: string | null;
  repoUrl: string | null;
  writeup: string;
  numbers: SprintNumber[];
};

/** The public proof, or null when the entry is private, not shipped or malformed. */
export function toProof(e: ProofEntry | null | undefined): Proof | null {
  if (!e || !e.public || !e.shipped_at || !e.writeup) return null;
  const numbers = z.array(SprintNumber).min(2).max(3).safeParse(e.numbers);
  if (!numbers.success || !(e.demo_url || e.repo_url)) return null;
  return {
    id: e.proof_id,
    projectId: e.project_id,
    sprintStart: e.sprint_start,
    shippedOn: e.shipped_at.slice(0, 10),
    demoUrl: e.demo_url,
    repoUrl: e.repo_url,
    writeup: e.writeup,
    numbers: numbers.data,
  };
}

/** Whether an entry has everything needed to ship. */
export function isShipped(e: Pick<ProofEntry, "shipped_at" | "writeup"> | null | undefined): boolean {
  return Boolean(e?.shipped_at && e.writeup);
}
