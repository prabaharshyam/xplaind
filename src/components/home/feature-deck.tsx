"use client";

import Link from "next/link";
import { type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon } from "@/components/art/icons";
import { primaryButton, primaryButtonSm, secondaryButton } from "@/components/ui";

/** How long each card stays in front while the deck turns by itself. */
const DWELL = 6500;

export type DeckTone = "violet" | "emerald" | "sky" | "amber" | "rose" | "teal";

export type DeckCard = {
  id: string;
  /** Short name on the tab. */
  tab: string;
  eyebrow: string;
  title: string;
  text: string;
  points?: string[];
  cta: { href: string; label: string };
  more?: { href: string; label: string };
  tone: DeckTone;
  visual: ReactNode;
  /** AQ-2: the visual brings its own frame (a framed screenshot), so it sits on the card without the white tile. */
  bare?: boolean;
};

const TONE: Record<DeckTone, string> = {
  // One quiet surface for every card: the stack reads from its offset and hairline, and the colour
  // stays in the small product previews on each card.
  violet: "bg-zinc-50 dark:bg-zinc-900",
  emerald: "bg-zinc-50 dark:bg-zinc-900",
  sky: "bg-zinc-50 dark:bg-zinc-900",
  amber: "bg-zinc-50 dark:bg-zinc-900",
  rose: "bg-zinc-50 dark:bg-zinc-900",
  teal: "bg-zinc-50 dark:bg-zinc-900",
};

/** Where a card sits relative to the one in front: 0 is the front, 1 to 3 fan out behind, the last has just left. */
function pose(offset: number, count: number): React.CSSProperties {
  if (offset === 0) return { transform: "translate3d(0,0,0) rotate(0deg) scale(1)", opacity: 1, zIndex: count + 1 };
  if (offset === count - 1) return { transform: "translate3d(-115%, 6%, 0) rotate(-9deg) scale(0.96)", opacity: 0, zIndex: count + 2 };
  const k = Math.min(offset, 4);
  return {
    transform: `translate3d(${k * 3.2}%, ${k * 2.2}%, 0) rotate(${k * 2.4}deg) scale(${1 - k * 0.035})`,
    opacity: k > 3 ? 0 : 1,
    zIndex: count - offset,
  };
}

/**
 * UX-4: the home page's features as a deck of cards. Tabs pick a card; the one in front slides away
 * and the next comes forward from the fanned stack. Swipe on phones. Under reduced motion the cards
 * simply swap, and the deck never moves by itself.
 */
/** UX-21: also used on /pricing for what Pro gives, so the tab list can be named. */
export function FeatureDeck({ cards, label = "Features" }: { cards: DeckCard[]; label?: string }) {
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const base = useId();
  const n = cards.length;

  const go = (i: number, focus = false) => {
    const next = (i + n) % n;
    setActive(next);
    setTouched(true);
    if (focus) tabs.current[next]?.focus();
  };

  // Gentle autoplay while the deck is on screen, until the visitor touches it. Never under reduced motion.
  // MO-8: one timer per card, shown as a line filling under the tab (Wispr), so the visitor sees when it will turn.
  const [visible, setVisible] = useState(false);
  const [still, setStill] = useState(true);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setStill(matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const playing = visible && !touched && !still;
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => document.visibilityState === "visible" && setActive((a) => (a + 1) % n), DWELL);
    return () => window.clearTimeout(t);
  }, [playing, active, n]);

  // MO-8: on wide screens one pill slides behind the chosen tab (Wispr's sliding indicator).
  const list = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const el = list.current;
    if (!el) return;
    const place = () => {
      const t = tabs.current[active];
      setPill(t ? { x: t.offsetLeft, w: t.offsetWidth } : null);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    return () => ro.disconnect();
  }, [active]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    go(to, true);
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse") return;
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - start.y) * 1.5) go(active + (dx < 0 ? 1 : -1));
  };

  return (
    <div ref={root} onPointerEnter={() => setTouched(true)}>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        className="no-scrollbar relative -mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:rounded-full md:border md:border-zinc-200 md:bg-white md:p-1.5 md:dark:border-zinc-800 md:dark:bg-zinc-900"
      >
        {cards.map((c, i) => {
          const on = i === active;
          return (
            <button
              key={c.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`${base}-tab-${c.id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`${base}-panel-${c.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => go(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={`relative z-10 min-h-11 shrink-0 overflow-hidden rounded-full px-4 text-sm font-medium whitespace-nowrap transition active:scale-[0.97] md:flex-1 ${
                on
                  ? "bg-zinc-900 text-white shadow-sm md:bg-transparent md:shadow-none dark:bg-white dark:text-zinc-900 md:dark:bg-transparent"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100 md:border-transparent md:bg-transparent dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-white/10 md:dark:bg-transparent"
              }`}
            >
              {c.tab}
              {on && playing && (
                <span aria-hidden="true" key={active} style={{ animationDuration: `${DWELL}ms` }} className="xp-tab-progress absolute right-5 bottom-1.5 left-5 h-px rounded-full bg-white/60 dark:bg-zinc-900/50" />
              )}
            </button>
          );
        })}
        {pill && (
          <span
            aria-hidden="true"
            style={{ translate: `${pill.x}px 0`, width: pill.w }}
            className="pointer-events-none absolute top-1.5 bottom-1.5 left-0 hidden rounded-full bg-zinc-900 shadow-sm transition-[translate,width] duration-[450ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:block dark:bg-white"
          />
        )}
      </div>

      <div className="relative mt-8 overflow-x-clip pr-3 pb-4 md:mt-12 md:pr-10 md:pb-8" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (drag.current = null)}>
        <div className="grid grid-cols-[minmax(0,1fr)] [&>*]:[grid-area:1/1]">
          {cards.map((c, i) => {
            const offset = (i - active + n) % n;
            const front = offset === 0;
            return (
              <article
                key={c.id}
                id={`${base}-panel-${c.id}`}
                role="tabpanel"
                aria-labelledby={`${base}-tab-${c.id}`}
                aria-hidden={!front}
                inert={!front}
                data-front={front || undefined}
                style={pose(offset, n)}
                className={`deck-card grid min-w-0 origin-bottom-left grid-cols-[minmax(0,1fr)] content-start gap-4 rounded-3xl p-5 shadow-[0_24px_48px_-28px_rgba(0,0,0,0.22),0_8px_20px_-14px_rgba(0,0,0,0.12)] ring-1 ring-zinc-200 dark:ring-zinc-800 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:content-normal md:items-center md:gap-8 md:p-10 ${TONE[c.tone]}`}
              >
                <div>
                  <p className="hidden text-sm font-semibold text-zinc-700 md:block dark:text-zinc-300">{c.eyebrow}</p>
                  <h3 className="text-xl leading-tight font-semibold tracking-tight text-balance md:mt-2 md:text-3xl">{c.title}</h3>
                  <p className="mt-2 line-clamp-3 text-base leading-7 text-zinc-800 md:mt-3 md:line-clamp-none md:text-lg md:leading-8 dark:text-zinc-200">{c.text}</p>
                  {c.points && (
                    <ul className="mt-4 hidden flex-col gap-2 md:flex">
                      {c.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5 leading-7">
                          <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-white/80 text-zinc-900 dark:bg-white/15 dark:text-white">
                            <Icon name="tick" size={12} />
                          </span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 md:mt-6 md:gap-3">
                    <span className="contents md:hidden">
                      <Link href={c.cta.href} className={primaryButtonSm}>
                        {c.cta.label}
                      </Link>
                    </span>
                    <span className="hidden md:contents">
                      <Link href={c.cta.href} className={primaryButton}>
                        {c.cta.label}
                      </Link>
                    </span>
                    {c.more && (
                      <>
                        {/* Phones: a quiet text link, so both actions fit on one line. */}
                        <Link href={c.more.href} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold whitespace-nowrap text-zinc-900 underline-offset-4 hover:underline md:hidden dark:text-white">
                          {c.more.label} <span aria-hidden="true">→</span>
                        </Link>
                        <span className="hidden md:contents">
                          <Link href={c.more.href} className={`${secondaryButton} bg-white/70 dark:bg-white/10`}>
                            {c.more.label}
                          </Link>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                {c.bare ? (
                  <div className="deck-visual min-w-0">{c.visual}</div>
                ) : (
                  <div className="deck-visual min-w-0 overflow-hidden rounded-2xl bg-white p-3 shadow-sm ring-1 ring-zinc-200 md:overflow-visible md:p-6 dark:bg-zinc-950 dark:ring-zinc-800">{c.visual}</div>
                )}
              </article>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3 md:hidden" aria-hidden="true">
        {cards.map((c, i) => (
          <span key={c.id} className={`h-1.5 rounded-full transition-colors ${i === active ? "w-6 bg-zinc-900 dark:bg-white" : "w-1.5 bg-zinc-300 dark:bg-zinc-700"}`} />
        ))}
      </div>
    </div>
  );
}
