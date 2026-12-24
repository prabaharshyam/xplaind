"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { TopicState } from "@/lib/roadmap/progress";

/** One lesson's branch: its curve, and the lesson's state. */
type Branch = { key: string; d: string; state: TopicState };

/** An element's box inside `root`, before any transform, so a tile that is still sliding in measures where it lands. */
function boxIn(el: HTMLElement, root: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * RM-17: the branches of one stage. Its parent is the stage. A curve runs from the stage's box ([data-hub]) to every lesson ([data-tile]); on a
 * phone each lesson hangs off the spine instead. When the light on the spine reaches the stage, a pulse runs out along
 * every branch (globals.css, .rm-*). Decoration only: the list says the same without it.
 */
export function Branches({ line, trace, finished }: { line: string; trace: string; /** 0 to 1, traced around the stage's box from where the spine enters it. */ finished: number }) {
  const svg = useRef<SVGSVGElement>(null);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [outline, setOutline] = useState("");

  useEffect(() => {
    const el = svg.current?.parentElement;
    const hub = el?.querySelector<HTMLElement>("[data-hub]");
    if (!el || !hub) return;
    const measure = () => {
      const h = boxIn(hub, el);
      const mid = h.y + h.h / 2;
      const [l, t, rt, b] = [h.x - 1, h.y - 1, h.x + h.w + 1, h.y + h.h + 1];
      setOutline(`M${(l + rt) / 2} ${t}H${rt - 17}a17 17 0 0 1 17 17V${b - 17}a17 17 0 0 1 -17 17H${l + 17}a17 17 0 0 1 -17 -17V${t + 17}a17 17 0 0 1 17 -17Z`);
      const next: Branch[] = [];
      for (const tile of el.querySelectorAll<HTMLElement>("[data-tile]")) {
        const at = boxIn(tile, el);
        const y = at.y + Math.min(at.h / 2, 24);
        let d: string;
        if (at.x + at.w <= h.x || at.x >= h.x + h.w) {
          const left = at.x < h.x;
          const from = left ? h.x : h.x + h.w;
          const to = left ? at.x + at.w : at.x;
          const bend = (from + to) / 2;
          d = `M${from} ${mid}C${bend} ${mid} ${bend} ${y} ${to} ${y}`;
        } else if (at.x < 60) d = `M16 ${y - 20}Q16 ${y} 34 ${y}H${at.x}`;
        else continue; // the second column of a small tablet
        next.push({ key: tile.dataset.tile!, d, state: tile.dataset.state as TopicState });
      }
      setBranches((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    // A filter or a mark changes the tiles without always changing the size.
    const mo = new MutationObserver(measure);
    mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-state"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  // Below the screen a stage waits folded; it opens as it scrolls in, and "reached" follows the light on the spine.
  useEffect(() => {
    const el = svg.current?.parentElement;
    const hub = el?.querySelector("[data-hub]");
    if (!el || !hub) return;
    if (el.getBoundingClientRect().top > innerHeight) el.setAttribute("data-live", "armed");
    const open = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      el.setAttribute("data-live", "open");
      open.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });
    open.observe(el);
    const reach = new IntersectionObserver(([e]) => el.toggleAttribute("data-reached", e.isIntersecting), { rootMargin: "0px 0px -45% 0px" });
    reach.observe(hub);
    return () => {
      open.disconnect();
      reach.disconnect();
    };
  }, []);

  // The branch of the lesson under the pointer or the keyboard focus.
  useEffect(() => {
    const el = svg.current?.parentElement;
    if (!el) return;
    const on = (e: Event) => {
      const key = e.type === "pointerleave" ? undefined : (e.target as Element).closest<HTMLElement>("[data-tile]")?.dataset.tile;
      for (const g of el.querySelectorAll<SVGElement>("[data-branch]")) g.toggleAttribute("data-on", g.dataset.branch === key);
    };
    const events = ["pointerover", "pointerleave", "focusin"];
    events.forEach((n) => el.addEventListener(n, on));
    return () => events.forEach((n) => el.removeEventListener(n, on));
  }, []);

  return (
    <svg ref={svg} aria-hidden="true" fill="none" strokeLinecap="round" className={`pointer-events-none absolute inset-0 size-full overflow-visible print:hidden ${line}`}>
      {branches.map((b, i) => (
        <g key={b.key} data-branch={b.key} style={{ "--i": i } as CSSProperties}>
          <path d={b.d} pathLength={1} className={`rm-branch ${b.state === "done" || b.state === "learning" ? "" : "rm-todo"}`} />
          <path d={b.d} pathLength={1} className="rm-pulse" />
        </g>
      ))}
      {finished > 0 && (
        <path d={outline} pathLength={1} strokeWidth="4" strokeDasharray={`${finished} 1`} className={`transition-[stroke-dasharray] duration-1000 ease-out motion-reduce:transition-none ${trace}`} />
      )}
    </svg>
  );
}

/**
 * The spine: dashes for the way ahead, a solid line as far as the learner has come (`to`, a stage's element id), and a
 * light that follows the scroll. The light is a sticky element, so it needs no script. On a phone the light is a ring, and
 * the stage numbers run a relay with it (`Runner`).
 */
export function Spine({ to }: { to: string | null }) {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const stage = to ? document.getElementById(to) : null;
    const list = stage?.parentElement;
    if (!stage || !list) return;
    const measure = () => {
      const hub = stage.querySelector<HTMLElement>("[data-hub]");
      setHeight(hub ? boxIn(hub, list).y : 0);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(list);
    return () => ro.disconnect();
  }, [to]);
  return (
    <span aria-hidden="true" className="absolute top-2 bottom-2 left-4 w-0 max-md:bottom-4 max-md:[clip-path:inset(-22px_-40px)] md:left-1/2">
      <span className="absolute inset-y-0 -left-px border-l-2 border-dashed border-brand-300 dark:border-brand-800" />
      <span className="absolute top-0 -left-[1.5px] w-[3px] rounded-full bg-brand-700 transition-[height] duration-1000 ease-out motion-reduce:transition-none dark:bg-brand-400" style={{ height: to ? height : 0 }} />
      <span className="rm-light sticky top-[55vh] block h-0 w-0 max-md:mt-11 motion-reduce:hidden md:top-[calc(55vh-9rem)] md:h-36 print:hidden">
        <span className="absolute bottom-0 -left-[2px] h-36 w-1 rounded-full bg-linear-to-b from-transparent to-brand-400 dark:to-brand-300" />
        <span className="absolute -bottom-[22px] -left-[22px] size-11 rounded-full border-[2.5px] border-brand-500 bg-background md:-bottom-1.5 md:-left-1.5 md:size-3 md:border-0 md:bg-white md:ring-[3px] md:ring-brand-500 dark:border-brand-300 dark:md:bg-brand-950 dark:md:ring-brand-300" />
      </span>
    </span>
  );
}

/**
 * A stage's number on a phone. It waits beside its stage until the ring on the spine reaches it, rides down with the ring,
 * and stops just above the next number, which the ring then picks up. Its track runs from its own place to there: 12 px
 * into this stage, and 56 px past its end (the 48 px gap between stages, 12 px in, less a 4 px space). Sticky, so it
 * follows the finger exactly and runs backwards on the way up. Under reduced motion it stays in its place.
 */
export function Runner({ code, badge }: { code: string; badge: string }) {
  return (
    <span aria-hidden="true" className="pointer-events-none absolute top-3 -bottom-14 left-0 z-10 w-8 group-last/stage:bottom-0 md:hidden">
      <span className={`absolute top-2.5 left-2.5 size-3 rounded-full ring-4 ring-background ${badge}`} />
      <span data-runner className={`top-[calc(55vh-1rem)] grid size-8 place-items-center rounded-full text-xs font-bold text-white ring-4 ring-background motion-safe:sticky ${badge}`}>{code}</span>
    </span>
  );
}
