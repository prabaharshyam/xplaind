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
    // UX-32 (audit row 13): a segmented control, one track with the chosen country raised.
    <div role="group" aria-label="Salaries and jobs in" className="flex flex-wrap items-center gap-3">
      <span className="text-sm font-medium">Show salaries and jobs in</span>
      <span className="no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-zinc-100 p-1 dark:bg-zinc-900">
      {regions.map((r) => (
        <button
          key={r.id}
          type="button"
          aria-pressed={current === r.id}
          onClick={() => choose(r.id)}
          className={`inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 ${
            current === r.id
              ? "bg-white text-zinc-950 shadow-sm ring-1 ring-black/5 dark:bg-zinc-800 dark:text-white"
              : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
          }`}
        >
          {r.name}
        </button>
      ))}
      </span>
    </div>
  );
}
