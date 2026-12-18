"use client";
// React hooks over browser storage. The server and the first client render see
// nothing stored, so pages prerender cleanly and fill in after hydration.
import { useMemo, useSyncExternalStore } from "react";
import { todayInIST } from "@/lib/dates";
import { currentPathId } from "@/lib/paths";
import { scoreAnswers } from "@/lib/placement/score";
import { badgesOf, activeDays, rankOf, streakOf, xpOf } from "@/lib/game/xp";
import { parseActivity, rawActivity } from "./activity-store";
import { parseAttempt, rawAttempt } from "./attempt-store";
import { parsePractice, rawPractice } from "./practice-store";
import { parseProgress, rawProgress } from "./progress-store";
import { parsePlan, rawPlan } from "./plan-store";
import { parseParts } from "@/lib/roadmap/parts";
import { rawParts } from "./parts-store";
import { parsePrepJob, parseStories, rawPrepJob, rawStories } from "./prep-job-store";
import { parsePrep, rawPrep } from "./prep-store";
import { serverSnapshot, subscribe } from "./storage";
import { parseVisits, rawVisits } from "./visits";

/** The saved test and its placement, or null when there is none (or before hydration). */
export function useAttempt() {
  const raw = useSyncExternalStore(subscribe, rawAttempt, serverSnapshot);
  return useMemo(() => {
    const attempt = parseAttempt(raw);
    return { raw, attempt, result: attempt ? scoreAnswers(attempt.answers) : null };
  }, [raw]);
}

export function useProgress() {
  const raw = useSyncExternalStore(subscribe, rawProgress, serverSnapshot);
  return useMemo(() => parseProgress(raw), [raw]);
}

/** LS-6: lesson parts marked done on this device, and the days they were marked. */
export function useParts() {
  const raw = useSyncExternalStore(subscribe, rawParts, serverSnapshot);
  return useMemo(() => parseParts(raw), [raw]);
}

export function usePractice() {
  const raw = useSyncExternalStore(subscribe, rawPractice, serverSnapshot);
  return useMemo(() => parsePractice(raw), [raw]);
}

const noSubscription = () => () => {};

/** False in the server render and until hydration, then true. For buttons that do nothing before React attaches. */
export function useHydrated(): boolean {
  return useSyncExternalStore(noSubscription, () => true, () => false);
}

/** Today in India, or undefined while prerendering (the build does not know today). */
export function useToday(): string | undefined {
  return useSyncExternalStore(noSubscription, todayInIST, () => undefined);
}

/** The learner's current path id, from this device's choice or last test. Default before hydration. */
export function useCurrentPathId(known: readonly string[]): string {
  const progress = useProgress();
  const { attempt } = useAttempt();
  return currentPathId(known, progress.path, attempt?.goal);
}

export function useActivity() {
  const raw = useSyncExternalStore(subscribe, rawActivity, serverSnapshot);
  return useMemo(() => parseActivity(raw), [raw]);
}

/** ST-1: the days this learner opened the site, from this device (and, once signed in, the server). */
export function useVisits() {
  const raw = useSyncExternalStore(subscribe, rawVisits, serverSnapshot);
  return useMemo(() => parseVisits(raw), [raw]);
}

/** XP, rank, streak and badges from this device's activity. Zero before hydration. */
export function useGame() {
  const progress = useProgress();
  const practice = usePractice();
  const activity = useActivity();
  const visits = useVisits();
  const today = useToday();
  return useMemo(() => {
    const inputs = { stops: progress.stops, ratings: practice.ratings, interviews: activity.interviews, visits };
    const xp = xpOf(inputs);
    return {
      xp,
      rank: rankOf(xp),
      streak: today ? streakOf(activeDays(inputs), today) : 0,
      badges: today ? badgesOf(inputs, today) : [],
    };
  }, [progress.stops, practice.ratings, activity.interviews, visits, today]);
}

/** PREP-1: the learner's interview prep plan on this device, or null. */
export function usePrep() {
  const raw = useSyncExternalStore(subscribe, rawPrep, serverSnapshot);
  return useMemo(() => parsePrep(raw), [raw]);
}

/** PREP-5: the job the learner is preparing for (company type, job post, generated questions), from this device only. */
export function usePrepJob() {
  const raw = useSyncExternalStore(subscribe, rawPrepJob, serverSnapshot);
  return useMemo(() => parsePrepJob(raw), [raw]);
}

/** PREP-8: the learner's own interview stories, from this device only. */
export function useStories() {
  const raw = useSyncExternalStore(subscribe, rawStories, serverSnapshot);
  return useMemo(() => parseStories(raw), [raw]);
}

/** WP-2: this week's saved plan, or null. */
export function useSavedPlan() {
  const raw = useSyncExternalStore(subscribe, rawPlan, serverSnapshot);
  return useMemo(() => parsePlan(raw), [raw]);
}
