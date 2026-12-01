"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { muted, primaryButton } from "@/components/ui";
import { setPath } from "@/lib/browser/progress-store";
import { HOURS_CHOICES, roughly, switchPlan, type RoleLessons } from "@/lib/switch";

type Role = { pathId: string; name: string; why: string; coding: string };

/** SW-1: the roles that fit, with how long each would take at the learner's hours a week. */
export function SwitchPlanner({ roles, lessons, known }: { roles: Role[]; lessons: Record<string, RoleLessons>; known: string[] }) {
  const [hours, setHours] = useState<number>(5);
  const router = useRouter();
  const plans = switchPlan(
    roles.map((r) => ({ pathId: r.pathId, why: r.why })),
    known,
    lessons,
    hours,
  );
  const start = (pathId: string) => {
    setPath(pathId);
    router.push(`/roadmap/${pathId}`);
  };
  return (
    <section aria-labelledby="roles-h" className="mt-10">
      <h2 id="roles-h" className="text-xl font-semibold">
        AI roles that fit you
      </h2>
      <label className="mt-3 flex flex-wrap items-center gap-3 text-base">
        <span>Hours a week I can give:</span>
        <select value={hours} onChange={(e) => setHours(Number(e.target.value))} className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-3 dark:border-zinc-700 dark:bg-zinc-950">
          {HOURS_CHOICES.map((h) => (
            <option key={h} value={h}>
              {h} hours
            </option>
          ))}
        </select>
      </label>
      <ol className="mt-5 flex flex-col gap-4">
        {plans.map((p, i) => {
          const role = roles.find((r) => r.pathId === p.pathId)!;
          return (
            <li key={p.pathId} className="rounded-2xl bg-white p-5 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
              <p className={`text-sm ${muted}`}>{i === 0 ? "Best fit" : i === 1 ? "Also a good fit" : "Another option"}</p>
              <h3 className="mt-1 text-lg font-semibold">{role.name}</h3>
              <p className="mt-2 leading-7">{p.why}</p>
              <p className="mt-3 text-sm leading-6">
                <span className="font-medium">{role.coding}</span> · {p.lessons} lessons, about {p.hours} hours
                {p.skipped > 0 ? ` after skipping ${p.skipped} you likely know` : ""} · <span className="font-medium">{roughly(p.weeks)}</span> at {hours} hours a week
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <button type="button" onClick={() => start(p.pathId)} className={primaryButton}>
                  Start this roadmap
                </button>
                <Link href={`/roadmap/${p.pathId}`} className="text-sm font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300">
                  See the roadmap first
                </Link>
              </div>
            </li>
          );
        })}
      </ol>
      <p className={`mt-3 text-sm ${muted}`}>Estimates from the hours each lesson takes. People learn at different speeds; it is a guide, not a promise.</p>
    </section>
  );
}
