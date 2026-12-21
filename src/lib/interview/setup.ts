// VI-11 (2026-11-17, owner request): what the learner tells us before a mock interview starts, and how
// bank questions are picked from it. Used by the free mock interview and the Pro AI interviewer alike, in
// the browser and on the server. Pure: no network, no database, no React.
import { LEVEL_IDS, type LevelId } from "@/lib/levels";
import { pickQuestions, type SimQuestion } from "./analyse";
import type { InterviewKind } from "./types";

/** Years of experience the role asks for, and the question levels that fit each. */
export const EXPERIENCE = [
  { id: "fresher", label: "Student or fresher", short: "a fresher", levels: ["B1", "B2", "B3", "I1"] },
  { id: "junior", label: "1 to 2 years", short: "1 to 2 years of experience", levels: ["B2", "B3", "I1", "I2", "I3"] },
  { id: "mid", label: "3 to 5 years", short: "3 to 5 years of experience", levels: ["I1", "I2", "I3", "P1", "P2"] },
  { id: "senior", label: "6 years or more", short: "6 or more years of experience", levels: ["I3", "P1", "P2", "P3"] },
] as const satisfies readonly { id: string; label: string; short: string; levels: readonly LevelId[] }[];
export type ExperienceId = (typeof EXPERIENCE)[number]["id"];
export const EXPERIENCE_IDS = EXPERIENCE.map((e) => e.id) as [ExperienceId, ...ExperienceId[]];

/** The kind of questions: ideas, real situations, or a mix (as most interviews are). */
export const STYLES = [
  { id: "mixed", label: "A mix", kinds: ["concept", "scenario", "use-case", "real-life"] },
  { id: "concepts", label: "Concepts", kinds: ["concept"] },
  { id: "scenarios", label: "Scenarios and design", kinds: ["scenario", "use-case", "real-life"] },
] as const;
export type StyleId = (typeof STYLES)[number]["id"];
export const STYLE_IDS = STYLES.map((s) => s.id) as [StyleId, ...StyleId[]];

export const experienceOf = (id: string | null | undefined) => EXPERIENCE.find((e) => e.id === id) ?? null;

/**
 * VI-29 (2026-11-30, owner request): the interview round. "Technical" is the usual mix; the HR and system
 * design rounds draw only on those topics, as a real round would.
 */
export const ROUNDS = [
  { id: "technical", label: "Technical round", topics: null },
  { id: "behavioural", label: "HR and behavioural round", topics: ["behavioral"] },
  { id: "system-design", label: "System design round", topics: ["system-design"] },
] as const;
export type RoundId = (typeof ROUNDS)[number]["id"];
export const ROUND_IDS = ROUNDS.map((r) => r.id) as [RoundId, ...RoundId[]];
export const roundOf = (id: string | null | undefined) => ROUNDS.find((r) => r.id === id) ?? ROUNDS[0];

/** A question as the picker needs it: the simulator's question, with its kind when known. */
export type Pickable = SimQuestion & { kind?: string };

const nearLevels = (levels: readonly string[], widen: number): Set<string> => {
  const idx = levels.map((l) => LEVEL_IDS.indexOf(l as LevelId));
  const lo = Math.max(0, Math.min(...idx) - widen);
  const hi = Math.min(LEVEL_IDS.length - 1, Math.max(...idx) + widen);
  return new Set(LEVEL_IDS.slice(lo, hi + 1));
};

/**
 * VI-11: questions for a role, an experience level and a style. Starts with the exact match, then widens
 * (any style, then one level either side) until there are enough, so a narrow choice still gives a full
 * interview. Spread across topics, as pickQuestions does. Pure and seeded, for tests.
 *
 * VI-34: questions in `seen` (asked before) come only after every fresh question near the level, oldest
 * first, and before questions far from the level. So the same setup gives new questions each time until
 * the role has none left.
 */
export function pickForSetup(
  all: readonly Pickable[],
  opts: {
    pathId: string | null;
    experience: ExperienceId | null;
    style: StyleId;
    count: number;
    seed: number;
    exclude?: readonly string[];
    round?: RoundId;
    seen?: Readonly<Record<string, number>>;
  },
): Pickable[] {
  const skip = new Set(opts.exclude ?? []);
  const topics: readonly string[] | null = roundOf(opts.round).topics;
  const inRound = all.filter((q) => !skip.has(q.id) && (!topics || topics.includes(q.topic)));
  // VI-29: a round's questions for this role, or for any role when the role has too few of them.
  const forRole = inRound.filter((q) => !opts.pathId || q.paths.includes(opts.pathId));
  const pool = topics && forRole.length < opts.count ? inRound : forRole;
  const exp = experienceOf(opts.experience);
  const kinds = new Set<string>(STYLES.find((s) => s.id === opts.style)?.kinds ?? STYLES[0].kinds);
  const fitsKind = (q: Pickable) => !q.kind || kinds.has(q.kind);
  const near: ((q: Pickable) => boolean)[] = [];
  if (exp) {
    const exact = new Set<string>(exp.levels);
    const wider = nearLevels(exp.levels, 1);
    near.push((q) => exact.has(q.level) && fitsKind(q), (q) => exact.has(q.level), (q) => wider.has(q.level) && fitsKind(q), (q) => wider.has(q.level));
  } else near.push(fitsKind, () => true);
  const seen = opts.seen ?? {};
  const isSeen = (q: Pickable) => q.id in seen;

  const out: Pickable[] = [];
  const taken = new Set<string>();
  const add = (qs: readonly Pickable[]) => {
    for (const q of qs) {
      if (out.length >= opts.count || taken.has(q.id)) continue;
      taken.add(q.id);
      out.push(q);
    }
  };
  // Fresh questions near the level, then the oldest asked ones near the level, then anything left.
  for (const [i, fits] of near.entries()) {
    if (out.length >= opts.count) break;
    const left = pool.filter((q) => !taken.has(q.id) && !isSeen(q) && fits(q));
    add(pickQuestions(left, { pathId: null, count: opts.count - out.length, seed: opts.seed + i }) as Pickable[]);
  }
  for (const fits of near) add(pool.filter((q) => isSeen(q) && fits(q)).sort((a, b) => seen[a.id] - seen[b.id]));
  if (out.length < opts.count) add(pickQuestions(pool.filter((q) => !taken.has(q.id) && !isSeen(q)), { pathId: null, count: opts.count - out.length, seed: opts.seed + near.length }) as Pickable[]);
  add(pool.filter((q) => isSeen(q)).sort((a, b) => seen[a.id] - seen[b.id]));
  return out;
}

/**
 * VI-35 (2026-12-21, owner request: "ask scenario based questions like a real interview"): the shape of a
 * technical interview, slot by slot. A real interview warms up on the candidate's own work, checks one
 * idea, then moves to applied problems and a scenario; seniors get fewer definitions and more judgement.
 */
const ARCS: Record<"early" | "mid" | "senior", Record<2 | 3 | 5, InterviewKind[]>> = {
  early: { 2: ["concept", "use-case"], 3: ["concept", "use-case", "scenario"], 5: ["real-life", "concept", "use-case", "scenario", "use-case"] },
  mid: { 2: ["use-case", "scenario"], 3: ["concept", "use-case", "scenario"], 5: ["real-life", "concept", "use-case", "scenario", "scenario"] },
  senior: { 2: ["use-case", "scenario"], 3: ["use-case", "scenario", "real-life"], 5: ["real-life", "use-case", "scenario", "use-case", "scenario"] },
};

/** The slots for an interview of `count` questions, or null when the interview has no fixed shape. */
export function arcSlots(count: number, experience: ExperienceId | null): InterviewKind[] | null {
  const band = experience === "senior" ? "senior" : experience === "mid" ? "mid" : "early";
  const size = count >= 5 ? 5 : count >= 3 ? 3 : count === 2 ? 2 : null;
  if (!size) return null;
  const slots = ARCS[band][size];
  // A longer interview (the 10-question typed mock) keeps the shape for its first five.
  return count > 5 ? [...slots, ...Array<InterviewKind>(count - 5).fill("use-case")] : slots;
}

/**
 * VI-35: the first `count` questions of a draw, put in the shape of a real interview: each slot takes the
 * first drawn question of its kind, any slot left empty takes the next drawn question, and the questions
 * keep the slot order. A slot takes only a question not asked before; repeats fill empty slots last. Only the technical round in the "mix" style has a shape; any other choice keeps the
 * draw as it is. Pure, for tests.
 */
export function interviewArc(
  drawn: readonly Pickable[],
  count: number,
  opts: { experience: ExperienceId | null; style: StyleId; round?: RoundId; seen?: Readonly<Record<string, number>> },
): Pickable[] {
  const slots = opts.style === "mixed" && roundOf(opts.round).id === "technical" ? arcSlots(count, opts.experience) : null;
  if (!slots) return drawn.slice(0, count);
  const used = new Set<string>();
  // VI-34: a fresh question in another slot beats a repeat that fits this one.
  const filled: (Pickable | null)[] = slots.map((kind) => {
    const q = drawn.find((d) => !used.has(d.id) && d.kind === kind && !(opts.seen && d.id in opts.seen)) ?? null;
    if (q) used.add(q.id);
    return q;
  });
  const rest = drawn.filter((d) => !used.has(d.id));
  return filled.map((q) => q ?? rest.shift() ?? null).filter((q): q is Pickable => q !== null).slice(0, count);
}
