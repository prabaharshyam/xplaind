"use client";

import { useEffect } from "react";
import { hasBooted, markBooted } from "@/lib/boot-once";

/** The screen stays up at least this long on the first page of a session, so the animation reads as intended, not as a flash. */
const BOOT_MIN_MS = 450;

/**
 * UX-7, AQ-5: hides the loading screen (PageLoader) once the first page of a browser session is
 * ready, and remembers that it was seen. Later pages never show it: the inline script hides it
 * before paint, and page changes show the thin top bar (NavProgress) instead.
 */
export function PageLoaderControl() {
  useEffect(() => {
    const node = document.getElementById("xp-splash");
    if (!node) return;
    if (hasBooted()) {
      node.dataset.state = "idle";
      return;
    }
    const id = window.setTimeout(() => {
      node.dataset.state = "idle";
      markBooted();
    }, BOOT_MIN_MS);
    return () => window.clearTimeout(id);
  }, []);
  return null;
}
