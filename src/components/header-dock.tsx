"use client";

import { useEffect } from "react";

/**
 * UX-25 (2026-11-27, owner: "the menu bar animation as on studyfetch.com: when we scroll down, both ends of the menu
 * go to the far sides"): past the first few pixels of scroll the floating capsule docks to the top as a full-width
 * bar, and floats again at the top of the page. This only sets data-docked (and, on lessons, data-hidden) on the header;
 * globals.css animates it.
 */
export function HeaderDock() {
  useEffect(() => {
    const header = document.querySelector<HTMLElement>(".site-header");
    if (!header) return;
    let frame = 0;
    let last = window.scrollY;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      header.toggleAttribute("data-docked", y > 16);
      // MO-8 (Scale): on a lesson the header slides away while you read downwards and comes back as soon as you
      // scroll up. Never while one of its menus is open or it holds the keyboard focus.
      const reading = location.pathname.startsWith("/stop/") && y > 240 && !header.querySelector("details[open]") && !header.contains(document.activeElement);
      if (!reading || y < last - 4) header.removeAttribute("data-hidden");
      else if (y > last + 4) header.setAttribute("data-hidden", "");
      last = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const show = () => header.removeAttribute("data-hidden");
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    header.addEventListener("focusin", show);
    return () => {
      window.removeEventListener("scroll", onScroll);
      header.removeEventListener("focusin", show);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
