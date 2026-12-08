// CT-1 (2026-11-14, owner decision), EX-1: who can claim a verified certificate for a role. Pure.

export type DoneHow = "check" | "project" | "self_marked" | "self_skipped" | null;
export type Eligibility = { ok: boolean; lessonsDone: number; lessonsTotal: number; examPassed: boolean; projectSubmitted: boolean };

/**
 * A role's certificate needs every lesson on its roadmap done, the role's final exam passed (EX-1, 2026-12-08:
 * replaces the old rule of 80% of lessons passed by their quick check), and a submitted link to one of the
 * role's guided projects (CT-2, 2026-11-30: no AI review needed; any guided project when the role has none).
 */
export function eligibility(pathLessons: string[], done: Map<string, DoneHow>, submittedProjects: Set<string>, pathProjects: string[], examPassed: boolean): Eligibility {
  const lessonsDone = pathLessons.filter((id) => done.has(id)).length;
  const projectSubmitted = pathProjects.length ? pathProjects.some((p) => submittedProjects.has(p)) : submittedProjects.size > 0;
  return { ok: pathLessons.length > 0 && lessonsDone === pathLessons.length && examPassed && projectSubmitted, lessonsDone, lessonsTotal: pathLessons.length, examPassed, projectSubmitted };
}

/** A certificate id: 10 lower-case letters and digits, no look-alikes. Pure given the bytes. */
export function certificateId(bytes: Uint8Array): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from(bytes.slice(0, 10), (b) => alphabet[b % alphabet.length]).join("");
}

/** A handle as typed: lower case, letters, digits and inner hyphens, 3 to 30 long. Null if it cannot be one. */
export function normaliseHandle(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const h = raw.trim().toLowerCase();
  return /^[a-z0-9](?:[a-z0-9-]{1,28}[a-z0-9])$/.test(h) ? h : null;
}

/** LinkedIn's "Add licence or certification" link, filled in. Pure. */
export function linkedInAddUrl(c: { title: string; issuedAt: Date; url: string; id: string }): string {
  const q = new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: c.title,
    organizationName: "Xplaind",
    issueYear: String(c.issuedAt.getUTCFullYear()),
    issueMonth: String(c.issuedAt.getUTCMonth() + 1),
    certUrl: c.url,
    certId: c.id,
  });
  return `https://www.linkedin.com/profile/add?${q.toString()}`;
}
