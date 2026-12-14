"use client";
// FG-1: the moving parts a lesson figure is built from. Each draws one panel from its content and its state at the
// current step. Text-heavy parts are HTML so they wrap and stay readable at 360 px; geometric ones are small SVGs.
// Hidden items keep their space (opacity, not removal), so a figure never jumps in height as it plays.
// Motion is opacity, transform and stroke-dashoffset only, and stops under prefers-reduced-motion.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { codeLines, type Panel, type PanelState } from "@/lib/figure/figure";

type P<K extends Panel["kind"]> = { p: Extract<Panel, { kind: K }>; s: PanelState };

/** The accent for "this is what changed": brass, as on the rest of the site. */
export const HOT = "border-brass-500 bg-brass-100 text-zinc-950 dark:border-brass-400 dark:bg-brass-900/60 dark:text-brass-50";
const BOX = "border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100";
const EASE = "transition-[opacity,transform,background-color,border-color,color] duration-500 ease-out motion-reduce:transition-none";
const shown = (on: boolean) => (on ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1");
const fmt = (v: number | string) => (typeof v === "number" ? v.toLocaleString("en-US", { maximumFractionDigits: 3 }) : v);

const REDUCE = "(prefers-reduced-motion: reduce)";
const onMotionChange = (cb: () => void) => {
  const m = matchMedia(REDUCE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
/** True when the reader asked for less motion. False on the server. */
export const useReduced = () => useSyncExternalStore(onMotionChange, () => matchMedia(REDUCE).matches, () => false);
/** True only in a browser that allows motion: false on the server and under reduced motion. */
export const useMotionOk = () => useSyncExternalStore(onMotionChange, () => !matchMedia(REDUCE).matches, () => false);

/** A number that counts to its new value, so a change is seen, not just swapped. */
function CountUp({ value, digits }: { value: number; digits: number }) {
  const reduced = useReduced();
  const [v, setV] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (reduced) return;
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 700);
      setV(a + (value - a) * (1 - (1 - k) ** 3));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value, reduced]);
  return <>{(reduced ? value : v).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })}</>;
}

export function Tokens({ p, s }: P<"tokens">) {
  const wrap = useRef<HTMLDivElement>(null);
  const boxes = useRef<(HTMLSpanElement | null)[]>([]);
  const [paths, setPaths] = useState<string[]>([]);
  // Attention arcs join the tops of two boxes; boxes wrap on a phone, so measure them.
  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const draw = () => {
      const o = el.getBoundingClientRect();
      setPaths(
        s.arcs.map(([a, b]) => {
          const ra = boxes.current[a]?.getBoundingClientRect();
          const rb = boxes.current[b]?.getBoundingClientRect();
          if (!ra || !rb) return "";
          const x1 = ra.left + ra.width / 2 - o.left, y1 = ra.top - o.top;
          const x2 = rb.left + rb.width / 2 - o.left, y2 = rb.top - o.top;
          const lift = Math.min(28, 12 + Math.abs(x2 - x1) / 8);
          return `M${x1} ${y1} C${x1} ${Math.min(y1, y2) - lift} ${x2} ${Math.min(y1, y2) - lift} ${x2} ${y2}`;
        }),
      );
    };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [s.arcs]);
  return (
    <div ref={wrap} className="relative pt-8">
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible text-brass-500 dark:text-brass-400">
        {paths.map((d, i) => (
          <path key={`${d}-${i}`} d={d} pathLength={1} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="xp-fig-draw" />
        ))}
      </svg>
      <ul className="flex flex-wrap gap-x-1.5 gap-y-3">
        {p.tokens.map((t, i) => (
          <li key={i} className={`flex flex-col items-center ${EASE} ${shown(i < s.reveal)}`} style={{ transitionDelay: `${Math.min(i, 8) * 60}ms` }}>
            <span ref={(e) => { boxes.current[i] = e; }} className={`rounded border px-2 py-1 font-mono text-sm font-semibold ${EASE} ${s.highlight.includes(i) ? HOT : BOX}`}>
              {t}
            </span>
            {p.values && <span className={`mt-1 font-mono text-xs text-zinc-600 dark:text-zinc-400 ${EASE} ${shown(s.values)}`}>{fmt(p.values[i])}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Vector({ p, s }: P<"vector">) {
  return (
    <ul className="space-y-2">
      {p.rows.map((r, i) => (
        <li key={i} className={`${EASE} ${shown(i < s.reveal)}`}>
          <span className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">{r.label}</span>
          <span className="mt-1 flex flex-wrap gap-1">
            {r.cells.map((c, k) => (
              <span key={k} className={`min-w-11 rounded border px-1.5 py-0.5 text-center font-mono text-xs ${EASE} ${s.highlight.includes(i) ? HOT : BOX}`}>
                {fmt(c)}
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function Calc({ p, s }: P<"calc">) {
  return (
    <ol className="space-y-1 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap">
      {p.lines.map((l, i) => (
        <li key={i} className={`${EASE} ${shown(i < s.reveal)} ${i === s.reveal - 1 && i > 0 ? "font-semibold text-brand-800 dark:text-brand-200" : "text-zinc-800 dark:text-zinc-200"}`}>
          {l}
        </li>
      ))}
    </ol>
  );
}

export function Network({ p, s }: P<"network">) {
  const W = 300, H = 170, padX = p.inputs ? 74 : 20, padR = p.outputs ? 84 : 20;
  const cols = p.layers.map((n, li) => {
    const x = padX + (li * (W - padX - padR)) / (p.layers.length - 1);
    return Array.from({ length: n }, (_, k) => ({ x, y: H / 2 + (k - (n - 1) / 2) * Math.min(34, (H - 30) / Math.max(1, n - 1)) }));
  });
  const edges = cols.slice(0, -1).flatMap((col, li) => col.flatMap((a) => cols[li + 1].map((b) => ({ a, b, li }))));
  const pulse = s.flow;
  return (
    <div>
      <svg role="presentation" viewBox={`0 0 ${W} ${H}`} className="w-full">
        {edges.map(({ a, b }, i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className="stroke-zinc-300 dark:stroke-zinc-700" strokeWidth="1" />
        ))}
        {pulse &&
          edges.map(({ a, b, li }, i) => {
            const fwd = pulse === "forward";
            const delay = (fwd ? li : p.layers.length - 2 - li) * 0.45;
            return (
              <line
                key={`${pulse}-${i}`}
                x1={fwd ? a.x : b.x}
                y1={fwd ? a.y : b.y}
                x2={fwd ? b.x : a.x}
                y2={fwd ? b.y : a.y}
                pathLength={1}
                strokeWidth="2"
                strokeLinecap="round"
                className={`xp-fig-pulse motion-reduce:hidden ${fwd ? "stroke-brand-500" : "stroke-brass-500"}`}
                style={{ animationDelay: `${delay}s` }}
              />
            );
          })}
        {cols.map((col, li) =>
          col.map((n, k) => (
            <circle
              key={`${li}-${k}`}
              cx={n.x}
              cy={n.y}
              r="9"
              strokeWidth="2"
              className={`${EASE} ${s.active === li ? "fill-brass-200 stroke-brass-600 dark:fill-brass-800" : "fill-white stroke-brand-800 dark:fill-zinc-950 dark:stroke-brand-300"}`}
            />
          )),
        )}
        {p.inputs?.map((t, k) => (
          <text key={`i${k}`} x={cols[0][k].x - 15} y={cols[0][k].y + 4} textAnchor="end" className="fill-zinc-700 text-[11px] dark:fill-zinc-300">
            {t}
          </text>
        ))}
        {p.outputs?.map((t, k) => (
          <text key={`o${k}`} x={cols.at(-1)![k].x + 15} y={cols.at(-1)![k].y + 4} className="fill-zinc-700 text-[11px] dark:fill-zinc-300">
            {t}
          </text>
        ))}
      </svg>
      <p className={`mt-1 min-h-6 text-sm ${EASE} ${shown(!!s.note)}`}>
        {s.note && <span className={`rounded border px-1.5 py-0.5 font-mono text-xs ${HOT}`}>{s.note}</span>}
      </p>
    </div>
  );
}

export function Bars({ p, s }: P<"bars">) {
  const max = p.max ?? Math.max(...p.items.map((i) => i.value), ...Object.values(s.set), 1);
  const digits = p.digits ?? (p.items.some((i) => !Number.isInteger(i.value)) ? 2 : 0);
  return (
    <ul className="space-y-2.5">
      {p.items.map((it, i) => {
        const on = i < s.reveal;
        const v = s.set[it.label] ?? it.value;
        const hot = s.highlight.includes(i);
        return (
          <li key={i} className="grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)_auto] items-center gap-2 text-sm">
            <span className={`truncate font-medium ${hot ? "text-brass-800 dark:text-brass-200" : ""}`}>{it.label}</span>
            <span className="h-4 overflow-hidden rounded-sm border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-950">
              <span
                className={`block h-full origin-left transition-transform duration-700 ease-out motion-reduce:transition-none ${hot ? "bg-brass-400" : "bg-brand-500"}`}
                style={{ transform: `scaleX(${on ? v / max : 0})` }}
              />
            </span>
            <span className={`w-14 text-right font-mono text-xs tabular-nums ${EASE} ${shown(on)}`}>
              <CountUp value={on ? v : 0} digits={digits} />
              {p.unit}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function Line({ p, s }: P<"line">) {
  const W = 300, H = 150, L = 34, B = 24;
  const lo = Math.min(...p.points), hi = Math.max(...p.points);
  const pts = p.points.map((v, i) => [L + (i * (W - L - 8)) / (p.points.length - 1), 24 + (1 - (v - lo) / (hi - lo || 1)) * (H - B - 30)] as const);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const k = s.reveal <= 1 ? 0 : (s.reveal - 1) / (p.points.length - 1);
  const tip = s.reveal > 0 ? pts[s.reveal - 1] : null;
  return (
    <svg role="presentation" viewBox={`0 0 ${W} ${H}`} className="w-full">
      <path d={`M${L} 6 V${H - B} H${W - 4}`} fill="none" className="stroke-zinc-400 dark:stroke-zinc-600" strokeWidth="1.5" />
      <text x={L - 6} y={28} textAnchor="end" className="fill-zinc-600 font-mono text-[10px] dark:fill-zinc-400">{fmt(hi)}</text>
      <text x={L - 6} y={H - B} textAnchor="end" className="fill-zinc-600 font-mono text-[10px] dark:fill-zinc-400">{fmt(lo)}</text>
      {p.y && <text x={L + 6} y={14} className="fill-zinc-600 text-[11px] dark:fill-zinc-400">{p.y}</text>}
      {p.x && <text x={W - 4} y={H - 6} textAnchor="end" className="fill-zinc-600 text-[11px] dark:fill-zinc-400">{p.x}</text>}
      <path d={d} pathLength={1} fill="none" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" className="stroke-brand-600 transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none dark:stroke-brand-300" style={{ strokeDasharray: 1, strokeDashoffset: 1 - k }} />
      {tip && <circle cx={tip[0]} cy={tip[1]} r="4" className="fill-brass-400 transition-[cx,cy] duration-1000 ease-out motion-reduce:transition-none" />}
      {tip && <text x={Math.min(tip[0] + 7, W - 40)} y={tip[1] - 7} className="fill-zinc-800 font-mono text-[11px] font-semibold dark:fill-zinc-200">{fmt(p.points[s.reveal - 1])}</text>}
    </svg>
  );
}

export function Scatter({ p, s }: P<"scatter">) {
  const W = 300, H = 190;
  const at = (x: number, y: number) => [10 + (x / 100) * (W - 20), 10 + (1 - y / 100) * (H - 20)] as const;
  const q = p.query ? at(p.query.x, p.query.y) : null;
  return (
    <svg role="presentation" viewBox={`0 0 ${W} ${H}`} className="w-full">
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="8" fill="none" strokeDasharray="3 4" className="stroke-zinc-300 dark:stroke-zinc-700" />
      {q && s.query &&
        s.links.map((i) => {
          const [x, y] = at(p.points[i].x, p.points[i].y);
          return <line key={`l${i}`} x1={q[0]} y1={q[1]} x2={x} y2={y} pathLength={1} strokeWidth="2" strokeDasharray="1" className="xp-fig-draw stroke-brass-500" />;
        })}
      {p.points.map((pt, i) => {
        const [x, y] = at(pt.x, pt.y);
        const hot = s.highlight.includes(i);
        const right = x < W * 0.6;
        return (
          <g key={i} className={`${EASE} ${i < s.reveal ? "opacity-100" : "opacity-0"}`}>
            <circle cx={x} cy={y} r={hot ? 7 : 5.5} strokeWidth="2" className={hot ? "fill-brass-300 stroke-brass-700" : "fill-brand-100 stroke-brand-700 dark:fill-brand-900 dark:stroke-brand-300"} />
            <text x={right ? x + 10 : x - 10} y={y + 4} textAnchor={right ? "start" : "end"} className={`text-[11px] ${hot ? "fill-zinc-950 font-semibold dark:fill-white" : "fill-zinc-700 dark:fill-zinc-300"}`}>
              {pt.label}
            </text>
          </g>
        );
      })}
      {q && p.query && (
        <g className={`${EASE} ${s.query ? "opacity-100" : "opacity-0"}`}>
          <rect x={q[0] - 7} y={q[1] - 7} width="14" height="14" transform={`rotate(45 ${q[0]} ${q[1]})`} strokeWidth="2" className="fill-brass-400 stroke-brass-800" />
          <text x={q[0] < W * 0.6 ? q[0] + 12 : q[0] - 12} y={q[1] - 10} textAnchor={q[0] < W * 0.6 ? "start" : "end"} className="fill-zinc-950 text-[11px] font-semibold dark:fill-white">
            {p.query.label}
          </text>
        </g>
      )}
    </svg>
  );
}

export function Code({ p, s }: P<"code">) {
  // A div, not a pre: the lesson text styles every pre inside it, which would turn this panel light.
  return (
    <div className="rounded-2xl bg-zinc-950 p-3 font-mono text-[12px] leading-5 text-zinc-100 sm:text-[13px] sm:leading-6">
      {codeLines(p.code).map((l, i) => (
        <span key={i} className={`-mx-3 block border-l-4 px-3 break-words whitespace-pre-wrap ${EASE} ${s.highlight.includes(i) ? "border-brass-400 bg-brand-800" : "border-transparent"}`}>
          {l || " "}
        </span>
      ))}
    </div>
  );
}

export function Cycle({ p, s }: P<"cycle">) {
  return (
    <ol className="flex flex-wrap items-center gap-x-1 gap-y-2">
      {p.nodes.map((n, i) => (
        <li key={i} className="flex items-center gap-1">
          <span className={`rounded-2xl border-2 px-3 py-2 text-sm font-semibold ${EASE} ${s.active === i ? `${HOT} scale-105` : BOX}`}>{n}</span>
          <span aria-hidden className="text-zinc-500">{i < p.nodes.length - 1 ? "→" : "↺"}</span>
        </li>
      ))}
    </ol>
  );
}

export function Pipeline({ p, s }: P<"pipeline">) {
  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:items-start">
      {p.stages.map((st, i) => (
        <li key={i} className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-start">
          <div className="flex-1">
            <span className={`block rounded-2xl border-2 px-3 py-2 text-center text-sm font-semibold ${EASE} ${s.active === i ? HOT : BOX}`}>{st}</span>
            <span className={`mt-1.5 block text-center font-mono text-xs text-brass-800 dark:text-brass-200 ${EASE} ${shown(s.active === i && !!s.packet)}`}>{s.active === i ? s.packet : " "}</span>
          </div>
          {i < p.stages.length - 1 && <span aria-hidden className="self-center text-zinc-500 sm:mt-2 sm:self-start">↓<span className="sr-only"> then</span></span>}
        </li>
      ))}
    </ol>
  );
}

export function Chat({ p, s }: P<"chat">) {
  return (
    <ul className="flex flex-col gap-2">
      {p.messages.map((m, i) => {
        const parts = m.mark ? m.text.split(m.mark) : [m.text];
        return (
          <li
            key={i}
            className={`max-w-[90%] rounded-2xl px-3.5 py-2 text-sm leading-6 ${EASE} ${shown(i < s.reveal)} ${m.from === "user" ? "self-end rounded-br-sm bg-brand-700 text-white" : `self-start rounded-bl-sm border ${BOX}`}`}
          >
            {parts.map((t, k) => (
              <span key={k}>
                {t}
                {k < parts.length - 1 && <strong className="rounded bg-brass-200 px-1 text-zinc-950 dark:bg-brass-700 dark:text-white">{m.mark}</strong>}
              </span>
            ))}
          </li>
        );
      })}
    </ul>
  );
}

export function Card({ p, s }: P<"card">) {
  return (
    <div className={`rounded-2xl border-2 p-3 ${p.tone === "code" ? "border-brand-500 bg-brand-50 dark:border-brand-600 dark:bg-brand-950" : BOX}`}>
      {p.lines.map((l, i) => (
        <p key={i} className={`${EASE} ${shown(i < s.reveal)} ${p.tone === "code" ? "font-mono text-[13px] leading-6" : "text-sm leading-6"} ${i === 0 ? "font-semibold" : "text-zinc-700 dark:text-zinc-300"}`}>
          {l}
        </p>
      ))}
    </div>
  );
}
