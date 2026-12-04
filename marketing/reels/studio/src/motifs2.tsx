/* Season 2 motifs: richer, UI-led animation (phones, prompts, dashboards, isometric stacks). */
import React from "react";
import { AbsoluteFill, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, display, label } from "./theme";
import { Mark, clamp01 } from "./ui";
import { P, REG as REG1 } from "./motifs";

const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (delay: number, damping = 14, stiffness = 150) => spring({ frame: f - delay, fps, config: { damping, stiffness, mass: 0.8 } });
  return { f, fps, sp };
};
const enter = (sp: (d: number) => number, cont: boolean, d: number) => (cont ? 1 : sp(d));

/** Frosted "liquid glass" surface. */
export const glass = (on = false, col: string = C.accent): React.CSSProperties => ({
  background: on ? `linear-gradient(135deg, ${col}2A, ${col}0D)` : "linear-gradient(135deg, rgba(255,255,255,.09), rgba(255,255,255,.025))",
  border: `1.5px solid ${on ? col : "rgba(255,255,255,.14)"}`,
  borderRadius: 24,
  boxShadow: on ? `0 0 60px ${col}40, inset 0 1px 0 rgba(255,255,255,.18)` : "0 24px 60px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.12)",
  backdropFilter: "blur(14px)",
});
const body = (size = 40, weight = 600): React.CSSProperties => ({ fontFamily: F.body, fontWeight: weight, fontSize: size, lineHeight: 1.22, color: C.text });
const Center: React.FC<{ children: React.ReactNode; col?: boolean; gap?: number }> = ({ children, col = true, gap = 18 }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap }}>{children}</div>
);

/* ── slam: full-stage kinetic type with an impact burst ─────────────────────── */
const Slam: React.FC<P> = ({ v }) => {
  const { f, sp } = useT();
  const p = sp(0, 11, 220);
  const words = String(v.text).split(" ");
  const longest = Math.max(...words.map((w) => w.length));
  const size = Math.min(words.length > 3 ? 124 : 170, Math.floor(820 / (longest * 0.86)));
  const shake = f > 2 && f < 12 ? (random(`s${f}`) - 0.5) * 18 * (1 - (f - 2) / 10) : 0;
  const burst = interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <svg width={840} height={500} style={{ position: "absolute", opacity: 1 - burst }}>
        {Array.from({ length: 18 }).map((_, i) => {
          const a = (i / 18) * Math.PI * 2;
          const r0 = 120 + burst * 160;
          const r1 = r0 + 60 + burst * 120;
          return <line key={i} x1={420 + Math.cos(a) * r0} y1={250 + Math.sin(a) * r0 * 0.7} x2={420 + Math.cos(a) * r1} y2={250 + Math.sin(a) * r1 * 0.7} stroke={C.accent} strokeWidth={6} strokeLinecap="round" />;
        })}
      </svg>
      <Center gap={22}>
        <div style={{ ...display(size, 112), textTransform: "uppercase", textAlign: "center", color: C.accent, textShadow: `0 0 70px ${C.accent}88`, transform: `scale(${1.7 - 0.7 * p}) translate(${shake}px, ${-shake / 2}px)`, opacity: clamp01(p * 1.5), lineHeight: 0.95 }}>
          {v.text}
        </div>
        {v.sub ? <div style={{ ...label(28), color: C.text, opacity: sp(10) }}>{v.sub}</div> : null}
      </Center>
    </AbsoluteFill>
  );
};

/* ── orbit: sources flowing into a core ─────────────────────────────────────── */
const Orbit: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const items: string[] = v.items;
  const rot = f * 0.004;
  const cp = enter(sp, cont, 0);
  return (
    <AbsoluteFill>
      <svg width={840} height={500} style={{ position: "absolute" }}>
        <ellipse cx={420} cy={250} rx={330} ry={195} fill="none" stroke={C.lineStrong} strokeWidth={2} strokeDasharray="6 10" />
        {items.map((_, i) => {
          const a = (i / items.length) * Math.PI * 2 + rot - Math.PI / 2;
          const x = 420 + Math.cos(a) * 330;
          const y = 250 + Math.sin(a) * 195;
          const t = ((f + i * 9) % 40) / 40;
          return (
            <g key={i} opacity={enter(sp, cont, 6 + i * 4)}>
              <line x1={x} y1={y} x2={420} y2={250} stroke={`${C.accent}44`} strokeWidth={2} />
              <circle cx={x + (420 - x) * t} cy={y + (250 - y) * t} r={7} fill={C.accent} style={{ filter: `drop-shadow(0 0 8px ${C.accent})` }} />
            </g>
          );
        })}
      </svg>
      {items.map((it, i) => {
        const a = (i / items.length) * Math.PI * 2 + rot - Math.PI / 2;
        const p = enter(sp, cont, 6 + i * 4);
        return (
          <div key={i} style={{ position: "absolute", left: 420 + Math.cos(a) * 330, top: 250 + Math.sin(a) * 195, transform: `translate(-50%,-50%) scale(${p})`, ...glass(), ...body(30, 700), padding: "12px 22px", whiteSpace: "nowrap" }}>
            {it}
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 420, top: 250, width: 190, height: 190, borderRadius: 95, transform: `translate(-50%,-50%) scale(${cp * (1 + Math.sin(f / 8) * 0.03)})`, background: C.accent, boxShadow: `0 0 80px ${C.accent}AA`, display: "flex", alignItems: "center", justifyContent: "center", ...display(40, 105), color: C.accentInk, textAlign: "center" }}>
        {v.core}
      </div>
    </AbsoluteFill>
  );
};

/* ── phone: a tilted 3D phone with chat bubbles or notifications ────────────── */
const Phone: React.FC<P> = ({ v, cont, dur }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const msgs: [string, string][] = v.msgs ?? [];
  const notifs: [string, string][] = v.notifs ?? [];
  const n = Math.max(msgs.length, notifs.length);
  const step = Math.max(10, Math.min(26, (dur * 0.7) / Math.max(1, n)));
  const tilt = Math.sin(f / 40) * 4;
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div style={{ position: "absolute", left: 420 - 200, top: -40, width: 400, height: 600, borderRadius: 56, background: "#0A0B0F", border: "3px solid #2B3040", boxShadow: `0 50px 120px rgba(0,0,0,.7), 0 0 0 10px #15181F, 0 0 80px ${C.accent}22`, transform: `rotateY(${-14 + tilt}deg) rotateX(6deg) translateY(${(1 - p) * 200}px)`, opacity: p, overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 14, left: 150, width: 100, height: 26, borderRadius: 13, background: "#000" }} />
        <div style={{ padding: "58px 22px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid #1E222C" }}>
          <div style={{ width: 40, height: 40, borderRadius: 20, background: v.app === "WhatsApp" ? "#25D366" : C.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Mark size={24} mono color={C.accentInk} />
          </div>
          <div style={{ ...body(24, 700) }}>{v.app}</div>
          <div style={{ marginLeft: "auto", ...label(14), color: C.accent }}>live</div>
        </div>
        <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
          {msgs.map(([dir, text], i) => {
            const mp = cont ? 1 : sp(8 + i * step);
            const out = dir === "out";
            return (
              <div key={i} style={{ alignSelf: out ? "flex-end" : "flex-start", maxWidth: "86%", opacity: mp, transform: `translateY(${(1 - mp) * 30}px) scale(${0.85 + 0.15 * mp})`, transformOrigin: out ? "right bottom" : "left bottom", ...body(24, 550), lineHeight: 1.32, padding: "12px 16px", borderRadius: 20, borderBottomRightRadius: out ? 4 : 20, borderBottomLeftRadius: out ? 20 : 4, background: out ? (v.app === "WhatsApp" ? "#1F6E4A" : C.accent) : "#20242E", color: out && v.app !== "WhatsApp" ? C.accentInk : C.text }}>
                {text}
              </div>
            );
          })}
          {notifs.map(([app, text], i) => {
            const mp = cont ? 1 : sp(8 + i * step);
            return (
              <div key={i} style={{ ...glass(i === notifs.length - 1 && mp > 0.5), borderRadius: 18, padding: "12px 16px", opacity: mp, transform: `translateY(${(1 - mp) * -60}px)` }}>
                <div style={{ ...label(13), color: C.accent }}>{app}</div>
                <div style={{ ...body(22, 600), marginTop: 4 }}>{text}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ── email: a compose window, lines appear one by one ───────────────────────── */
const Email: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const p = enter(sp, cont, 0);
  const lines: string[] = v.lines;
  return (
    <Center>
      <div style={{ width: 800, ...glass(), borderRadius: 22, overflow: "hidden", opacity: p, transform: `translateY(${(1 - p) * 80}px)` }}>
        <div style={{ display: "flex", gap: 8, padding: "14px 18px", background: "rgba(255,255,255,.04)", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
          {[C.red, C.amber, C.accent].map((c) => <div key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c }} />)}
          <div style={{ ...label(16), color: C.muted, marginLeft: 12 }}>New message</div>
        </div>
        <div style={{ padding: "16px 28px", borderBottom: "1px solid rgba(255,255,255,.08)", ...body(28, 700) }}>
          <span style={{ ...label(18), color: C.muted, marginRight: 14 }}>Subject</span>
          {v.subject}
        </div>
        <div style={{ padding: "20px 28px 28px", display: "flex", flexDirection: "column", gap: 14, minHeight: 200 }}>
          {lines.map((l, i) => {
            const isNew = v.active === i;
            const lp = isNew && !cont ? sp(6) : cont || v.active === undefined ? (v.active === undefined ? sp(6 + i * 8) : 1) : 1;
            return (
              <div key={i} style={{ ...body(32, 550), opacity: lp, transform: `translateX(${(1 - lp) * 40}px)`, borderLeft: `5px solid ${isNew ? C.accent : "transparent"}`, paddingLeft: 16, color: isNew ? C.text : `${C.text}CC` }}>
                {l}
              </div>
            );
          })}
        </div>
      </div>
    </Center>
  );
};

/* ── dash: KPI tiles with sparklines ─────────────────────────────────────────── */
const Dash: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const tiles: [string, string][] = v.tiles;
  const cols = tiles.length > 4 ? 3 : tiles.length === 4 ? 2 : tiles.length;
  const w = cols === 3 ? 262 : cols === 2 ? 400 : 260;
  return (
    <Center>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap: 16 }}>
        {tiles.map(([name, val], i) => {
          const p = enter(sp, cont, i * 3);
          const on = v.active === i;
          const fl = v.flag === i;
          const ap = on ? sp(4) : 1;
          const pts = Array.from({ length: 12 }, (_, k) => 50 - (Math.sin(k * 0.9 + i) * 12 + k * (fl ? 3 : 2.2)));
          const draw = clamp01((f - 6 - i * 3) / 24);
          const d = pts.slice(0, Math.max(2, Math.ceil(draw * 12))).map((y, k) => `${k ? "L" : "M"}${(k / 11) * (w - 48)} ${y}`).join(" ");
          return (
            <div key={i} style={{ ...glass(on || fl, fl ? C.amber : C.accent), padding: "18px 22px", height: tiles.length > 4 ? 200 : 220, opacity: p * (v.active >= 0 && !on && !fl ? 0.55 : 1), transform: `translateY(${(1 - p) * 40}px) scale(${on ? 1 + 0.05 * ap : 1})` }}>
              <div style={{ ...label(17), color: on ? C.accent : C.muted }}>{name}</div>
              <div style={{ ...display(val.length > 6 ? 44 : 58, 100), color: fl ? C.amber : on ? C.accent : C.text, marginTop: 10, fontVariantNumeric: "tabular-nums" }}>{val}</div>
              <svg width={w - 48} height={60} style={{ marginTop: 8 }}>
                <path d={d} fill="none" stroke={fl ? C.amber : on ? C.accent : C.muted} strokeWidth={3} strokeLinecap="round" />
              </svg>
            </div>
          );
        })}
      </div>
    </Center>
  );
};

/* ── prompt: a copy-ready prompt card, typed out ────────────────────────────── */
const Prompt: React.FC<P> = ({ v, dur }) => {
  const { f, sp } = useT();
  const p = sp(0);
  const text = String(v.text);
  const typed = Math.floor(text.length * clamp01((f - 6) / Math.max(12, dur * 0.72)));
  const done = typed >= text.length;
  const size = text.length > 150 ? 32 : text.length > 110 ? 36 : 40;
  return (
    <Center>
      <div style={{ width: 820, ...glass(true), borderRadius: 26, padding: "24px 30px 30px", opacity: p, transform: `translateY(${(1 - p) * 60}px) rotateX(${(1 - p) * 20}deg)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ ...label(18), color: C.accent }}>{v.label}</div>
          <div style={{ ...label(16), padding: "8px 14px", borderRadius: 999, background: done ? C.accent : "rgba(255,255,255,.08)", color: done ? C.accentInk : C.muted }}>{done ? "Copied ✓" : "Copy"}</div>
        </div>
        <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: size, lineHeight: 1.36, color: C.text, minHeight: size * 1.36 * 4 }}>
          {text.slice(0, typed)}
          <span style={{ display: "inline-block", width: size * 0.55, height: size, marginLeft: 2, verticalAlign: "text-bottom", background: C.accent, opacity: done && Math.floor(f / 15) % 2 ? 0 : 1 }} />
        </div>
      </div>
    </Center>
  );
};

/* ── formula: chips joined by operators ──────────────────────────────────────── */
const OPS = new Set(["+", "−", "-", "×", "÷", "=", "→"]);
const Formula: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  let parts: string[] = v.parts;
  if (!parts.some((x) => OPS.has(x))) parts = parts.flatMap((x, i) => (i ? ["+", x] : [x]));
  const eq = parts.indexOf("=");
  let chip = -1;
  return (
    <Center>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "18px 14px", maxWidth: 840 }}>
        {parts.map((x, i) => {
          const p = enter(sp, cont, i * 4);
          if (OPS.has(x)) return <span key={i} style={{ ...display(64, 100), color: C.muted, opacity: p }}>{x}</span>;
          chip += 1;
          const result = eq >= 0 && i > eq;
          const on = v.active === chip || result;
          return (
            <span key={i} style={{ ...glass(on), ...display(x.length > 10 ? 36 : 46, 104), padding: "18px 26px", color: result ? C.accentInk : on ? C.accent : C.text, background: result ? C.accent : glass(on).background, opacity: p * (v.active !== undefined && !on ? 0.5 : 1), transform: `scale(${(0.6 + 0.4 * p) * (on ? 1.08 : 1)})` }}>
              {x}
            </span>
          );
        })}
      </div>
    </Center>
  );
};

/* ── stack3d: isometric layers, bottom up ────────────────────────────────────── */
const Stack3d: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const layers: string[] = v.layers;
  const glow: number[] = v.glow ?? [];
  const cx = 270, w = 400, d = 150, h = 30, gap = 78;
  return (
    <AbsoluteFill>
      <svg width={840} height={520} style={{ position: "absolute", top: -10, overflow: "visible" }}>
        {layers.map((name, i) => {
          const p = enter(sp, cont, i * 5);
          const on = v.active === i || glow.includes(i);
          const lift = v.active === i ? -26 - Math.sin(f / 10) * 4 : 0;
          const y = 430 - i * gap + lift - (1 - p) * 300;
          const top = `${cx},${y - d / 2} ${cx + w / 2},${y} ${cx},${y + d / 2} ${cx - w / 2},${y}`;
          const left = `${cx - w / 2},${y} ${cx},${y + d / 2} ${cx},${y + d / 2 + h} ${cx - w / 2},${y + h}`;
          const right = `${cx + w / 2},${y} ${cx},${y + d / 2} ${cx},${y + d / 2 + h} ${cx + w / 2},${y + h}`;
          const col = on ? C.accent : "#2A3040";
          return (
            <g key={i} opacity={p * (v.active >= 0 && !on ? 0.6 : 1)}>
              <polygon points={left} fill={on ? "#7FA61C" : "#161A22"} />
              <polygon points={right} fill={on ? "#5C7A12" : "#10131A"} />
              <polygon points={top} fill={on ? `${C.accent}` : "#1C212C"} stroke={col} strokeWidth={2} style={{ filter: on ? `drop-shadow(0 0 24px ${C.accent}AA)` : "none" }} />
              <line x1={cx + w / 2 + 10} y1={y} x2={560} y2={y} stroke={on ? C.accent : C.lineStrong} strokeWidth={2} strokeDasharray="4 6" />
              <text x={575} y={y + 12} fill={on ? C.accent : C.text} style={{ fontFamily: F.body, fontWeight: 700, fontSize: 34 }}>{name}</text>
              <text x={cx - 12} y={y + 12} fill={on ? C.accentInk : C.muted} style={{ fontFamily: F.mono, fontSize: 28, fontWeight: 700 }}>{i + 1}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ── rec: screen recording mock with a moving cursor ─────────────────────────── */
const Rec: React.FC<P> = ({ v, cont, dur }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const steps: string[] = v.steps;
  const per = Math.max(12, (dur * 0.8) / steps.length);
  const cur = Math.min(steps.length - 1, Math.floor(Math.max(0, f - 8) / per));
  const secs = Math.floor(f / 30);
  return (
    <Center>
      <div style={{ width: 800, ...glass(), borderRadius: 22, overflow: "hidden", opacity: p, transform: `scale(${0.9 + 0.1 * p})`, position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 20px", borderBottom: "1px solid rgba(255,255,255,.08)" }}>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: C.red, opacity: Math.floor(f / 12) % 2 ? 0.3 : 1, boxShadow: `0 0 16px ${C.red}` }} />
          <div style={{ ...label(18), color: C.red }}>REC {`00:0${secs}`.slice(-5)}</div>
          <div style={{ ...label(16), color: C.muted, marginLeft: "auto" }}>{v.label}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, padding: 24 }}>
          {steps.map((s, i) => (
            <div key={i} style={{ ...glass(i === cur), borderRadius: 16, padding: "22px 20px", ...body(30, 700), color: i <= cur ? C.text : C.muted, display: "flex", gap: 12, alignItems: "center" }}>
              <span style={{ ...label(18), color: i <= cur ? C.accent : C.muted }}>{String(i + 1).padStart(2, "0")}</span>
              {s}
            </div>
          ))}
        </div>
        <svg width={40} height={40} viewBox="0 0 24 24" style={{ position: "absolute", left: 24 + (cur % 2) * 380 + 260 + Math.sin(f / 6) * 4, top: 92 + Math.floor(cur / 2) * 102 + 40, filter: "drop-shadow(0 4px 8px rgba(0,0,0,.6))" }}>
          <path d="M3 2l7 19 2.5-7.5L20 11z" fill={C.text} stroke={C.bg} strokeWidth={1.4} />
        </svg>
      </div>
    </Center>
  );
};

/* ── chunks: a document splitting into retrievable pieces ────────────────────── */
const Chunks: React.FC<P> = ({ v }) => {
  const { sp } = useT();
  const n: number = v.n ?? 6;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 40, top: 60, width: 250, height: 380, background: "#F3F1EA", borderRadius: 14, padding: 20, boxShadow: "0 30px 70px rgba(0,0,0,.6)", opacity: 1 - 0.5 * sp(10) }}>
        <div style={{ ...label(14), color: "#6B6A63", marginBottom: 14 }}>{v.doc}</div>
        {Array.from({ length: 11 }).map((_, i) => <div key={i} style={{ height: 10, width: `${90 - (i % 3) * 18}%`, background: "#D9D6CB", borderRadius: 5, marginBottom: 14 }} />)}
      </div>
      {Array.from({ length: n }).map((_, i) => {
        const p = sp(10 + i * 4, 13, 120);
        const col = i % 2, row = Math.floor(i / 2);
        const x = interpolate(p, [0, 1], [70, 380 + col * 225]);
        const y = interpolate(p, [0, 1], [90 + i * 50, 40 + row * 140]);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 205, height: 118, ...glass(i === 2 && p > 0.9), borderRadius: 14, padding: 14, transform: `rotate(${(1 - p) * (i % 2 ? 10 : -10)}deg)` }}>
            <div style={{ ...label(13), color: i === 2 ? C.accent : C.muted }}>Chunk {i + 1}</div>
            {[0, 1, 2].map((k) => <div key={k} style={{ height: 8, width: `${92 - k * 22}%`, background: "rgba(255,255,255,.18)", borderRadius: 4, marginTop: 10 }} />)}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ── matrix: an impact × effort 2×2 ──────────────────────────────────────────── */
const QUAD = [["Quick wins", C.accent], ["Big bets", C.amber], ["Nice to have", C.muted], ["Distractions", C.red]] as const;
const Matrix: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const p = enter(sp, cont, 0);
  const X = 200, Y = 10, W = 560, H = 460;
  const dots: [string, number, number][] = v.dots ?? [];
  const quadOf = (x: number, y: number) => (y >= 0.5 ? (x < 0.5 ? 0 : 1) : x < 0.5 ? 2 : 3);
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <svg width={840} height={500} style={{ position: "absolute", overflow: "visible" }}>
        {[0, 1, 2, 3].map((q) => {
          const on = v.quad === q;
          return <rect key={q} x={X + (q % 2) * (W / 2)} y={Y + Math.floor(q / 2) * (H / 2)} width={W / 2 - 6} height={H / 2 - 6} rx={18} fill={on ? `${QUAD[q][1]}2E` : "rgba(255,255,255,.06)"} stroke={on ? QUAD[q][1] : "rgba(255,255,255,.28)"} strokeWidth={on ? 3 : 1.5} />;
        })}
        <text x={X + W / 2} y={Y + H + 40} textAnchor="middle" fill={C.muted} style={{ fontFamily: F.mono, fontSize: 22, letterSpacing: 3 }}>EFFORT →</text>
        <text x={X - 30} y={Y + H / 2} textAnchor="middle" fill={C.muted} transform={`rotate(-90 ${X - 30} ${Y + H / 2})`} style={{ fontFamily: F.mono, fontSize: 22, letterSpacing: 3 }}>IMPACT →</text>
      </svg>
      {[0, 1, 2, 3].map((q) => (
        <div key={q} style={{ position: "absolute", left: X + (q % 2) * (W / 2) + 16, top: Y + Math.floor(q / 2) * (H / 2) + 12, ...label(21), color: v.quad === q ? QUAD[q][1] : C.muted }}>{QUAD[q][0]}</div>
      ))}
      {dots.map(([name, x, y], i) => {
        const dp = enter(sp, cont, 6 + i * 5);
        const inQ = v.quad === undefined || quadOf(x, y) === v.quad;
        return (
          <div key={i} style={{ position: "absolute", left: X + x * W, top: Y + (1 - y) * H, transform: `translate(-50%,-50%) scale(${dp * (v.quad !== undefined && inQ ? 1.15 : 1)})`, display: "flex", alignItems: "center", gap: 8, opacity: v.quad !== undefined && !inQ ? 0.3 : 1 }}>
            <div style={{ width: 22, height: 22, borderRadius: 11, background: inQ && v.quad !== undefined ? QUAD[v.quad][1] : C.text, boxShadow: `0 0 18px ${C.accent}88` }} />
            <div style={{ ...body(22, 700), whiteSpace: "nowrap", background: "rgba(7,26,29,.7)", padding: "2px 8px", borderRadius: 8 }}>{name}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ── buckets: items dropping into labelled columns ───────────────────────────── */
const Buckets: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const cols: string[] = v.cols;
  const items: [string, number][] = (v.items ?? []).slice(0, v.upto ?? 99);
  const cw = 840 / cols.length;
  const colors = [C.red, C.accent, C.amber, C.text];
  return (
    <AbsoluteFill>
      {cols.map((c, i) => {
        const p = enter(sp, cont, i * 3);
        return (
          <div key={i} style={{ position: "absolute", left: i * cw + 8, width: cw - 16, top: 60, height: 440, borderRadius: "0 0 24px 24px", borderLeft: `2px solid ${colors[i]}66`, borderRight: `2px solid ${colors[i]}66`, borderBottom: `4px solid ${colors[i]}`, background: `linear-gradient(180deg, transparent, ${colors[i]}14)`, opacity: p }}>
            <div style={{ position: "absolute", top: -54, left: 0, right: 0, textAlign: "center", ...display(30, 100), textTransform: "uppercase", color: colors[i] }}>{c}</div>
          </div>
        );
      })}
      {items.map(([name, col], k) => {
        const idx = items.slice(0, k).filter((x) => x[1] === col).length;
        const fresh = !cont || k >= items.length - 2;
        const p = fresh ? sp(4 + (k - Math.max(0, cont ? items.length - 2 : 0)) * 5, 12, 120) : 1;
        const yEnd = 440 - 12 - (idx + 1) * 78;
        return (
          <div key={k} style={{ position: "absolute", left: col * cw + 18, width: cw - 36, top: 60 + interpolate(p, [0, 1], [-300, yEnd]), ...glass(), borderRadius: 14, padding: "14px 10px", textAlign: "center", ...body(24, 700), transform: `rotate(${(1 - p) * (k % 2 ? 12 : -12)}deg)` }}>
            {name}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ── web: a landing page wireframe built section by section ──────────────────── */
const Web: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const secs: string[] = v.sections;
  const hs = [96, 70, 88, 92, 80, 70, 64];
  const off = (a: number) => (a > 3 ? -(a - 3) * 90 : 0);
  const prev = cont ? off(v.active - 1) : off(v.active);
  const so = spring({ frame: f - 2, fps: 30, config: { damping: 18 } });
  const offset = prev + (off(v.active) - prev) * so;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <div style={{ position: "absolute", left: 150, top: -20, width: 540, height: 540, ...glass(), borderRadius: 22, overflow: "hidden" }}>
        <div style={{ display: "flex", gap: 8, padding: "12px 16px", borderBottom: "1px solid rgba(255,255,255,.08)", background: "rgba(7,26,29,.9)", position: "relative", zIndex: 2 }}>
          {[C.red, C.amber, C.accent].map((c) => <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
          <div style={{ marginLeft: 12, ...label(13), color: C.muted }}>yourcompany.com</div>
        </div>
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 12, transform: `translateY(${offset}px)` }}>
          {secs.map((s, i) => {
            const on = v.active === i;
            const built = v.active < 0 || i <= v.active;
            return (
              <div key={i} style={{ height: hs[i % hs.length], borderRadius: 14, border: built ? `2px solid ${on ? C.accent : "rgba(255,255,255,.16)"}` : "2px dashed rgba(255,255,255,.14)", background: on ? `${C.accent}22` : built ? "rgba(255,255,255,.05)" : "transparent", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 18px", boxShadow: on ? `0 0 40px ${C.accent}44` : "none" }}>
                <span style={{ ...body(26, 700), color: on ? C.accent : built ? C.text : C.muted }}>{s}</span>
                <span style={{ ...label(14), color: on ? C.accent : C.muted }}>{String(i + 1).padStart(2, "0")}</span>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ── tree: one source fanning out to many outputs ────────────────────────────── */
const Tree: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const leaves: string[] = v.leaves;
  const active: number[] | undefined = v.active;
  const two = leaves.length > 5;
  const per = two ? Math.ceil(leaves.length / 2) : leaves.length;
  const pos = (i: number) => {
    const c = two ? Math.floor(i / per) : 0;
    const r = i % per;
    return { x: two ? 360 + c * 250 : 480, y: 30 + (r * 440) / Math.max(1, per - 1) };
  };
  return (
    <AbsoluteFill>
      <svg width={840} height={500} style={{ position: "absolute", overflow: "visible" }}>
        {leaves.map((_, i) => {
          const { x, y } = pos(i);
          const on = !active || active.includes(i);
          const p = enter(sp, cont, 6 + i * 3);
          return <path key={i} d={`M150 250 C 260 250, ${x - 90} ${y}, ${x} ${y}`} fill="none" stroke={on ? C.accent : C.lineStrong} strokeWidth={on ? 3 : 2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={on ? 0.9 : 0.5} />;
        })}
      </svg>
      <div style={{ position: "absolute", left: 20, top: 250, transform: "translateY(-50%)", width: 150, height: 150, borderRadius: 75, background: C.accent, boxShadow: `0 0 70px ${C.accent}99`, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", ...display(32, 100), color: C.accentInk }}>{v.root}</div>
      {leaves.map((l, i) => {
        const { x, y } = pos(i);
        const p = enter(sp, cont, 8 + i * 3);
        const on = !active || active.includes(i);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(0,-50%) scale(${p})`, transformOrigin: "left", ...glass(on && !!active), borderRadius: 12, padding: "8px 14px", ...body(two ? 22 : 30, 700), color: on ? C.text : C.muted, whiteSpace: "nowrap", opacity: on ? 1 : 0.5 }}>
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ── template: a fill-in-the-blanks sentence ─────────────────────────────────── */
const Template: React.FC<P> = ({ v, cont, dur }) => {
  const { f, sp } = useT();
  const parts: string[] = v.parts;
  const rows: [string, string][] = [];
  for (let i = 0; i + 1 < parts.length; i += 2) rows.push([parts[i].replace(/[.,]/g, "").trim(), parts[i + 1]]);
  return (
    <Center gap={10}>
      {rows.map(([lab, val], i) => {
        const k = i + 1;
        const filled = k <= v.fill;
        const current = k === v.fill && v.fill < rows.length;
        const p = enter(sp, cont, i * 2);
        const typed = current && !cont ? Math.floor(val.length * clamp01((f - 4) / Math.max(10, dur * 0.45))) : val.length;
        return (
          <div key={i} style={{ width: 840, display: "flex", alignItems: "center", gap: 20, opacity: p, padding: "8px 18px", borderRadius: 14, ...(current ? glass(true) : { border: "1.5px solid transparent" }) }}>
            <div style={{ ...label(24), color: current ? C.accent : C.muted, width: 130, flexShrink: 0 }}>{lab}</div>
            {filled ? (
              <div style={{ ...body(36, 750), color: current ? C.text : C.accent }}>
                {val.slice(0, typed)}
                {current && typed < val.length ? <span style={{ color: C.accent }}>▌</span> : null}
              </div>
            ) : (
              <div style={{ flex: 1, height: 4, borderBottom: `4px dashed ${C.lineStrong}`, marginTop: 20 }} />
            )}
          </div>
        );
      })}
    </Center>
  );
};

/* ── terminal: an agent's tool calls, typed ──────────────────────────────────── */
const Terminal: React.FC<P> = ({ v, dur }) => {
  const { f, sp } = useT();
  const p = sp(0);
  const lines: string[] = v.lines;
  const per = Math.max(10, (dur * 0.75) / lines.length);
  return (
    <Center>
      <div style={{ width: 820, background: "#07090D", border: `1.5px solid ${C.lineStrong}`, borderRadius: 20, overflow: "hidden", boxShadow: `0 30px 80px rgba(0,0,0,.6), 0 0 60px ${C.accent}1A`, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
        <div style={{ padding: "12px 18px", borderBottom: `1px solid ${C.line}`, ...label(16), color: C.muted }}>agent · run 0042</div>
        <div style={{ padding: "22px 26px", minHeight: 280 }}>
          {lines.map((l, i) => {
            const t = clamp01((f - 6 - i * per) / (per * 0.6));
            if (t <= 0) return null;
            const cmd = l.trim().startsWith(">");
            return (
              <div key={i} style={{ fontFamily: F.mono, fontSize: 32, lineHeight: 1.6, color: cmd ? C.accent : C.muted, whiteSpace: "pre" }}>
                {l.slice(0, Math.ceil(l.length * t))}
              </div>
            );
          })}
        </div>
      </div>
    </Center>
  );
};

/* ── book: a 3D cover for a cited source ─────────────────────────────────────── */
const Book: React.FC<P> = ({ v }) => {
  const { f, sp } = useT();
  const p = sp(0);
  const sheen = ((f * 3) % 160) - 30;
  return (
    <AbsoluteFill style={{ perspective: 1200 }}>
      <div style={{ position: "absolute", left: 250, top: -10, width: 340, height: 480, borderRadius: "6px 16px 16px 6px", background: `linear-gradient(135deg, #1B2410, #0B0D12)`, border: `2px solid ${C.accent}66`, boxShadow: `-18px 30px 70px rgba(0,0,0,.7), inset 10px 0 0 rgba(0,0,0,.4)`, transform: `rotateY(${-24 + (1 - p) * -50 + Math.sin(f / 30) * 4}deg) rotateX(4deg)`, opacity: p, padding: 34, display: "flex", flexDirection: "column", justifyContent: "space-between", overflow: "hidden" }}>
        <div style={{ ...label(16), color: C.accent }}>Source</div>
        <div style={{ ...display(v.title.length > 12 ? 44 : 60, 100), color: C.text, textTransform: "uppercase" }}>{v.title}</div>
        <div style={{ ...body(24, 600), color: C.muted }}>{v.author}</div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sheen}%`, width: 60, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.12), transparent)", transform: "skewX(-15deg)" }} />
      </div>
    </AbsoluteFill>
  );
};

export const REG2: Record<string, React.FC<P>> = {
  ...REG1,
  slam: Slam,
  orbit: Orbit,
  phone: Phone,
  email: Email,
  dash: Dash,
  prompt: Prompt,
  formula: Formula,
  stack3d: Stack3d,
  rec: Rec,
  chunks: Chunks,
  matrix: Matrix,
  buckets: Buckets,
  web: Web,
  tree: Tree,
  template: Template,
  terminal: Terminal,
  book: Book,
};
