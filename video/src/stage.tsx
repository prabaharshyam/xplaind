// VID-1: what the stage draws, on a white ground. Every thing has a bouncy entrance (cards rise, arrows draw,
// vectors grow from the origin, numbers tick into place, code types itself) with a ripple behind it, then keeps
// moving a little: things float, arrows carry pulses of data, a plane's point cloud drifts. Moves glide with a small
// overshoot and a recolour gives a little bump, so the picture is never frozen. Positions are world units
// (16 x 9 per screen); the camera in Explainer.tsx frames them.
import type React from "react";
import { Easing, interpolate, interpolateColors, spring } from "remotion";
import { FPS, type Key, type Live, type Tone, U } from "./data";
import { Lottie, type LottieAnimationData } from "@remotion/lottie";
import { createContext, useContext } from "react";
import { Icon } from "./icons";
import { C, FONT, FONT_WEIGHT, MONO, SANS } from "./theme";

export const TONE: Record<Tone, string> = { sea: C.teal, brass: C.amber, mist: C.ink, red: C.red, dim: "rgba(15,26,28,0.32)" };
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const tint = (color: string, pct: number) => `color-mix(in srgb, ${color} ${pct}%, #ffffff)`;
/** The same tint as a plain rgb() colour, for interpolateColors (which cannot read color-mix). Hex tones only. */
const tintRgb = (hex: string, pct: number) => {
  if (!/^#[0-9a-f]{6}/i.test(hex)) return hex;
  const n = parseInt(hex.slice(1, 7), 16);
  const mix = (c: number) => Math.round(c * (pct / 100) + 255 * (1 - pct / 100));
  return `rgb(${mix(n >> 16)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
};

// Motion audit (design-motion-principles, 9 Dec): one settled spring for most arrivals (a hair of overshoot at most),
// a livelier one only for small, playful things (chips, summary points), and moves that never overshoot.
const pop = (frame: number, delay = 0) => spring({ frame: frame - delay, fps: FPS, config: { damping: 20, mass: 0.7, stiffness: 140 } });
const bouncy = (frame: number, delay = 0) => spring({ frame: frame - delay, fps: FPS, config: { damping: 13, mass: 0.6, stiffness: 150 } });
/** A move: a spring with a touch of overshoot. */
const glide = (frame: number) => spring({ frame, fps: FPS, config: { damping: 24, mass: 0.9, stiffness: 100 } });
/** A per-thing seed so idle motion is not in step. */
const seed = (id: string) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);

/** The state of a thing at this frame: its keys blended by a springy glide from the previous one. */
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

/** A small scale bump when a thing is recoloured or moved, so the eye goes to it. */
function bump(t: Live, frame: number) {
  const marks = [...t.tones.slice(1).map((x) => x.f), ...t.keys.slice(1).map((x) => x.f)].filter((f) => f <= frame);
  if (!marks.length) return 1;
  const age = frame - Math.max(...marks);
  return 1 + 0.07 * Math.sin(Math.min(1, age / 14) * Math.PI);
}

/** The explainer's character animations, by name (from the timing file). */
export const LottieData = createContext<Record<string, object>>({});

function LottieThing({ name, size }: { name: string; size: number }) {
  const anims = useContext(LottieData);
  const data = anims[name];
  if (!data) return null;
  return <Lottie animationData={data as LottieAnimationData} loop style={{ width: size, height: size }} />;
}

/** Where a 3D point of a "space" lands on the stage at this frame: the space turns slowly (yaw) at a fixed tilt. */
export function project(sp: Live, frame: number, p: [number, number, number]) {
  const k = stateAt(sp, frame);
  const R = Math.min(sp.def.w ?? 9, (sp.def.h ?? 6) * 1.5) * U * 0.27;
  const yaw = -0.5 + (frame - sp.born) * 0.0045;
  const pitch = 0.32;
  const [x0, y0, z0] = [p[0], -p[1], p[2]];
  const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw);
  const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
  const y2 = y0 * Math.cos(pitch) - z1 * Math.sin(pitch);
  const z2 = y0 * Math.sin(pitch) + z1 * Math.cos(pitch);
  const scale = 3.2 / (3.2 + z2);
  return { x: k.x * U + x1 * R * scale, y: k.y * U + y2 * R * scale, scale, depth: -z2, near: Math.max(0, Math.min(1, (1 - z2) / 2)) };
}

/** The letters of a thing that "became" another, flying from the old place to the new one. */
export function Flight({ t, frame }: { t: Live; frame: number }) {
  if (!t.src) return null;
  const age = frame - t.src.f;
  if (age < 0 || age > 26) return null;
  // Each letter starts where it sat in the old thing's (wrapped, left-aligned) text.
  const [w, h] = sizeOf(t.src.def);
  const perLine = Math.max(4, Math.floor((w - 0.7) / 0.19));
  const lines = Math.ceil(t.src.text.length / perLine);
  const chars = [...t.src.text].map((c, j) => ({ c, col: j % perLine, row: Math.floor(j / perLine) })).filter((x) => x.c !== " ");
  const left = (t.src.x - w / 2 + 0.35) * U;
  const top = (t.src.y - (lines - 1) * 0.22) * U;
  void h;
  const to = t.keys[0];
  return (
    <>
      {chars.map(({ c, col, row }, i) => {
        const p = interpolate(age - i * 0.35, [0, 18], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        const sx = left + col * 0.19 * U;
        const sy = top + row * 0.44 * U;
        const ex = to.x * U + (((i * 37) % 11) - 5) * 30;
        const ey = to.y * U + (((i * 53) % 7) - 3) * 14;
        const lift = Math.sin(p * Math.PI) * (60 + ((i * 29) % 5) * 30);
        return (
          <div key={i} style={{ position: "absolute", left: sx + (ex - sx) * p, top: sy + (ey - sy) * p - lift, fontFamily: SANS, fontWeight: 600, fontSize: 38, color: p > 0.5 ? C.teal : C.ink, transformOrigin: "center", translate: "0 -50%", opacity: age > 18 ? interpolate(age, [18, 26], [1, 0], clamp) : 1, transform: `rotate(${p * ((i % 2 ? 1 : -1) * 30)}deg)` }}>
            {c}
          </div>
        );
      })}
    </>
  );
}

/** A dot grid's size in world units: square cells, so its height follows from its width, columns and total. */
function dotsSize(t: Live["def"]): [number, number] {
  const total = (t.groups ?? []).reduce((n, g) => n + g.n, 0);
  const cols = t.cols ?? 20;
  const w = t.w ?? 6;
  return [w, Math.ceil(total / cols) * (w / cols)];
}

/** Rough size in world units, for laying arrows between things. */
export function sizeOf(t: Live["def"]): [number, number] {
  const n = (t.text ?? "").length;
  switch (t.type) {
    case "card": {
      const w = t.w ?? Math.min(10, n * 0.17 + 1 + (t.icon ? 0.7 : 0));
      const lines = Math.max(1, Math.ceil((n * 0.17) / (w - 0.7)));
      return [w, 0.55 + lines * 0.42 + (t.sub ? 0.4 : 0)];
    }
    case "node":
      return [Math.max(2.6, n * 0.17 + 1.3 + (t.icon ? 0.55 : 0)), 1.1];
    case "icon":
      return [(t.size ?? 1.6) + 0.4, (t.size ?? 1.6) + (t.label ? 0.7 : 0.3)];
    case "lottie":
      return [(t.size ?? 3) * 0.8, (t.size ?? 3) * 0.8];
    case "ui":
      return [t.w ?? 9, 1.4 + (t.query ? 0.9 : 0) + (t.rows?.length ?? 0) * 0.78];
    case "chip":
      return [n * 0.155 + 0.75, 0.72];
    case "numbers":
      return [(t.values?.length ?? 0) * 1.22 + 1.3, 0.9];
    case "label":
      return [n * 0.15, 0.5];
    case "dots":
      return dotsSize(t);
    case "plot":
      return [t.w ?? 8, (t.h ?? 3) + (t.ticks ? 0.45 : 0)];
    default:
      return [2, 1];
  }
}


/** A ring that spreads out behind a thing as it arrives. Drawn under everything else. */
export function Ripple({ t, frame }: { t: Live; frame: number }) {
  const age = frame - t.born;
  // Only hero arrivals get a ripple; on every label it would be noise.
  if (!["icon", "point", "lottie"].includes(t.def.type) || age < 0 || age > 30) return null;
  const k = t.keys[0];
  const p = interpolate(age, [0, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const r = 40 + p * 220;
  return (
    <div style={{ position: "absolute", left: k.x * U - r, top: k.y * U - r, width: r * 2, height: r * 2, borderRadius: "50%", border: `3px solid ${TONE[t.tones[0].tone === "mist" ? "sea" : t.tones[0].tone]}`, opacity: (1 - p) * 0.35 }} />
  );
}

/** How each kind arrives: distance it rises (px), the scale it grows from, whether it may bounce and float. */
const ENTER: Record<string, { rise: number; from: number; bounce?: boolean; float?: boolean }> = {
  ui: { rise: 40, from: 0.96 },
  code: { rise: 40, from: 0.96 },
  lottie: { rise: 30, from: 0.94, float: true },
  card: { rise: 22, from: 0.97, float: true },
  chip: { rise: 0, from: 0.85, bounce: true, float: true },
  icon: { rise: 0, from: 0.9, float: true },
  dots: { rise: 0, from: 1 },
  plot: { rise: 0, from: 1 },
  numbers: { rise: 16, from: 0.98 },
  node: { rise: 0, from: 0.92 },
  label: { rise: 0, from: 1 },
  point: { rise: 0, from: 1, bounce: true },
};

/** The common wrapper: placed by centre, arrives in its own way, drifts a little if it may, eases out when it dies. */
function Placed({ t, k, frame, children, rise = true }: { t: Live; k: Key; frame: number; children: React.ReactNode; rise?: boolean }) {
  const e = ENTER[t.def.type] ?? { rise: 20, from: 0.95 };
  const p = (e.bounce ? bouncy : pop)(frame - t.born);
  const out = t.died === null ? 1 : interpolate(frame - t.died, [0, 14], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const s = seed(t.def.id);
  const fx = e.float ? Math.sin((frame + s) / 53) * 2 : 0;
  const fy = e.float ? Math.cos((frame + s * 3) / 45) * 2.5 : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: k.x * U + fx,
        top: k.y * U + fy,
        transform: `translate(-50%, -50%) translateY(${(rise ? (1 - p) * e.rise : 0) - (1 - out) * 12}px) scale(${(e.from + (1 - e.from) * p) * bump(t, frame)})`,
        opacity: Math.min(1, p * 1.4, out),
      }}
    >
      {children}
    </div>
  );
}

function Strike({ t, frame }: { t: Live; frame: number }) {
  if (t.struck === null || frame < t.struck) return null;
  const p = interpolate(frame - t.struck, [0, 9], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return <div style={{ position: "absolute", left: -10, top: "52%", height: 5, width: `calc(${p * 100}% + ${p * 20}px)`, background: C.red, borderRadius: 3 }} />;
}

const HEX = "polygon(14% 0, 86% 0, 100% 50%, 86% 100%, 14% 100%, 0 50%)";

export function ThingView({ t, frame, all }: { t: Live; frame: number; all: Map<string, Live> }) {
  if (frame < t.born || (t.died !== null && frame > t.died + 12)) return null;
  const d = t.def;
  const k = stateAt(t, frame);
  const color = toneAt(t, frame);
  const age = frame - t.born;
  const out = t.died === null ? 1 : interpolate(frame - t.died, [0, 10], [1, 0], clamp);
  switch (d.type) {
    case "title": {
      const letters = [...(d.text ?? "")];
      return (
        <Placed t={t} k={k} frame={frame} rise={false}>
          <div style={{ fontFamily: FONT, fontWeight: FONT_WEIGHT, fontSize: d.size ?? 84, color: d.tone ? color : C.ink, whiteSpace: "pre", letterSpacing: "-0.02em" }}>
            {letters.map((ch, i) => {
              const p = pop(age, i * 1.2);
              return (
                <span key={i} style={{ display: "inline-block", transform: `translateY(${(1 - p) * 0.45}em)`, opacity: Math.min(1, p * 1.5) }}>
                  {ch}
                </span>
              );
            })}
          </div>
        </Placed>
      );
    }
    case "label":
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ fontFamily: MONO, fontSize: 32, color: d.tone ? color : C.soft, whiteSpace: "nowrap", position: "relative" }}>
            {[...(d.text ?? "")].slice(0, Math.ceil(age * 2.2)).join("")}
            <Strike t={t} frame={frame} />
          </div>
        </Placed>
      );
    case "card": {
      const [w] = sizeOf(d);
      // The border draws itself around the card, then stays.
      const border = interpolate(age, [0, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ width: w * U, boxSizing: "border-box", padding: "20px 28px", borderRadius: 10, background: d.tone && d.tone !== "mist" ? tint(color, 7) : "#fff", boxShadow: `0 14px 34px rgba(15,26,28,0.09), inset 0 0 0 2px ${interpolateColors(border, [0, 1], ["rgba(15,26,28,0)", d.tone ? color : "rgba(15,26,28,0.22)"])}`, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, top: 14, bottom: 14, width: 5, borderRadius: 3, background: d.tone ? color : C.teal, transform: `scaleY(${border})` }} />
            <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
              {d.icon && <Icon name={d.icon} size={58} color={d.tone ? color : C.teal} draw={interpolate(age, [4, 26], [0, 1], clamp)} />}
              <div>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.22, color: C.ink }}>{d.text}</div>
                {d.sub && <div style={{ fontFamily: MONO, fontSize: 23, color: d.tone ? color : C.soft, marginTop: 8, textTransform: "uppercase", letterSpacing: "0.08em" }}>{d.sub}</div>}
              </div>
            </div>
            <Strike t={t} frame={frame} />
          </div>
        </Placed>
      );
    }
    case "node": {
      const [w, h] = sizeOf(d);
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ width: w * U, height: h * U, clipPath: HEX, background: color, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: w * U - 6, height: h * U - 6, clipPath: HEX, background: tint(color, 10), display: "flex", alignItems: "center", justifyContent: "center", gap: 14, fontFamily: MONO, fontSize: 32, color: C.ink, whiteSpace: "nowrap" }}>
              {d.icon && <Icon name={d.icon} size={40} color={color} draw={interpolate(age, [4, 24], [0, 1], clamp)} />}
              {d.text}
            </div>
          </div>
        </Placed>
      );
    }
    case "chip":
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ position: "relative", fontFamily: MONO, fontSize: 32, color: C.ink, whiteSpace: "nowrap", padding: "12px 24px", borderRadius: 999, border: `2px solid ${color}`, background: tint(d.tone ? color : C.teal, d.tone ? 12 : 4), boxShadow: "0 8px 22px rgba(15,26,28,0.07)" }}>
              {d.text}
              <Strike t={t} frame={frame} />
            </div>
            {d.sub && <div style={{ fontFamily: MONO, fontSize: 22, color: C.soft, opacity: interpolate(age, [8, 16], [0, 1], clamp) }}>{d.sub}</div>}
          </div>
        </Placed>
      );
    case "numbers": {
      const vals = d.values ?? [];
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ fontFamily: MONO, fontSize: 34, color: d.tone ? color : C.ink, whiteSpace: "nowrap", display: "flex", gap: 22, alignItems: "center", padding: "14px 24px", borderRadius: 10, background: tint(d.tone && d.tone !== "mist" ? color : C.teal, 7), boxShadow: `inset 0 0 0 2px ${tint(color, 40)}` }}>
            <span style={{ opacity: 0.5 }}>[</span>
            {vals.map((v, i) => {
              const settle = 12 + i * 5;
              // Before it settles, a number flickers through values: the vector being computed.
              const dp = vals.some((x) => Math.abs(x) < 0.1) ? 3 : 2;
              const shown = age < settle ? (Math.sin((age + i * 7) * 12.9898) * 0.099).toFixed(dp) : v.toFixed(dp);
              return (
                <span key={i} style={{ opacity: interpolate(age, [i * 2, i * 2 + 6], [0, 1], clamp), minWidth: 122, textAlign: "right", color: age < settle ? C.teal : undefined }}>
                  {shown.replace("-", "−")}
                </span>
              );
            })}
            <span style={{ opacity: 0.5 }}>… ]</span>
          </div>
        </Placed>
      );
    }
    case "code": {
      const code = d.code ?? "";
      const typed = code.slice(0, Math.floor(Math.max(0, age - 4) * 1.6));
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ background: "#F3F6F6", borderRadius: 12, boxShadow: `inset 0 0 0 2px ${C.line}`, minWidth: 640, overflow: "hidden" }}>
            <div style={{ display: "flex", gap: 9, padding: "14px 20px", borderBottom: `2px solid ${C.line}` }}>
              {[C.red, C.amber, C.teal].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c, opacity: 0.7 }} />)}
            </div>
            <pre style={{ margin: 0, fontFamily: MONO, fontSize: 30, lineHeight: 1.5, color: C.ink, padding: "20px 30px 26px" }}>
              {typed}
              {typed.length < code.length && <span style={{ opacity: Math.floor(age / 15) % 2 ? 0 : 1, color: C.teal }}>▍</span>}
            </pre>
            {d.output && (() => {
              // Once typed, the code "runs": a run bar flashes and the output prints.
              const ran = Math.ceil(code.length / 1.6) + 12;
              if (age < ran) return null;
              const shown = d.output.slice(0, Math.floor((age - ran - 8) * 2.2));
              return (
                <div style={{ borderTop: `2px solid ${C.line}`, background: "#fff", padding: "16px 30px 20px", fontFamily: MONO, fontSize: 28 }}>
                  <div style={{ color: C.teal, opacity: interpolate(age - ran, [0, 6], [0, 1], clamp) }}>▶ run</div>
                  <div style={{ color: C.ink, marginTop: 6, whiteSpace: "pre" }}>{shown}</div>
                </div>
              );
            })()}
          </div>
        </Placed>
      );
    }
    case "bar": {
      const w = (d.w ?? 10) * U;
      const v = k.value ?? 0;
      // Bars without a tone use the teal, not ink, so mixed sets look even.
      const barColor = d.tone ? color : C.teal;
      const shown = d.format === "percent" ? `${Math.round(v * 100)}%` : d.format === "count" ? `${Math.round(v * (d.max ?? 1)).toLocaleString("en-US")}${d.unit ? ` ${d.unit}` : ""}` : (v * (d.max ?? 1)).toFixed(2);
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ width: w }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: SANS, fontSize: 32, color: C.ink, marginBottom: 10 }}>
              <span>{d.label}</span>
              <span style={{ fontFamily: MONO, color: barColor }}>{shown}</span>
            </div>
            <div style={{ height: 22, background: "rgba(15,26,28,0.07)", borderRadius: 11, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${v * 100}%`, background: barColor, borderRadius: 11 }} />
            </div>
          </div>
        </Placed>
      );
    }
    case "point": {
      const w = (d.w ?? 12) * U;
      const ring = interpolate(age, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const check = interpolate(age, [16, 28], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const slide = pop(age, 4);
      const R = 30;
      const C2 = 2 * Math.PI * R;
      return (
        <Placed t={t} k={k} frame={frame} rise={false}>
          <div style={{ width: w, display: "flex", alignItems: "center", gap: 30 }}>
            <svg width={R * 2 + 8} height={R * 2 + 8} style={{ flex: "none", overflow: "visible" }}>
              <circle cx={R + 4} cy={R + 4} r={R} fill={interpolateColors(check, [0, 1], ["#ffffff", C.teal])} stroke={C.teal} strokeWidth={4} strokeDasharray={C2} strokeDashoffset={C2 * (1 - ring)} transform={`rotate(-90 ${R + 4} ${R + 4})`} />
              <text x={R + 4} y={R + 15} textAnchor="middle" style={{ fontFamily: MONO, fontSize: 30, fill: C.teal, opacity: 1 - check }}>{d.n}</text>
              <path d={`M ${R - 9} ${R + 5} L ${R + 1} ${R + 15} L ${R + 19} ${R - 6}`} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={50} strokeDashoffset={50 * (1 - check)} />
            </svg>
            <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, color: C.ink, transform: `translateX(${(1 - slide) * -40}px)`, opacity: Math.min(1, slide * 1.4), whiteSpace: "nowrap" }}>{d.text}</div>
          </div>
        </Placed>
      );
    }
    case "dots": {
      const [gw, gh] = dotsSize(d);
      const cols = d.cols ?? 20;
      const cell = (gw * U) / cols;
      const tones = (d.groups ?? []).flatMap((g) => Array.from({ length: g.n }, () => g.tone));
      return (
        <Placed t={t} k={k} frame={frame} rise={false}>
          <svg width={gw * U} height={gh * U} style={{ display: "block", overflow: "visible" }}>
            {tones.map((tone, i) => {
              // The whole grid fills in about a second, in reading order, however many dots it has.
              const p = interpolate(age - (i / tones.length) * 30, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
              return <circle key={i} cx={(i % cols) * cell + cell / 2} cy={Math.floor(i / cols) * cell + cell / 2} r={cell * 0.36 * p} fill={tone === "mist" ? "rgba(15,26,28,0.16)" : TONE[tone]} />;
            })}
          </svg>
        </Placed>
      );
    }
    case "plot": {
      const w = (d.w ?? 8) * U;
      const h = (d.h ?? 3) * U;
      const series = d.series ?? [];
      const lo = d.min ?? 0;
      const hi = d.max ?? Math.max(...series.flatMap((s) => s.values)) * 1.06;
      const count = Math.max(...series.map((s) => s.values.length));
      const step = d.kind === "bars" ? w / count : w / (count - 1);
      const px = (i: number) => (d.kind === "bars" ? (i + 0.5) * step : i * step);
      const py = (v: number) => h - ((v - lo) / (hi - lo)) * h;
      const hot = (i: number) => (d.hot ?? []).some(([a, b]) => i >= a && i <= b);
      const base = interpolate(age, [0, 14], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const draw = interpolate(age, [6, 48], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      const text = { fontFamily: MONO, fontSize: 26 };
      return (
        <Placed t={t} k={k} frame={frame} rise={false}>
          <svg width={w} height={h} style={{ display: "block", overflow: "visible" }}>
            <line x1={0} x2={w * base} y1={h} y2={h} stroke="rgba(15,26,28,0.45)" strokeWidth={3} />
            {d.kind === "bars" &&
              series[0].values.map((v, i) => {
                const p = pop(age, 4 + (i / count) * 18);
                // Bars land in one colour; the hot ones light up when a "tone" op names the plot, or a second in without one.
                const cue = t.tones[1] ? frame - t.tones[1].f : age - 30;
                const lit = hot(i) ? interpolate(cue, [0, 12], [0, 1], clamp) : 0;
                const top = py(v);
                return <rect key={i} x={px(i) - step * 0.39} width={step * 0.78} y={h - (h - top) * p} height={Math.max(0, (h - top) * p)} rx={Math.min(6, step * 0.15)} fill={interpolateColors(lit, [0, 1], [tintRgb(TONE[series[0].tone ?? "sea"], 38), TONE[t.tones[1]?.tone ?? "brass"]])} />;
              })}
            {d.kind === "line" &&
              series.map((s, j) => {
                const c = TONE[s.tone ?? "sea"];
                const last = (s.values.length - 1) * draw;
                const at = Math.floor(last);
                const end = s.values[at] + ((s.values[at + 1] ?? s.values[at]) - s.values[at]) * (last - at);
                const pts = [...s.values.slice(0, at + 1).map((v, i) => `${px(i)},${py(v)}`), `${px(last)},${py(end)}`];
                return (
                  <g key={j}>
                    <polyline points={pts.join(" ")} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
                    <circle cx={px(last)} cy={py(end)} r={11} fill={c} opacity={base} />
                    {s.label && (
                      <text x={px(last) + 24} y={py(end) + 9} style={{ ...text, fill: c }} opacity={interpolate(age, [44, 54], [0, 1], clamp)}>
                        {s.label}
                      </text>
                    )}
                  </g>
                );
              })}
            {d.rule && (
              <g opacity={interpolate(age, [20, 32], [0, 1], clamp)}>
                <line x1={0} x2={w} y1={py(d.rule.at)} y2={py(d.rule.at)} stroke={TONE[d.rule.tone ?? "red"]} strokeWidth={3} strokeDasharray="12 10" />
                <text x={w + 24} y={py(d.rule.at) + 9} style={{ ...text, fill: TONE[d.rule.tone ?? "red"] }}>
                  {d.rule.text}
                </text>
              </g>
            )}
            {(d.ticks ?? []).map((tk) => (
              <text key={tk.at} x={px(tk.at)} y={h + 40} textAnchor="middle" style={{ ...text, fill: C.soft }} opacity={base}>
                {tk.text}
              </text>
            ))}
          </svg>
        </Placed>
      );
    }
    case "lottie":
      return (
        <Placed t={t} k={k} frame={frame}>
          <LottieThing name={d.name ?? ""} size={(d.size ?? 3) * U} />
        </Placed>
      );
    case "icon": {
      const size = (d.size ?? 1.6) * U;
      const draw = interpolate(age, [2, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ width: size * 1.25, height: size * 1.25, borderRadius: "50%", background: tint(d.tone ? color : C.teal, 8), display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon name={d.name ?? "sparkle"} size={size * 0.72} color={d.tone ? color : C.teal} draw={draw} stroke={2.6} />
            </div>
            {d.label && <div style={{ fontFamily: MONO, fontSize: 28, color: C.ink, whiteSpace: "nowrap", opacity: interpolate(age, [14, 22], [0, 1], clamp) }}>{d.label}</div>}
          </div>
        </Placed>
      );
    }
    case "statement": {
      // Full screen: a white sheet over this screen, the words rising out of masks one by one.
      const words = (d.text ?? "").split(" ");
      const sheet = interpolate(age, [0, 8], [0, 1], clamp) * out;
      return (
        <>
          <div style={{ position: "absolute", left: t.ox * U - 200, top: t.oy * U - 200, width: 16 * U + 400, height: 9 * U + 400, background: "#fff", opacity: sheet * 0.95 }} />
          <div style={{ position: "absolute", left: t.ox * U + 8 * U, top: t.oy * U + 4.3 * U, transform: "translate(-50%, -50%)", width: 13 * U, textAlign: "center", opacity: out }}>
            <div style={{ fontFamily: FONT, fontWeight: FONT_WEIGHT, fontSize: 112, lineHeight: 1.12, letterSpacing: "-0.03em", color: C.ink }}>
              {words.map((w, i) => {
                const accent = /^\*.*\*[.,!?]?$/.test(w);
                const p = spring({ frame: age - 6 - i * 4, fps: FPS, config: { damping: 15, stiffness: 120 } });
                return (
                  <span key={i} style={{ display: "inline-block", overflow: "hidden", verticalAlign: "bottom", marginRight: "0.26em", paddingBottom: "0.08em" }}>
                    <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110}%)`, color: accent ? C.teal : C.ink }}>{w.replace(/\*/g, "")}</span>
                  </span>
                );
              })}
            </div>
            <div style={{ height: 8, margin: "36px auto 0", width: 220 * interpolate(age, [14 + words.length * 4, 34 + words.length * 4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }), background: C.teal, borderRadius: 4 }} />
          </div>
        </>
      );
    }
    case "space": {
      const pts = d.points ?? [];
      const order = pts.map((p, i) => ({ p, i, s: project(t, frame, p) })).sort((a, b) => a.s.depth - b.s.depth);
      const axes: [number, number, number][] = [[1.15, 0, 0], [0, 1.15, 0], [0, 0, 1.15]];
      const o = project(t, frame, [0, 0, 0]);
      const grow = interpolate(age, [0, 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      return (
        <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
          {axes.map((a, i) => {
            const e = project(t, frame, [a[0] * grow, a[1] * grow, a[2] * grow]);
            return <line key={i} x1={o.x} y1={o.y} x2={e.x} y2={e.y} stroke="rgba(15,26,28,0.22)" strokeWidth={2} strokeDasharray="6 8" />;
          })}
          {order.map(({ p, i }) => {
            // Points pour out of the origin, nearest last.
            const q = spring({ frame: age - 6 - i * 0.9, fps: FPS, config: { damping: 16 } });
            const s = project(t, frame, [p[0] * q, p[1] * q, p[2] * q]);
            return <circle key={i} cx={s.x} cy={s.y} r={7 * s.scale} fill={C.teal} opacity={Math.min(1, q) * (0.18 + 0.5 * s.near)} />;
          })}
        </svg>
      );
    }
    case "mark": {
      const sp = all.get(d.on ?? "");
      if (!sp || !d.p) return null;
      const o = project(sp, frame, [0, 0, 0]);
      const grow = interpolate(age, [0, 20], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
      const e = project(sp, frame, [d.p[0] * grow, d.p[1] * grow, d.p[2] * grow]);
      const c = d.tone ? color : C.teal;
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
            <line x1={o.x} y1={o.y} x2={e.x} y2={e.y} stroke={c} strokeWidth={5} strokeLinecap="round" />
            <circle cx={e.x} cy={e.y} r={26 * e.scale} fill={c} opacity={0.14} />
            <circle cx={e.x} cy={e.y} r={12 * e.scale} fill={c} />
          </svg>
          <div style={{ position: "absolute", left: e.x + 26, top: e.y + (d.place === "below" ? 26 : -24), transform: "translateY(-50%)", fontFamily: MONO, fontSize: 30, color: c, whiteSpace: "nowrap", background: "rgba(255,255,255,0.9)", padding: "2px 10px", borderRadius: 6, opacity: interpolate(age, [10, 18], [0, 1], clamp) * out }}>
            {d.label}
          </div>
        </>
      );
    }
    case "ui": {
      const w = (d.w ?? 9) * U;
      const rows = d.rows ?? [];
      const q = d.query ?? "";
      const typedQ = q.slice(0, Math.floor(Math.max(0, age - 8) * 1.4));
      const rowsFrom = d.kind === "search" ? 10 + Math.ceil(q.length / 1.4) + 6 : 10;
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ width: w, borderRadius: 16, background: "#fff", boxShadow: "0 24px 60px rgba(15,26,28,0.14), inset 0 0 0 2px rgba(15,26,28,0.1)", overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "14px 20px", background: "#F3F6F6", borderBottom: "2px solid rgba(15,26,28,0.08)" }}>
              {[C.red, C.amber, C.teal].map((c) => <div key={c} style={{ width: 13, height: 13, borderRadius: 7, background: c, opacity: 0.7 }} />)}
              <div style={{ marginLeft: 16, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.soft }}>{d.title}</div>
            </div>
            <div style={{ padding: "22px 26px 18px" }}>
              {d.kind === "search" && (
                <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 20px", borderRadius: 12, boxShadow: `inset 0 0 0 2px ${C.teal}`, marginBottom: 18 }}>
                  <Icon name="search" size={34} color={C.teal} />
                  <span style={{ fontFamily: SANS, fontSize: 32, color: C.ink }}>{typedQ}</span>
                  <span style={{ width: 3, height: 34, background: C.teal, opacity: Math.floor(age / 12) % 2 && typedQ.length < q.length ? 1 : typedQ.length < q.length ? 0 : 0 }} />
                </div>
              )}
              {rows.map((r, i) => {
                const p = spring({ frame: age - rowsFrom - i * 5, fps: FPS, config: { damping: 15 } });
                const mine = d.kind === "chat" && r.meta === "you";
                const rc = r.tone ? TONE[r.tone] : C.teal;
                if (d.kind === "chat")
                  return (
                    <div key={i} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start", margin: "10px 0", opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 20}px)` }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: mine ? "flex-end" : "flex-start", gap: 4 }}>
                        <div style={{ maxWidth: w * 0.72, padding: "14px 22px", borderRadius: 20, background: mine ? C.teal : "#EEF2F2", color: mine ? "#fff" : C.ink, fontFamily: SANS, fontSize: 30 }}>{r.text}</div>
                        {r.meta && r.meta !== "you" && <div style={{ fontFamily: MONO, fontSize: 22, color: r.tone ? TONE[r.tone] : C.soft }}>{r.meta}</div>}
                      </div>
                    </div>
                  );
                return (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "14px 10px", borderBottom: i < rows.length - 1 ? "2px solid rgba(15,26,28,0.06)" : "none", opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 30}px)`, background: r.tone ? tint(rc, 6) : "transparent", borderRadius: 8 }}>
                    {d.kind === "inbox" ? (
                      <div style={{ width: 44, height: 44, borderRadius: 22, background: tint(rc, 18), color: rc, fontFamily: SANS, fontWeight: 700, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>{r.text[0]}</div>
                    ) : (
                      <Icon name="doc" size={34} color={r.tone ? rc : C.soft} />
                    )}
                    <span style={{ flex: 1, fontFamily: SANS, fontSize: 30, color: C.ink }}>{r.text}</span>
                    {r.meta && <span style={{ fontFamily: MONO, fontSize: 26, color: r.tone ? rc : C.soft, padding: "4px 12px", borderRadius: 8, background: r.tone ? tint(rc, 14) : "#F3F6F6" }}>{r.meta}</span>}
                  </div>
                );
              })}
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
      const sweep = interpolate(age, [8, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
      const ticks = [lo, (lo + hi) / 2, hi];
      return (
        <Placed t={t} k={k} frame={frame}>
          <div style={{ width: w, height: 110, position: "relative" }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 30, height: 3, background: "rgba(15,26,28,0.3)" }} />
            <div style={{ position: "absolute", left: pos(b0), top: 18, height: 27, width: Math.max(0, (pos(b1) - pos(b0)) * sweep), background: C.teal, opacity: 0.85, borderRadius: 6 }} />
            {ticks.map((v) => (
              <div key={v} style={{ position: "absolute", left: pos(v), top: 22, height: 19, width: 3, background: "rgba(15,26,28,0.45)" }}>
                <div style={{ position: "absolute", top: 26, left: 0, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 26, color: C.soft }}>{String(v).replace("-", "−")}</div>
              </div>
            ))}
            {d.label && (
              <div style={{ position: "absolute", left: Math.min(Math.max((pos(b0) + pos(b1)) / 2, w * 0.3), w * 0.7), top: -26, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 26, color: C.teal, whiteSpace: "nowrap", opacity: Math.min(1, sweep) }}>{d.label}</div>
            )}
          </div>
        </Placed>
      );
    }
    case "axes": {
      const w = (d.w ?? 6) * U;
      const h = (d.h ?? 4) * U;
      const p = interpolate(age, [0, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const s = seed(d.id);
      // A faint drifting point cloud: the space every sentence lives in.
      const cloud = Array.from({ length: 46 }, (_, i) => {
        const r = (n: number) => (((s + i * 131) * (n * 7919 + 1)) % 1000) / 1000;
        return { x: r(1) * w + Math.sin((frame + i * 17) / (40 + r(3) * 30)) * 10, y: r(2) * h + Math.cos((frame + i * 11) / (45 + r(4) * 30)) * 10, o: 0.12 + r(5) * 0.2, d: i * 0.7 };
      });
      return (
        <svg style={{ position: "absolute", left: k.x * U - w / 2, top: k.y * U - h / 2, overflow: "visible", opacity: out }} width={w} height={h}>
          {Array.from({ length: Math.floor(w / 60) + 1 }, (_, i) => (
            <line key={`v${i}`} x1={i * 60 + ((w / 2) % 60)} x2={i * 60 + ((w / 2) % 60)} y1={0} y2={h} stroke="rgba(15,26,28,0.05)" strokeWidth={1.5} opacity={p} />
          ))}
          {Array.from({ length: Math.floor(h / 60) + 1 }, (_, i) => (
            <line key={`h${i}`} y1={i * 60 + ((h / 2) % 60)} y2={i * 60 + ((h / 2) % 60)} x1={0} x2={w} stroke="rgba(15,26,28,0.05)" strokeWidth={1.5} opacity={p} />
          ))}
          {cloud.map((c, i) => (
            <circle key={i} cx={c.x} cy={c.y} r={4.5} fill={C.teal} opacity={c.o * interpolate(age, [8 + c.d, 20 + c.d], [0, 1], clamp)} />
          ))}
          <line x1={w / 2 - (w / 2) * p} x2={w / 2 + (w / 2) * p} y1={h / 2} y2={h / 2} stroke="rgba(15,26,28,0.45)" strokeWidth={2.5} />
          <line y1={h / 2 - (h / 2) * p} y2={h / 2 + (h / 2) * p} x1={w / 2} x2={w / 2} stroke="rgba(15,26,28,0.45)" strokeWidth={2.5} />
          <circle cx={w / 2} cy={h / 2} r={7} fill={C.ink} opacity={p} />
        </svg>
      );
    }
    case "vector": {
      const ax = all.get(d.on ?? "");
      if (!ax) return null;
      const o = stateAt(ax, frame);
      const grow = interpolate(age, [0, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.8)) });
      // A vector sways a hair, as if alive.
      const a = (((k.angle ?? 0) + Math.sin((frame + seed(d.id)) / 40) * 0.5) * Math.PI) / 180;
      const len = (k.length ?? 1) * U * grow;
      const [x0, y0] = [o.x * U, o.y * U];
      const [x1, y1] = [x0 + Math.cos(a) * len, y0 - Math.sin(a) * len];
      const head = 24;
      const hx = (s: number) => x1 - Math.cos(a + s) * head;
      const hy = (s: number) => y1 + Math.sin(a + s) * head;
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
            <line x1={x0} y1={y0} x2={x1} y2={y1} stroke={color} strokeWidth={7} strokeLinecap="round" />
            {grow > 0.05 && (
              <>
                <circle cx={x1} cy={y1} r={20} fill={color} opacity={0.12} />
                <polygon points={`${x1},${y1} ${hx(0.42)},${hy(0.42)} ${hx(-0.42)},${hy(-0.42)}`} fill={color} />
              </>
            )}
          </svg>
          {d.label && (
            <div style={{ position: "absolute", left: x1 + Math.cos(a) * 30, top: y1 - Math.sin(a) * 30, transform: `translate(${Math.cos(a) >= 0 ? "0" : "-100%"}, -50%)`, fontFamily: MONO, fontSize: 30, color, whiteSpace: "nowrap", opacity: interpolate(age, [12, 20], [0, 1], clamp) * out, background: "rgba(255,255,255,0.85)", padding: "2px 8px" }}>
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
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
            <path d={`M ${cx},${cy} L ${pt(a0)} A ${r} ${r} 0 0 0 ${pt(a1)} Z`} fill={C.amber} opacity={0.12} />
            <path d={`M ${pt(a0)} A ${r} ${r} 0 0 0 ${pt(a1)}`} fill="none" stroke={C.amber} strokeWidth={4} />
          </svg>
          {d.label && (
            <div style={{ position: "absolute", left: cx + Math.cos(mid) * (r + 34), top: cy - Math.sin(mid) * (r + 34), transform: "translate(0, -50%)", fontFamily: MONO, fontSize: 28, color: C.amber, opacity: p * out, background: "rgba(255,255,255,0.85)", padding: "2px 8px" }}>{d.label}</div>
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
      const draw = interpolate(age, [0, 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
      const ang = Math.atan2(y1 - y0, x1 - x0);
      const ex = x0 + (x1 - x0) * draw;
      const ey = y0 + (y1 - y0) * draw;
      const head = 18;
      // Once drawn, pulses of data run along the arrow.
      const pulses = draw < 1 ? [] : [((frame - t.born) / 60) % 1];
      return (
        <>
          <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", opacity: out }} width={1} height={1}>
            <line x1={x0} y1={y0} x2={ex} y2={ey} stroke={color === C.ink ? "rgba(15,26,28,0.5)" : color} strokeWidth={4} strokeDasharray={d.dashed ? "14 12" : undefined} strokeDashoffset={d.dashed ? -frame * 1.2 : 0} strokeLinecap="round" />
            {draw > 0.9 && (
              <polygon
                points={`${x1},${y1} ${x1 - Math.cos(ang - 0.45) * head},${y1 - Math.sin(ang - 0.45) * head} ${x1 - Math.cos(ang + 0.45) * head},${y1 - Math.sin(ang + 0.45) * head}`}
                fill={color === C.ink ? "rgba(15,26,28,0.5)" : color}
              />
            )}
            {!d.dashed &&
              pulses.map((q, i) => (
                <circle key={i} cx={x0 + (x1 - x0) * q} cy={y0 + (y1 - y0) * q} r={7} fill={color === C.ink ? C.teal : color} opacity={Math.sin(q * Math.PI)} />
              ))}
          </svg>
          {d.label && (
            <div style={{ position: "absolute", left: (x0 + x1) / 2, top: (y0 + y1) / 2 - 34, transform: "translate(-50%, -50%)", fontFamily: MONO, fontSize: 26, color, whiteSpace: "nowrap", opacity: interpolate(age, [10, 18], [0, 1], clamp) * out, background: "#fff", padding: "2px 10px" }}>
              {d.label}
            </div>
          )}
        </>
      );
    }
  }
}
