"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { NAVIGATE_EVENT, isPageChangeLink } from "@/lib/nav-feedback";

/**
 * UX-2, AQ-5: a thin bar across the top while a new page loads, so a tap always shows a response.
 * It starts on a click on a link to another page of this site, or when code announces a page change
 * (search, the level test), and finishes when the address changes. Since AQ-5 it is the only
 * page-change feedback besides the page's own placeholder (loading.tsx); the full-screen X shows
 * once per session.
 */
export function NavProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const query = useSearchParams()?.toString() ?? "";
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const start = () => {
      const el = bar.current;
      if (!el) return;
      el.dataset.state = "loading";
      // A navigation that never finishes (offline, blocked) should not leave the bar up forever.
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => (el.dataset.state = "idle"), 15000);
    };
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (isPageChangeLink(a, location)) start();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener(NAVIGATE_EVENT, start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(NAVIGATE_EVENT, start);
    };
  }, []);

  useEffect(() => {
    const el = bar.current;
    window.clearTimeout(timer.current);
    if (!el || el.dataset.state !== "loading") return;
    // Fill to the end and fade (200 ms), then reset so the next page change starts from zero.
    el.dataset.state = "done";
    timer.current = window.setTimeout(() => (el.dataset.state = "idle"), 250);
  }, [path, query]);

  return (
    <div
      ref={bar}
      className="xp-navbar pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-brand-700 dark:bg-brand-300"
      data-state="idle"
      aria-hidden="true"
    />
  );
}
