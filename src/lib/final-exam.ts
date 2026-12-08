// EX-1 (2026-12-08, owner request): a role's final exam. 60 MCQs from the role's lesson checks,
// 60 minutes, pass at 70%, one try a day. Pure: no database or UI.

export const EXAM_QUESTIONS = 60;
export const EXAM_MINUTES = 60;
export const PASS_SHARE = 0.7;
export const RETAKE_HOURS = 24;
/** Slack for a slow network on the last submit; the browser submits on its own at zero. */
const GRACE_MS = 2 * 60_000;
const MINUTE = 60_000;

export const passMark = (total: number): number => Math.ceil(total * PASS_SHARE);
export const endsAt = (startedAt: Date): Date => new Date(startedAt.getTime() + EXAM_MINUTES * MINUTE);

/**
 * Up to 60 question ids spread across the role's lessons: one per lesson in a shuffled order,
 * then a second round, and so on. `rand` returns [0, 1) like Math.random.
 */
export function pickQuestions(byLesson: string[][], rand: () => number, size = EXAM_QUESTIONS): string[] {
  const shuffle = <T,>(xs: T[]): T[] => {
    const a = [...xs];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const pools = shuffle(byLesson.filter((q) => q.length).map(shuffle));
  const picked: string[] = [];
  for (let round = 0; picked.length < size && pools.some((p) => p.length > round); round++) {
    for (const p of pools) if (round < p.length && picked.length < size) picked.push(p[round]);
  }
  return shuffle(picked);
}

/** Right answers out of the attempt's questions. Unanswered and unknown ids score nothing. */
export function score(questionIds: string[], answers: Record<string, string>, correct: Map<string, string>): number {
  return questionIds.filter((id) => answers[id] !== undefined && answers[id] === correct.get(id)).length;
}

export type Attempt = { startedAt: Date; submittedAt: Date | null; passed: boolean | null };
export type ExamState =
  | { status: "locked" }
  | { status: "ready" }
  | { status: "in_progress"; endsAt: Date }
  | { status: "passed" }
  | { status: "wait"; retakeAt: Date };

/** Can the learner start, continue or retake? `attempts` newest first. */
export function examState(lessonsDone: boolean, attempts: Attempt[], now: Date): ExamState {
  if (attempts.some((a) => a.passed)) return { status: "passed" };
  if (!lessonsDone) return { status: "locked" };
  const last = attempts[0];
  if (!last) return { status: "ready" };
  if (!last.submittedAt && now.getTime() < endsAt(last.startedAt).getTime()) return { status: "in_progress", endsAt: endsAt(last.startedAt) };
  const retakeAt = new Date(last.startedAt.getTime() + RETAKE_HOURS * 60 * MINUTE);
  return now < retakeAt ? { status: "wait", retakeAt } : { status: "ready" };
}

/** A submit counts if it arrives before the time is up, plus a little grace. */
export const inTime = (startedAt: Date, now: Date): boolean => now.getTime() <= endsAt(startedAt).getTime() + GRACE_MS;
