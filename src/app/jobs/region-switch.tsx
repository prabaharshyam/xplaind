"use client";

import { useSyncExternalStore } from "react";
import type { JobRegion } from "@/lib/content/jobs";

// GL-1: which country's salaries and job links the /jobs page shows. Kept on <html data-region>, so every region's
// tables stay in the static page and CSS shows one (globals.css). REGION_SCRIPT picks a first guess before paint from
// a saved choice or the time zone; the learner's pick is remembered on this device.

const KEY = "xp-region";

/** Before paint: the saved choice, else India for India's time zone, the UK for London's, the US for everyone else. */
export const REGION_SCRIPT = `(function(){try{var r=localStorage.getItem("${KEY}");if(r!=="in"&&r!=="us"&&r!=="uk"){var z=Intl.DateTimeFormat().resolvedOptions().timeZone;r=z==="Asia/Kolkata"||z==="Asia/Calcutta"?"in":z==="Europe/London"?"uk":"us"}document.documentElement.dataset.region=r}catch(e){}})()`;

const read = (): JobRegion => {
  const r = document.documentElement.dataset.region;
  return r === "in" || r === "uk" ? r : "us";
};
function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange);
  o.observe(document.documentElement, { attributes: true, attributeFilter: ["data-region"] });
  return () => o.disconnect();
}

/** Shows a region now and remembers it on this device. */
function choose(id: JobRegion) {
  document.documentElement.dataset.region = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* storage blocked: the choice lasts for this page */
  }
}

export function RegionSwitch({ regions }: { regions: { id: JobRegion; name: string }[] }) {
  const current = useSyncExternalStore(subscribe, read, () => "us" as JobRegion);
  return (
    <div role="group" aria-label="Salaries and jobs in" className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-medium">Show salaries and jobs in</span>
      {regions.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={current === r.id}
          onClick={() => choose(r.id)}
          className={`inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium ring-1 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 ${
            current === r.id
              ? "bg-brand-700 text-white ring-brand-700 dark:bg-brand-300 dark:text-brand-950 dark:ring-brand-300"
              : "bg-white text-zinc-800 ring-zinc-300 hover:bg-brand-50 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-zinc-700"
          }`}
        >
          {r.name}
        </button>
      ))}
    </div>
  );
}
