"use client";
// PAY-16: the learner's current pass, fetched once per page and shared by everything on it that needs to know
// (the "current plan" banner, the tag on a pass card, the wording of the buy button).
import { useEffect, useState } from "react";
import type { PlanId } from "@/lib/billing/plans";

export type MyPass = { active: false; endedOn?: string | null } | { active: true; planId: PlanId | null; name: string; validUntil: string; daysLeft: number };

let cache: Promise<MyPass | null> | null = null;
const load = () => (cache ??= fetch("/api/billing/me").then((r) => (r.ok ? (r.json() as Promise<MyPass>) : null)).catch(() => null));

/** null until known (and for a visitor who is not signed in). Never blocks the page. */
export function useMyPass(): MyPass | null {
  const [pass, setPass] = useState<MyPass | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((p) => live && setPass(p));
    return () => {
      live = false;
    };
  }, []);
  return pass;
}

export const istDate = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

/** On the pricing page, above the passes: what the learner has now, and what buying again does. */
export function CurrentPlanBanner() {
  const pass = useMyPass();
  if (!pass?.active) return null;
  return (
    <div role="status" className="mb-6 flex flex-col gap-1 rounded-3xl bg-emerald-50 p-5 ring-1 ring-emerald-200 dark:bg-emerald-950/40 dark:ring-emerald-900">
      <p className="text-sm font-semibold tracking-wide text-emerald-900 uppercase dark:text-emerald-200">Your current plan</p>
      <p className="text-lg font-semibold">
        Pro: {pass.name}, until {istDate(pass.validUntil)}
        <span className="font-normal text-zinc-700 dark:text-zinc-300"> ({pass.daysLeft} {pass.daysLeft === 1 ? "day" : "days"} left)</span>
      </p>
      <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">A new pass adds its days after this one ends. Nothing renews by itself.</p>
    </div>
  );
}

/** A small tag on the pass card that is the learner's own. */
export function OwnedTag({ planId }: { planId: PlanId }) {
  const pass = useMyPass();
  if (!pass?.active || pass.planId !== planId) return null;
  return <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">Your current plan</span>;
}
