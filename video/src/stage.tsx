// VID-1: what the stage draws. Every thing has its own entrance (cards rise, arrows draw, vectors grow from the
// origin, numbers tick into place, code types itself), glides when moved and fades when hidden. Positions are world
// units (16 x 9 per screen); the camera in Explainer.tsx frames them.
import type React from "react";
import { Easing, interpolate, interpolateColors, spring } from "remotion";
import { FPS, type Key, type Live, type Tone, U } from "./data";
import { C, FONT, MONO, SANS } from "./theme";

export const TONE: Record<Tone, string> = { sea: C.sea, brass: C.brass, mist: "#E8F2F0", red: "#F2917F", dim: "rgba(232,242,240,0.38)" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const pop = (frame: number, delay = 0) => spring({ frame: frame - delay, fps: FPS, config: { damping: 18, mass: 0.7, stiffness: 140 } });
const glide = (frame: number) => interpolate(frame, [0, 26], [0, 1], { ...clamp, easing: Easing.bezier(0.33, 0, 0.15, 1) });

/** The state of a thing at this frame: its keys blended by an eased glide from the previous one. */
export function stateAt(t: Live, frame: number): Key {
  let k = t.keys[0];
  for (let i = 1; i < t.keys.length && t.keys[i].f <= frame; i++) {
    const a = k;
    const b = t.keys[i];
    const p = glide(frame - b.f);
    const mix = (x?: number, y?: number) => (x === undefined || y === undefined ? y ?? x : x + (y - x) * p);
    k = { f: b.f, x: mix(a.x, b.x)!, y: mix(a.y, b.y)!, angle: mix(a.angle, b.angle), length: mix(a.length, b.length), value: mix(a.value, b.value) };
  }
  return k;
}

export function toneAt(t: Live, frame: number): string {
  let color = TONE[t.tones[0].tone];
  for (let i = 1; i < t.tones.length && t.tones[i].f <= frame; i++) {
    color = interpolateColors(frame - t.tones[i].f, [0, 12], [color, TONE[t.tones[i].tone]]);
  }
  return color;
}

/** Rough size in world units, for laying arrows between things. */
export function sizeOf(t: Live["def"]): [number, number] {
  const n = (t.text ?? "").length;
  switch (t.type) {
    case "card": {
      const w = t.w ?? Math.min(10, n * 0.17 + 1);
      const lines = Math.max(1, Math.ceil((n * 0.17) / (w - 0.7)));
      return [w, 0.55 + lines * 0.42 + (t.sub ? 0.4 : 0)];
    }
    case "node":
      return [Math.max(2.6, n * 0.17 + 1.3), 1.1];
    case "chip":
      return [n * 0.155 + 0.75, 0.72];
    case "numbers":
      return [(t.values?.length ?? 0) * 1.05 + 1.3, 0.9];
    case "label":
      return [n * 0.15, 0.5];
    default:
      return [2, 1];
  }
}

/** The common wrapper: placed by centre, rises and fades in when born, fades when it dies. */
function Placed({ k, life, children, rise = true }: { k: Key; life: { born: number; died: number | null; frame: number }; children: React.ReactNode; rise?: boolean }) {
  const p = pop(life.frame - life.born);
  const out = life.died === null ? 1 : interpolate(life.frame - life.died, [0, 10], [1, 0], clamp);
  return (
    <div
      style={{
        position: "absolute",
        left: k.x * U,
        top: k.y * U,
        transform: `translate(-50%, -50%) translateY(${rise ? (1 - p) * 26 : 0}px) scale(${(0.94 + 0.06 * p) * (0.96 + 0.04 * out)})`,
        opacity: Math.min(p, out),
      }}
    >
      {children}
    </div>
  );
}

function Strike({ t, frame, color }: { t: Live; frame: number; color: string }) {
  if (t.struck === null || frame < t.struck) return null;
  const p = interpolate(frame - t.struck, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <div style={{ position: "absolute", left: -10, top: "52%", height: 5, width: `calc(${p * 100}% + ${p * 20}px)`, background: color, borderRadius: 3 }} />;
}

export function ThingView({ t, frame, all }: { t: Live; frame: number; all: Map<string, Live> }) {
  if (frame < t.born || (t.died !== null && frame > t.died + 12)) return null;
  const d = t.def;
  const k = stateAt(t, frame);
  const color = toneAt(t, frame);
  const life = { born: t.born, died: t.died, frame };
  const age = frame - t.born;
  switch (d.type) {
    case "title": {
      const words = (d.text ?? "").split(" ");
      return (
        <Placed k={k} life={life} rise={false}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: d.size ?? 84, color, whiteSpace: "nowrap", letterSpacing: "-0.01em", position: "relative" }}>
            {words.map((w, i) => {
              const p = pop(age, i * 3);
              return (
                <span key={i} style={{ display: "inline-block", marginRight: "0.28em", transform: `translateY(${(1 - p) * 0.5}em)`, opacity: p }}>
                  {w}
                </span>
              );
            })}
          </div>
        </Placed>
      );
    }
    case "label":
      return (
        <Placed k={k} life={life}>
          <div style={{ fontFamily: MONO, fontSize: 32, color, whiteSpace: "nowrap", position: "relative", letterSpacing: "0.01em" }}>
            {d.text}
            <Strike t={t} frame={frame} color={TONE.red} />
          </div>
        </Placed>
      );
    case "card": {
      const [w] = sizeOf(d);
      return (
        <Placed k={k} life={life}>
          <div style={{ width: w * U, boxSizing: "border-box", padding: "20px 28px", border: `2px solid ${color}`, borderRadius: 6, background: `color-mix(in srgb, ${color} 9%, ${C.ink})`, position: "relative" }}>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.22, color: "#fff" }}>{d.text}</div>
            {d.sub && <div style={{ fontFamily: MONO, fontSize: 24, color, marginTop: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>{d.sub}</div>}
            <Strike t={t} frame={frame} color={TONE.red} />
          </div>
        </Placed>
      );
    }
    case "node": {
      const [w, h] = sizeOf(d);
      return (
        <Placed k={k} life={life}>
          <div style={{ width: w * U, height: h * U, clipPath: "polygon(14% 0, 86% 0, 100% 50%, 86% 100%, 14% 100%, 0 50%)", background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: w * U - 6, height: h * U - 6, clipPath: "polygon(14% 0, 86% 0, 100% 50%, 86% 100%, 14% 100%, 0 50%)", background: `color-mix(in srgb, ${color} 16%, ${C.ink})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONO, fontSize: 32, color: "#fff", whiteSpace: "nowrap" }}>
              {d.text}
            </div>
          </div>
        </Placed>
      );
    }
    case "chip":
      return (
        <Placed k={k} life={life}>
          <div style={{ fontFamily: MONO, fontSize: 32, color: "#fff", whiteSpace: "nowrap", padding: "12px 24px", borderRadius: 999, border: `2px solid ${color}`, background: `color-mix(in srgb, ${color} 18%, ${C.ink})` }}>{d.text}</div>
        </Placed>
      );
    case "numbers": {
      const vals = d.values ?? [];
      return (
        <Placed k={k} life={life}>
          <div style={{ fontFamily: MONO, fontSize: 34, color, whiteSpace: "nowrap", display: "flex", gap: 22, alignItems: "center", padding: "14px 24px", border: `2px solid ${color}`, borderRadius: 6, background: `color-mix(in srgb, ${color} 8%, ${C.ink})` }}>
            <span style={{ opacity: 0.6 }}>[</span>
            {vals.map((v, i) => {
              const settle = 10 + i * 4;
              // Before it settles, a number flickers through values: the vector being computed.
              const shown = age < settle ? (Math.sin((age + i * 7) * 12.9898) * 0.99).toFixed(2) : v.toFixed(2);
              return (
                <span key={i} style={{ opacity: interpolate(age, [i * 2, i * 2 + 6], [0, 1], clamp), minWidth: 100, textAlign: "right" }}>
                  {shown.replace("-", "−")}
                </span>
              );
            })}
            <span style={{ opacity: 0.6 }}>… ]</span>
          </div>
        </Placed>
      );
    }
    case "code": {
      const code = d.code ?? "";
      const typed = code.slice(0, Math.floor(Math.max(0, age - 4) * 1.6));
      return (
        <Placed k={k} life={life}>
          <pre style={{ margin: 0, fontFamily: MONO, fontSize: 30, lineHeight: 1.5, color: "#E8F2F0", padding: "26px 32px", background: "rgba(0,0,0,0.35)", border: `2px solid ${C.line}`, borderRadius: 6, minWidth: 640 }}>
            {typed}
            <span style={{ opacity: Math.floor(age / 15) % 2 ? 0 : 1, color: C.sea }}>▍</span>
          </pre>
        </Placed>
      );
    }
    case "bar": {
      const w = (d.w ?? 10) * U;
      const v = k.value ?? 0;
      return (
        <Placed k={k} life={life}>
          <div style={{ width: w, position: "relative" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 32, color: "#fff", marginBottom: 10 }}>
              <span>{d.label}</span>
              <span style={{ fontFamily: MONO, color }}>{v.toFixed(2)}</span>
            </div>
            <div style={{ height: 22, background: "rgba(255,255,255,0.08)", borderRadius: 3 }}>
              <div style={{ height: "100%", width: `${v * 100}%`, background: color, borderRadius: 3 }} />
            </div>
          </div>
        </Placed>
      );
    }
    case "scale": {
      const w = (d.w ?? 6) * U;
      const lo = d.min ?? 0;
      const hi = d.max ?? 1;
      const pos = (v: number) => ((v - lo) / (hi - lo)) * w;
      const [b0, b1] = d.band ?? [lo, hi];
      const sweep = interpolate(age, [8, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const ticks = [lo, (lo + hi) / 2, hi];
      return (
        <Placed k={k} life={life}>
          <div style={{ width: w, height: 110, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 3, background: "rgba(255,255,255,0.4)" }} />
            <div style={{ position: "absolute", left: pos(b0), top: 18, height: 27, width: (pos(b1) - pos(b0)) * sweep, background: C.sea, opacity: 0.85, borderRadius: 3 }} />
            {ticks.map((v) => (
              <div key={v} style={{ position: "absolute", left: pos(v), top: 22, height: 19, width: 3, background: "rgba(255,255,255,0.6)" }}>
                <div style={{ position: "absolute", top: 26, left: 0, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 26, color: TONE.dim }}>{String(v).replace("-", "−")}</div>
              </div>
            ))}
            {d.label && (
              <div style={{ position: "absolute", left: (pos(b0) + pos(b1)) / 2, top: -26, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 26, color: C.sea, whiteSpace: "nowrap", opacity: sweep }}>{d.label}</div>
            )}
          </div>
        </Placed>
      );
    }
    case "axes": {
      const w = (d.w ?? 6) * U;
      const h = (d.h ?? 4) * U;
      const p = interpolate(age, [0, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const out = t.died === null ? 1 : interpolate(frame - t.died, [0, 10], [1, 0], clamp);
      return (
        <svg style={{ position: "absolute", left: k.x * U - w / 2, top: k.y * U - h / 2, overflow: "visible", opacity: out }} width={w} height={h}>
          {Array.from({ length: Math.floor(w / 60) + 1 }, (_, i) => (
            <line key={`v${i}`} x1={i * 60 + ((w / 2) % 60)} x2={i * 60 + ((w / 2) % 60)} y1={0} y2={h} stroke="rgba(127,209,199,0.08)" strokeWidth={1} opacity={p} />
          ))}
          {Array.from({ length: Math.floor(h / 60) + 1 }, (_, i) => (
            <line key={`h${i}`} y1={i * 60 + ((h / 2) % 60)} y2={i * 60 + ((h / 2) % 60)} x1={0} x2={w} stroke="rgba(127,209,199,0.08)" strokeWidth={1} opacity={p} />
          ))}
          <line x1={w / 2 - (w / 2) * p} x2={w / 2 + (w / 2) * p} y1={h / 2} y2={h / 2} stroke="rgba(232,242,240,0.45)" strokeWidth={2.5} />
          <line y1={h / 2 - (h / 2) * p} y2={h / 2 + (h / 2) * p} x1={w / 2} x2={w / 2} stroke="rgba(232,242,240,0.45)" strokeWidth={2.5} />
          <circle cx={w / 2} cy={h / 2} r={6} fill="#E8F2F0" opacity={p} />
        </svg>
      );
    }
    case "vector": {
      const ax = all.get(d.on ?? "");
      if (!ax) return null;
      const o = stateAt(ax, frame);
      const grow = interpolate(age, [0, 20], [0, 1], { ...clamp, easing: Easing.bezier(0.2, 0.9, 0.3, 1) });
      const out = t.died === null ? 1 : interpolate(frame - t.died, [0, 10], [1, 0], clamp);
      const a = ((k.angle ?? 0) * Math.PI) / 180;
      const len = (k.length ?? 1) * U * grow;
      const [x0, y0] = [o.x * U, o.y * U];
      const [x1, y1] = [x0 + Math.cos(a) * len, y0 - Math.sin(a) * len];
      const head = 22;
      const hx = (s: number) => x1 - Math.cos(a + s) * head;
      const hy = (s: number) => y1 + Math.sin(a + s) * head;
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={6} strokeLinecap="round" />
            {grow > 0.05 && <polygon points={`${x1},${y1} ${hx(0.42)},${hy(0.42)} ${hx(-0.42)},${hy(-0.42)}`} fill={color} />}
          </svg>
          {d.label && (
            <div style={{ position: "absolute", left: x1 + Math.cos(a) * 26, top: y1 - Math.sin(a) * 26, transform: `translate(${Math.cos(a) >= 0 ? "0" : "-100%"}, -50%)`, fontFamily: MONO, fontSize: 30, color, whiteSpace: "nowrap", opacity: interpolate(age, [12, 20], [0, 1], clamp) * out }}>
              {d.label}
            </div>
          )}
        </>
      );
    }
    case "angle": {
      const ax = all.get(d.on ?? "");
      if (!ax) return null;
      const o = stateAt(ax, frame);
      const r = 1.25 * U;
      const p = interpolate(age, [0, 18], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const a0 = (Number(d.from) * Math.PI) / 180;
      const a1 = a0 + ((Number(d.to) - Number(d.from)) * Math.PI * p) / 180;
      const [cx, cy] = [o.x * U, o.y * U];
      const pt = (a: number, rr = r) => `${cx + Math.cos(a) * rr},${cy - Math.sin(a) * rr}`;
      const mid = (a0 + (Number(d.to) * Math.PI) / 180) / 2;
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
            <path d={`M ${pt(a0)} A ${r} ${r} 0 0 0 ${pt(a1)}`} fill="none" stroke={C.brass} strokeWidth={4} />
          </svg>
          {d.label && (
            <div style={{ position: "absolute", left: cx + Math.cos(mid) * (r + 30), top: cy - Math.sin(mid) * (r + 30), transform: "translate(0, -50%)", fontFamily: MONO, fontSize: 28, color: C.brass, opacity: p }}>{d.label}</div>
          )}
        </>
      );
    }
    case "arrow": {
      const a = all.get(String(d.from));
      const b = all.get(String(d.to));
      if (!a || !b) return null;
      const [pa, pb] = [stateAt(a, frame), stateAt(b, frame)];
      const [sa, sb] = [sizeOf(a.def), sizeOf(b.def)];
      // Leave each box at its edge, along the line between centres, with a small gap.
      const edge = (p: Key, s: [number, number], dx: number, dy: number, gap: number) => {
        const tx = dx ? s[0] / 2 / Math.abs(dx) : Infinity;
        const ty = dy ? s[1] / 2 / Math.abs(dy) : Infinity;
        const tt = Math.min(tx, ty) + gap / Math.hypot(dx, dy);
        return [(p.x + dx * tt) * U, (p.y + dy * tt) * U];
      };
      const dx = pb.x - pa.x;
      const dy = pb.y - pa.y;
      const [x0, y0] = edge(pa, sa, dx, dy, 0.18);
      const [x1, y1] = edge(pb, sb, -dx, -dy, 0.18);
      const len = Math.hypot(x1 - x0, y1 - y0);
      const draw = interpolate(age, [0, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const out = t.died === null ? 1 : interpolate(frame - t.died, [0, 10], [1, 0], clamp);
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const ex = x0 + (x1 - x0) * draw;
      const ey = y0 + (y1 - y0) * draw;
      const head = 18;
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
            <line x1={x0} y1={y0} x2={ex} y2={ey} stroke={color} strokeWidth={4} strokeDasharray={d.dashed ? "14 12" : undefined} strokeLinecap="round" />
            {draw > 0.9 && (
              <polygon
                points={`${x1},${y1} ${x1 - Math.cos(ang - 0.45) * head},${y1 - Math.sin(ang - 0.45) * head} ${x1 - Math.cos(ang + 0.45) * head},${y1 - Math.sin(ang + 0.45) * head}`}
                fill={color}
              />
            )}
          </svg>
          {d.label && len > 0 && (
            <div style={{ position: "absolute", left: (x0 + x1) / 2, top: (y0 + y1) / 2 - 34, transform: "translate(-50%, -50%)", fontFamily: MONO, fontSize: 26, color, whiteSpace: "nowrap", opacity: interpolate(age, [10, 18], [0, 1], clamp) * out, background: C.ink, padding: "2px 10px" }}>
              {d.label}
            </div>
          )}
        </>
      );
    }
  }
}
