"use client";

import { Roll } from "@/components/motion/roll";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

import { Icon } from "@/components/art/icons";
import { pressItem } from "@/components/ui";
import { NAV_GROUPS, PRO_LINK, type NavTone, activeGroup, under } from "@/lib/nav";
import { TILE } from "@/lib/tones";
import type { IconName } from "@/lib/themes";

/** UX-3: the soft icon tile beside each menu item. */
/** BR-10: one calm tile for every item, in the brand teal, so the menu reads as one family. */
// UX-13: each tool's own soft colour (it was one calm teal for all, UX-6).
const TONE: Record<NavTone, string> = TILE;

function Tile({ icon, tone, size = "size-10" }: { icon: IconName; tone: NavTone; size?: string }) {
  return (
    <span aria-hidden="true" className={`grid ${size} shrink-0 place-items-center rounded-2xl lx-pop ${TONE[tone]}`}>
      <Icon name={icon} size={18} />
    </span>
  );
}

const current = (path: string, href: string) => (under(path, href) ? ("page" as const) : undefined);

// Reading the address needs a Suspense boundary on pages with dynamic addresses; until it is known,
// the same menu shows with no section marked.
const Here = ({ children }: { children: (path: string) => React.ReactNode }) => <>{children(usePathname())}</>;

/** Desktop: one dropdown per group. Plain <details>, so the menus open without JavaScript too. */
export function DesktopNav() {
  return (
    <Suspense fallback={<DesktopMenus path="" />}>
      <Here>{(path) => <DesktopMenus path={path} />}</Here>
    </Suspense>
  );
}

/** Phones: the same groups in one full-height list, with the current page marked. */
export function PhoneNavLinks() {
  return (
    <Suspense fallback={<PhoneMenu path="" />}>
      <Here>{(path) => <PhoneMenu path={path} />}</Here>
    </Suspense>
  );
}

function DesktopMenus({ path }: { path: string }) {
  const active = activeGroup(path);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const menus = () => [...el.querySelectorAll<HTMLDetailsElement>("details")];
    const closeAll = (except?: Element | null) => menus().forEach((d) => d !== except && (d.open = false));
    // Opening one closes the others; a click outside, a link, or Escape closes them all.
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (d.open) closeAll(d);
    };
    const onDocClick = (e: MouseEvent) => {
      if (!el.contains(e.target as Node) || (e.target as HTMLElement).closest("a")) closeAll();
    };
    // AQ-3: Escape closes and returns focus to the trigger; the arrow keys move between the open menu's items.
    const onKey = (e: KeyboardEvent) => {
      const open = menus().find((d) => d.open);
      if (!open) return;
      if (e.key === "Escape") {
        open.open = false;
        open.querySelector("summary")?.focus();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const links = [...open.querySelectorAll<HTMLAnchorElement>(".nav-panel a")];
      if (!links.length) return;
      e.preventDefault();
      const at = links.indexOf(document.activeElement as HTMLAnchorElement);
      const step = e.key === "ArrowDown" ? 1 : -1;
      links[at < 0 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length].focus();
    };
    el.addEventListener("toggle", onToggle, true);
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      el.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  // Close any open menu after a navigation.
  useEffect(() => {
    root.current?.querySelectorAll("details").forEach((d) => (d.open = false));
  }, [path]);

  // AQ-8 (docs/brand.md, "One selected style"): the section you are in is underlined, not a pill, so "where you are"
  // never looks like a choice you picked. Hover keeps its light wash; screen readers hear "(current section)".
  const tab = (on: boolean) =>
    `relative flex h-10 items-center gap-1 rounded-full px-3.5 text-card font-medium transition ${pressItem} hover:bg-black/[0.05] hover:text-brand-950 group-open:bg-black/[0.05] dark:hover:bg-white/10 dark:hover:text-white dark:group-open:bg-white/10 ${
      on
        ? "font-semibold text-brand-900 after:absolute after:inset-x-3.5 after:bottom-1 after:h-0.5 after:rounded-full after:bg-brand-700 dark:text-white dark:after:bg-brand-300"
        : "text-zinc-700 dark:text-zinc-300"
    }`;

  return (
    <div ref={root} className="nav-groups flex items-center gap-1">
      {NAV_GROUPS.map((g) => (
        <details key={g.id} className="group relative">
          <summary className={`${tab(active === g.id)} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}>
            <Roll text={g.label} />
            <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 transition group-open:rotate-180">
              <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {active === g.id && <span className="sr-only"> (current section)</span>}
          </summary>
          <div
            // AQ-3: two short menus at the left of the bar, so both open to the right and stay on screen.
            className="nav-panel xp-glass-strong absolute top-full left-0 z-50 mt-4 w-[22rem] rounded-3xl p-2"
          >
            <p className="px-3 pt-1 pb-2 text-sm font-medium text-zinc-500 dark:text-zinc-400">{g.label}</p>
            {/* NV-12 (2026-11-27, owner: "uneven gaps between the menus ... the spaces need to be perfectly aligned"): every
                item is a title and a one-line note (nav.ts keeps notes short), so every row and gap is equal in every menu. */}
            <ul className="grid auto-rows-fr gap-1">
              {g.items.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    aria-current={current(path, i.href)}
                    className={`group/item flex h-full min-h-14 items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-white/60 aria-[current=page]:bg-white/70 dark:hover:bg-white/[0.07] dark:aria-[current=page]:bg-white/10 ${pressItem}`}
                  >
                    <Tile icon={i.icon} tone={i.tone} size="size-9" />
                    <span className="flex min-w-0 flex-col">
                      <span className="text-card font-semibold text-zinc-900 dark:text-white">{i.label}</span>
                      <span className="truncate text-sm leading-5 text-zinc-600 dark:text-zinc-400">{i.note}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </details>
      ))}
      {/* NV-8: no permanent dot here. It read as "you are subscribed"; the dot now only means "you are here". */}
      <Link href={PRO_LINK.href} aria-current={current(path, PRO_LINK.href)} className={`${tab(under(path, PRO_LINK.href))} gap-1.5`}>
        <Roll text={PRO_LINK.label} />
      </Link>
    </div>
  );
}

/**
 * NV-6 (owner request, 2026-11-13): the phone menu as a set of big, numbered rows that unfold.
 * Each group is a row: a mono number (the road-marker signature), the name in the display face and a
 * hint of what is inside. Tapping a row unfolds its links as tiles that cascade in, the plus turns
 * into a minus and the other rows step back. One group open at a time; the group you are in starts
 * open. The rows rise in one after another when the menu opens (globals.css, .site-menu[open]).
 * Under reduced motion everything simply appears.
 */
function PhoneMenu({ path }: { path: string }) {
  const active = activeGroup(path);
  const [open, setOpen] = useState<string | null>(active ?? null);
  // A new page opens its own group (adjusted during render, not in an effect).
  const [seen, setSeen] = useState(active);
  if (seen !== active) {
    setSeen(active);
    setOpen(active ?? null);
  }

  return (
    <div className="flex flex-col gap-1">
      {NAV_GROUPS.map((g, gi) => {
        const isOpen = open === g.id;
        const dim = open !== null && !isOpen;
        const panelId = `phone-nav-${g.id}`;
        return (
          <div key={g.id} data-nav-row style={{ "--i": gi } as React.CSSProperties} className={`transition-opacity duration-300 ${dim ? "opacity-45" : "opacity-100"}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : g.id)}
              className={`group/row flex w-full items-center gap-4 rounded-2xl px-3 py-3 text-left ${pressItem} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700`}
            >
              <span aria-hidden="true" className={`w-6 shrink-0 font-mono text-xs tabular-nums transition-colors duration-300 ${isOpen || active === g.id ? "text-brand-700 dark:text-brand-300" : "text-zinc-400 dark:text-zinc-500"}`}>
                {String(gi + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block font-display text-h2 leading-9 font-semibold tracking-tight transition-colors duration-300 ${active === g.id ? "text-brand-800 dark:text-brand-300" : "text-zinc-950 dark:text-white"}`}>
                  {g.label}
                </span>
                <span className="block text-sm leading-5 text-zinc-600 dark:text-zinc-400">{g.items.map((i) => i.label).join(" · ")}</span>
              </span>
              <span
                aria-hidden="true"
                className={`relative grid size-10 shrink-0 place-items-center rounded-full border transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isOpen ? "rotate-180 border-brand-700 bg-brand-700 text-white dark:border-brand-400 dark:bg-brand-400 dark:text-zinc-950" : "border-zinc-300 text-zinc-700 group-active/row:scale-95 dark:border-zinc-700 dark:text-zinc-200"
                }`}
              >
                <span className="absolute h-[1.5px] w-3.5 rounded-full bg-current" />
                <span className={`absolute h-3.5 w-[1.5px] rounded-full bg-current transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "scale-y-0" : "scale-y-100"}`} />
              </span>
            </button>
            {/* The panel unfolds by animating its grid row from 0fr to 1fr, so it needs no measuring. */}
            <div
              id={panelId}
              inert={!isOpen}
              className={`grid transition-[grid-template-rows,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"}`}
            >
              <ul className="min-h-0 overflow-hidden">
                <li className="grid auto-rows-fr grid-cols-2 gap-2 px-3 pt-1 pb-4">
                  {g.items.map((i, ii) => (
                    <Link
                      key={i.href}
                      href={i.href}
                      aria-current={current(path, i.href)}
                      style={{ transitionDelay: isOpen ? `${80 + ii * 40}ms` : "0ms" }}
                      className={`group/item flex min-h-[4.5rem] flex-col justify-between gap-2 rounded-2xl bg-zinc-100 p-3 text-sm font-medium text-zinc-900 transition-[opacity,transform,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-zinc-200 active:scale-[0.98] active:bg-zinc-200 dark:active:bg-white/15 aria-[current=page]:bg-brand-700 aria-[current=page]:text-white motion-reduce:transition-none dark:bg-white/[0.06] dark:text-zinc-100 dark:hover:bg-white/10 dark:aria-[current=page]:bg-brand-500 ${
                        isOpen ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
                      }`}
                    >
                      <Tile icon={i.icon} tone={i.tone} size="size-8" />
                      <span className="leading-5">{i.label}</span>
                    </Link>
                  ))}
                </li>
              </ul>
            </div>
          </div>
        );
      })}
      {/* NV-7: Pro on its own, after the groups. */}
      <div data-nav-row style={{ "--i": NAV_GROUPS.length } as React.CSSProperties} className="px-3 pt-4">
        <Link
          href={PRO_LINK.href}
          aria-current={current(path, PRO_LINK.href)}
          className="group/pro flex items-center gap-4 rounded-3xl bg-brand-50 p-4 ring-1 ring-brand-200 transition-[background-color,transform] duration-100 hover:bg-brand-100 active:scale-[0.99] active:bg-brand-100 dark:bg-brand-500/10 dark:active:bg-brand-500/20 dark:ring-brand-500/30 dark:hover:bg-brand-500/15"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl font-semibold tracking-tight text-brand-950 dark:text-white">{PRO_LINK.title}</span>
            <span className="mt-0.5 block text-sm leading-5 text-brand-900/80 dark:text-brand-200/80">{PRO_LINK.note}</span>
          </span>
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-700 text-white transition-transform duration-300 group-hover/pro:translate-x-0.5 dark:bg-brand-400 dark:text-zinc-950">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </span>
        </Link>
      </div>
    </div>
  );
}
