"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { primaryButton } from "@/components/ui";

/**
 * ADS-1: on a phone, the page's one main button stays at the bottom once the hero's own button has scrolled away, and
 * steps aside for the page's closing buttons. Not in the app frame, which has its own bottom bar.
 */
export function JobBar({ href, role }: { href: string; role: string }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const start = document.querySelector("[data-job-start]");
    const end = document.querySelector("[data-job-end]");
    if (!start || !end) return;
    const update = () => setShow(start.getBoundingClientRect().bottom < 0 && end.getBoundingClientRect().top > window.innerHeight);
    const seen = new IntersectionObserver(update);
    seen.observe(start);
    seen.observe(end);
    return () => seen.disconnect();
  }, []);
  if (!show) return null;
  return (
    <div data-job-bar className="site-only xp-glass-strong fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 flex items-center justify-between gap-3 rounded-3xl p-2 pl-4 md:hidden print:hidden">
      <span className="min-w-0 text-sm leading-5 font-medium text-zinc-900 dark:text-white">{role}</span>
      <Link href={href} className={`${primaryButton} shrink-0 whitespace-nowrap`}>
        See my roadmap
      </Link>
    </div>
  );
}
