"use client";

import { fieldControl } from "@/components/app";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";

const onHash = (fn: () => void) => {
  window.addEventListener("hashchange", fn);
  return () => window.removeEventListener("hashchange", fn);
};
const readHash = () => window.location.hash.slice(1);

/**
 * JB-5: one role at a time. The role comes from the address (/jobs#ai-engineer), so the roadmap's
 * link and the browser's Back button both work; every role's panel stays in the page, hidden, for
 * search engines and for anyone without scripts the first role shows.
 */
export function RoleSwitch({ roles }: { roles: { id: string; name: string; panel: ReactNode }[] }) {
  const hash = useSyncExternalStore(onHash, readHash, () => "");
  const current = roles.some((r) => r.id === hash) ? hash : roles[0].id;
  // Arriving from a roadmap's link (/jobs#role), the browser tried to scroll while that panel was still hidden,
  // so scroll once on arrival. A role picked here does not scroll: the list stays where the learner is.
  const arrived = useRef(false);
  useEffect(() => {
    if (arrived.current || !hash) return;
    arrived.current = true;
    if (roles.some((r) => r.id === hash)) document.getElementById(hash)?.scrollIntoView({ block: "start" });
  }, [hash, roles]);
  const go = (id: string) => {
    arrived.current = true;
    // Replace, not push: picking roles one after another should not fill the Back button.
    history.replaceState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      <label className="flex flex-col gap-2 lg:hidden">
        <span className="text-sm font-medium">Role</span>
        <select
          value={current}
          onChange={(e) => go(e.target.value)}
          className={fieldControl}
        >
          {roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </label>
      <nav aria-labelledby="roles-pick" className="hidden lg:block">
        <div className="sticky top-24">
          {/* JB-6: the list reads as buttons that switch the panel on the right. */}
          <p id="roles-pick" className="text-sm font-semibold">Pick a role</p>
          <p className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">Its pay and openings show on the right.</p>
          <ul className="mt-3 divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
            {roles.map((r) => (
              <li key={r.id}>
                <a
                  href={`#${r.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    go(r.id);
                  }}
                  aria-current={r.id === current ? "true" : undefined}
                  className="group flex min-h-11 items-center justify-between gap-2 py-2 pr-3 pl-4 text-sm font-medium transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 aria-[current]:bg-brand-50 aria-[current]:text-brand-900 aria-[current]:shadow-[inset_3px_0_0_var(--color-brand-700)] dark:hover:bg-white/5 dark:aria-[current]:bg-brand-950/60 dark:aria-[current]:text-brand-100"
                >
                  {r.name}
                  <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 opacity-40 transition-transform group-hover:opacity-100 group-aria-[current]:opacity-100 motion-safe:group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 3.5 10.5 8 6 12.5" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <ul className="min-w-0">
        {roles.map((r) => (
          <li key={r.id} id={r.id} hidden={r.id !== current} className="scroll-mt-24 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/[0.06] md:p-6 dark:bg-zinc-900 dark:ring-white/10">
            {r.panel}
          </li>
        ))}
      </ul>
    </div>
  );
}
