import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, HANDLE, SITE, display, label } from "./theme";
import { Mark, clamp01 } from "./ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Viz = { m: string; eg?: boolean; [k: string]: any };
export type P = { v: Viz; cont: boolean; dur: number };

/** The stage: the area between the headline and the captions, clear of Instagram's right rail. */
export const STAGE = { top: 700, left: 80, width: 840, height: 500 };

const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, fps, sp: (delay: number, damping = 15) => spring({ frame: f - delay, fps, config: { damping, stiffness: 150, mass: 0.8 } }) };
};

/** `cont` = this beat continues the previous beat's motif, so skip the entrance. */
const enter = (sp: (d: number) => number, cont: boolean, delay: number) => (cont ? 1 : sp(delay));

const card = (on = false, tone: "accent" | "red" | "amber" = "accent"): React.CSSProperties => {
  const col = tone === "red" ? C.red : tone === "amber" ? C.amber : C.accent;
  return {
    background: on ? `${col}14` : `${C.panel}E6`,
    border: `2px solid ${on ? col : C.lineStrong}`,
    borderRadius: 22,
    boxShadow: on ? `0 0 50px ${col}33, inset 0 0 30px ${col}10` : "0 20px 50px rgba(0,0,0,.45)",
  };
};
const body = (size = 40, weight = 600): React.CSSProperties => ({ fontFamily: F.body, fontWeight: weight, fontSize: size, lineHeight: 1.2, color: C.text });

const Center: React.FC<{ children: React.ReactNode; col?: boolean; gap?: number }> = ({ children, col = true, gap = 18 }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: col ? "column" : "row", alignItems: "center", justifyContent: "center", gap }}>
    {children}
  </div>
);

const Tick: React.FC<{ size?: number; color?: string; p?: number }> = ({ size = 34, color = C.accentInk, p = 1 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - p)} />
  </svg>
);

/* ---------------------------------------------------------------- motifs */

const Stack: React.FC<P> = ({ v, cont, dur }) => {
  const { f, sp } = useT();
  const items: string[] = v.items;
  return (
    <Center gap={14}>
      {v.label ? <div style={{ ...label(26), color: C.accent, marginBottom: 6 }}>{v.label}</div> : null}
      {items.map((it, i) => {
        const p = enter(sp, cont, i * 4);
        const fallStart = Math.max(30, dur * 0.6) + (items.length - i) * 3;
        const t = v.fall ? Math.max(0, f - fallStart) : 0;
        const y = (1 - p) * -260 + t * t * 0.9;
        const r = v.fall ? (i % 2 ? 1 : -1) * t * (1.4 + i * 0.3) : (i % 2 ? 1.5 : -1.5);
        return (
          <div
            key={i}
            style={{
              ...card(),
              ...body(42, 700),
              width: 560 - i * 10,
              padding: "20px 30px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              opacity: p * (v.fall ? clamp01(1 - t / 26) : 1),
              transform: `translateY(${y}px) rotate(${r}deg)`,
            }}
          >
            <span>{it}</span>
            <span style={{ ...label(20), color: C.muted }}>{String(i + 1).padStart(2, "0")}</span>
          </div>
        );
      })}
    </Center>
  );
};

const Funnel: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const items: string[] = v.items;
  return (
    <Center gap={18}>
      {items.map((it, i) => {
        const p = enter(sp, cont, i * 5);
        const on = v.active === i;
        const past = v.active > i;
        const w = 820 - i * 170;
        return (
          <div
            key={i}
            style={{
              width: w * p,
              height: 118,
              clipPath: "polygon(0 0, 100% 0, 93% 100%, 7% 100%)",
              background: on ? C.accent : past ? `${C.accent}30` : C.panel,
              border: `2px solid ${C.lineStrong}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 18,
              transform: `scale(${on ? 1.04 : 1})`,
              transition: "none",
            }}
          >
            <span style={{ ...label(24), color: on ? C.accentInk : C.muted }}>{i + 1}</span>
            <span style={{ ...body(44, 800), color: on ? C.accentInk : C.text, whiteSpace: "nowrap" }}>{it}</span>
            {past ? <Tick size={34} color={C.accent} /> : null}
          </div>
        );
      })}
    </Center>
  );
};

const Count: React.FC<P> = ({ v, cont, dur }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const prog = interpolate(f, [4, Math.min(dur - 6, 40)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) });
  const from = v.down ? Math.round(v.to * 2.6) : 0;
  const raw = from + (v.to - from) * prog;
  const n = v.decimals ? raw.toFixed(v.decimals) : String(Math.round(raw));
  const s = v.pad ? n.padStart(v.pad, "0") : n;
  const done = prog >= 1;
  return (
    <Center gap={10}>
      <div style={{ ...display(250, 112), color: done ? C.accent : C.text, textShadow: done ? `0 0 80px ${C.accent}66` : "none", transform: `scale(${0.8 + 0.2 * p})`, opacity: p, fontVariantNumeric: "tabular-nums" }}>
        {v.prefix ?? ""}
        {s}
        {v.suffix ?? ""}
      </div>
      <div style={{ ...label(30), color: C.muted, opacity: p }}>{v.label}</div>
    </Center>
  );
};

const Scale: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const tilt = interpolate(spring({ frame: f - 10, fps: 30, config: { damping: 8, stiffness: 70 } }), [0, 1], [0, v.tip === 0 ? -12 : 12]);
  const Pan: React.FC<{ text: string; side: number; on: boolean }> = ({ text, side, on }) => (
    <div style={{ position: "absolute", left: side ? 600 : 0, top: 60, width: 240, display: "flex", flexDirection: "column", alignItems: "center", transform: `rotate(${-tilt}deg)` }}>
      <div style={{ width: 2, height: 90, background: C.lineStrong }} />
      <div style={{ ...card(on, side ? "red" : "accent"), ...body(36, 800), padding: "22px 26px", textAlign: "center", width: 240 }}>{text}</div>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <div style={{ position: "absolute", left: 0, top: 70, width: 840, height: 400, transform: `rotate(${tilt}deg)`, transformOrigin: "420px 0" }}>
        <div style={{ position: "absolute", left: 120, right: 120, top: 58, height: 8, borderRadius: 4, background: C.text }} />
        <Pan text={v.left} side={0} on={v.tip === 0} />
        <Pan text={v.right} side={1} on={v.tip === 1} />
      </div>
      <div style={{ position: "absolute", left: 400, top: 60, width: 40, height: 380, clipPath: "polygon(50% 0, 100% 100%, 0 100%)", background: C.lineStrong }} />
    </AbsoluteFill>
  );
};

const Flow: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const nodes: string[] = v.nodes;
  const vertical = nodes.length > 3;
  const toneCol = v.tone === "bad" ? C.red : C.accent;
  const pulse = (f % 36) / 36;
  return (
    <Center col={vertical} gap={0}>
      {nodes.map((n, i) => {
        const p = enter(sp, cont, i * 4);
        const on = v.active === i;
        const lit = v.active >= i;
        const edgeLit = v.active > i;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                ...card(on, v.tone === "bad" ? "red" : "accent"),
                ...body(vertical ? 38 : 50, 700),
                padding: vertical ? "16px 34px" : "30px 36px",
                minWidth: vertical ? 420 : 0,
                textAlign: "center",
                color: on ? (v.tone === "bad" ? C.red : C.accent) : lit && v.active >= 0 ? C.text : `${C.text}CC`,
                opacity: p,
                transform: `scale(${0.85 + 0.15 * p})`,
              }}
            >
              {n}
            </div>
            {i < nodes.length - 1 ? (
              <div style={{ position: "relative", width: vertical ? 4 : 90, height: vertical ? 34 : 4, background: edgeLit ? toneCol : C.lineStrong, opacity: p }}>
                {edgeLit || v.active < 0 ? (
                  <div
                    style={{
                      position: "absolute",
                      width: 14,
                      height: 14,
                      borderRadius: 7,
                      background: v.active < 0 ? C.muted : toneCol,
                      boxShadow: `0 0 18px ${toneCol}`,
                      left: vertical ? -5 : `calc(${pulse * 100}% - 7px)`,
                      top: vertical ? `calc(${pulse * 100}% - 7px)` : -5,
                    }}
                  />
                ) : null}
              </div>
            ) : null}
          </React.Fragment>
        );
      })}
      {v.tone === "bad" && nodes[0] === nodes[nodes.length - 1] ? <div style={{ ...label(24), color: C.red, marginTop: 18 }}>↺ back to the start</div> : null}
    </Center>
  );
};

const Check: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const items: string[] = v.items;
  const flag: number[] = v.flag ?? [];
  const strike: number[] = v.strike ?? [];
  const keep: number[] = v.keep ?? [];
  const done = v.done ?? 0;
  return (
    <Center gap={14}>
      {items.map((it, i) => {
        const p = enter(sp, cont, i * 3);
        const isDone = i < done;
        const tp = isDone ? clamp01(sp(6 + i * 5)) : 0;
        const fl = flag.includes(i);
        const st = strike.includes(i);
        const kp = keep.includes(i);
        const sp2 = st ? sp(4 + i * 5) : 0;
        return (
          <div
            key={i}
            style={{
              ...card(fl || kp || (isDone && tp > 0.5), fl ? "red" : "accent"),
              width: 720,
              padding: "16px 24px",
              display: "flex",
              alignItems: "center",
              gap: 22,
              opacity: p * (st ? 1 - 0.55 * sp2 : 1),
              transform: `translateX(${(1 - p) * 80}px)`,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 12,
                flexShrink: 0,
                border: `3px solid ${fl ? C.red : isDone || kp ? C.accent : C.lineStrong}`,
                background: isDone || kp ? C.accent : "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                ...body(30, 800),
                color: C.red,
              }}
            >
              {isDone ? <Tick p={tp} /> : kp ? <Tick /> : fl ? "!" : null}
            </div>
            <span style={{ ...body(40, 650), position: "relative", color: fl ? C.red : C.text }}>
              {it}
              {st ? <span style={{ position: "absolute", left: -6, right: -6, top: "54%", height: 5, background: C.red, transform: `scaleX(${sp2})`, transformOrigin: "left" }} /> : null}
            </span>
          </div>
        );
      })}
    </Center>
  );
};

const Vs: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const sides: [string[], "left" | "right"][] = [[v.left, "left"], [v.right, "right"]];
  const single = !v.right?.[0];
  return (
    <Center col={false} gap={30}>
      {sides
        .filter(([s]) => s && s[0])
        .map(([s, k], i) => {
          const p = enter(sp, cont, i * 6);
          const win = v.win === k;
          const lose = v.win && !win;
          return (
            <div
              key={k}
              style={{
                ...card(win),
                width: single ? 600 : 400,
                height: 380,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 22,
                padding: 24,
                opacity: p * (lose ? 0.55 : 1),
                transform: `translateY(${(1 - p) * 60}px) scale(${win ? 1.04 : lose ? 0.95 : 1})`,
              }}
            >
              <div style={{ ...display(Math.min(104, Math.floor((single ? 520 : 300) / (Math.max(...s[0].split(" ").map((w) => w.length)) * 0.94))), 105), color: win ? C.accent : C.text, textAlign: "center", textTransform: "uppercase" }}>{s[0]}</div>
              <div style={{ ...label(24), color: C.muted, textAlign: "center" }}>{s[1]}</div>
            </div>
          );
        })}
      {!single ? (
        <div style={{ position: "absolute", ...label(26), color: C.accentInk, background: C.text, borderRadius: 999, width: 74, height: 74, display: "flex", alignItems: "center", justifyContent: "center", letterSpacing: 0 }}>VS</div>
      ) : null}
    </Center>
  );
};

const Doc: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const p = enter(sp, cont, 0);
  const lines: string[] = v.lines;
  return (
    <Center>
      <div style={{ width: 700, background: "#F3F1EA", borderRadius: 18, padding: "34px 44px 44px", boxShadow: "0 40px 90px rgba(0,0,0,.6)", transform: `translateY(${(1 - p) * 120}px) rotate(${(1 - p) * -4 - 1}deg)`, opacity: p }}>
        <div style={{ ...label(22), color: "#6B6A63", borderBottom: "2px solid #D9D6CB", paddingBottom: 16, marginBottom: 24 }}>{v.title}</div>
        {lines.map((l, i) => {
          const lp = cont ? 1 : sp(8 + i * 5);
          const red = v.redline;
          const hi = v.highlight === i;
          const gap = v.gaps && l.includes("[ gap ]");
          const mark = red ? sp(18 + i * 6) : 0;
          return (
            <div key={i} style={{ position: "relative", marginBottom: 16, opacity: lp }}>
              <span style={{ ...body(40, 650), color: "#14151A", background: hi ? `${C.accent}` : "transparent", padding: hi ? "0 8px" : 0, borderRadius: 6 }}>
                {gap
                  ? l.split("[ gap ]").map((part, j, arr) => (
                      <React.Fragment key={j}>
                        {part}
                        {j < arr.length - 1 ? <span style={{ display: "inline-block", width: 150, height: 40, verticalAlign: "middle", border: `3px dashed ${C.red}`, borderRadius: 8 }} /> : null}
                      </React.Fragment>
                    ))
                  : l}
              </span>
              {red ? (
                <>
                  <span style={{ position: "absolute", left: 0, width: `${78 * mark}%`, bottom: -4, height: 4, background: C.red, borderRadius: 2 }} />
                  <span style={{ position: "absolute", right: -30, top: -2, ...body(30, 800), color: C.red, opacity: mark }}>?</span>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </Center>
  );
};

const Bars: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const bars: [string, number][] = v.bars;
  const max = Math.max(...bars.map((b) => b[1]));
  return (
    <Center col={false} gap={bars.length > 3 ? 44 : 80}>
      {bars.map(([name, val], i) => {
        const p = enter(sp, cont, 4 + i * 8);
        const on = v.highlight === i;
        const h = 340 * (val / max) * p;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, height: 480, justifyContent: "flex-end" }}>
            <div style={{ ...display(76, 105), color: on ? C.accent : C.text }}>
              {Math.round(val * p)}
              {v.unit}
            </div>
            <div style={{ width: bars.length > 3 ? 150 : 190, height: Math.max(h, 6), borderRadius: "16px 16px 4px 4px", background: on ? C.accent : C.lineStrong, boxShadow: on ? `0 0 60px ${C.accent}55` : "none" }} />
            <div style={{ ...label(24), color: C.muted }}>{name}</div>
          </div>
        );
      })}
    </Center>
  );
};

const Clock: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const minute = v.spin ? f * 24 : f * 0.6;
  return (
    <Center gap={26}>
      <svg width={360} height={360} viewBox="-100 -100 200 200" style={{ opacity: p, transform: `scale(${0.8 + 0.2 * p})` }}>
        <circle r={92} fill={C.panel} stroke={C.lineStrong} strokeWidth={4} />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1={0} y1={-78} x2={0} y2={i % 3 ? -72 : -66} stroke={C.muted} strokeWidth={3} transform={`rotate(${i * 30})`} />
        ))}
        <line x1={0} y1={0} x2={0} y2={-44} stroke={C.text} strokeWidth={6} strokeLinecap="round" transform={`rotate(${minute / 12 + 180})`} />
        <line x1={0} y1={0} x2={0} y2={-68} stroke={C.accent} strokeWidth={4} strokeLinecap="round" transform={`rotate(${minute})`} />
        <circle r={6} fill={C.accent} />
      </svg>
      <div style={{ ...display(64, 110), color: C.text, opacity: p }}>{v.label}</div>
    </Center>
  );
};

const Chat: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const msgs: [string, string][] = v.msgs;
  return (
    <Center>
      <div style={{ width: 720, ...card(), borderRadius: 34, padding: "22px 26px 30px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, paddingBottom: 14, borderBottom: `1px solid ${C.lineStrong}` }}>
          <div style={{ width: 46, height: 46, borderRadius: 23, background: v.brand ? C.accent : C.lineStrong, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {v.brand ? <Mark size={28} mono color={C.accentInk} /> : null}
          </div>
          <div style={{ ...body(30, 700) }}>{v.brand ?? "Chat"}</div>
          <div style={{ ...label(18), color: C.accent, marginLeft: "auto" }}>{v.noreply ? "" : "online"}</div>
        </div>
        {msgs.map(([dir, text], i) => {
          const p = cont ? 1 : sp(6 + i * 14);
          const out = dir === "out";
          return (
            <div key={i} style={{ alignSelf: out ? "flex-end" : "flex-start", maxWidth: "82%", opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.9 + 0.1 * p})`, transformOrigin: out ? "right" : "left" }}>
              <div style={{ ...body(34, 550), lineHeight: 1.3, padding: "16px 22px", borderRadius: 24, borderBottomRightRadius: out ? 6 : 24, borderBottomLeftRadius: out ? 24 : 6, background: out ? C.accent : C.lineStrong, color: out ? C.accentInk : C.text }}>
                {text}
              </div>
            </div>
          );
        })}
        {v.noreply ? (
          <div style={{ alignSelf: "flex-end", ...label(20), color: C.muted, opacity: clamp01((f - 50) / 10) }}>Seen · no reply</div>
        ) : null}
      </div>
    </Center>
  );
};

const List: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const items: string[] = v.items;
  const big = items.length <= 3;
  return (
    <Center gap={14}>
      {items.map((it, i) => {
        const p = enter(sp, cont, i * 3);
        const on = v.active === i;
        const past = v.active > i;
        const dim = v.active >= 0 && !on;
        return (
          <div
            key={i}
            style={{
              ...card(on),
              width: 760,
              padding: big ? "26px 30px" : "16px 26px",
              display: "flex",
              alignItems: "center",
              gap: 24,
              opacity: p * (dim ? (past ? 0.6 : 0.4) : 1),
              transform: `translateX(${(1 - p) * -80}px) scale(${on ? 1.04 : 1})`,
            }}
          >
            <span style={{ ...display(big ? 50 : 40, 100), color: on ? C.accent : C.muted, width: 70 }}>{String(i + 1).padStart(2, "0")}</span>
            <span style={{ ...body(big ? 44 : 40, 700), color: on ? C.text : C.text, flex: 1 }}>{it}</span>
            {past ? <Tick size={34} color={C.accent} /> : null}
          </div>
        );
      })}
    </Center>
  );
};

const Metrics: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const items: [string, string][] = v.items;
  const flag: number[] = v.flag ?? [];
  const tone = (s: string) => (s === "✗" ? C.red : s === "!" || s === "?" ? C.amber : s === "—" ? C.muted : C.accent);
  return (
    <Center gap={12}>
      <div style={{ ...label(22), color: C.muted, width: 760, display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span>Scoreboard</span>
        <span>This week</span>
      </div>
      {items.map(([name, val], i) => {
        const p = enter(sp, cont, i * 3);
        const on = v.active === i;
        const fl = flag.includes(i);
        const vp = on ? sp(6) : 1;
        return (
          <div key={i} style={{ ...card(on || fl, fl ? "amber" : "accent"), width: 760, padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p }}>
            <span style={{ ...body(40, 650) }}>{name}</span>
            <span style={{ ...display(54, 100), color: tone(val), transform: `scale(${on ? 0.6 + 0.4 * vp : 1})`, display: "inline-block" }}>{val}</span>
          </div>
        );
      })}
    </Center>
  );
};

const Loops: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const labels: string[] = v.labels;
  const R = 190;
  const spin = (f * 1.2) % 360;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <svg width={840} height={500} viewBox="-420 -250 840 500" style={{ position: "absolute" }}>
        <circle r={R} fill="none" stroke={C.lineStrong} strokeWidth={6} />
        <circle r={R} fill="none" stroke={C.accent} strokeWidth={6} strokeDasharray={`${R * 0.6} ${R * 6.3}`} transform={`rotate(${spin - 90})`} strokeLinecap="round" />
      </svg>
      {labels.map((l, i) => {
        const a = (i / labels.length) * Math.PI * 2 - Math.PI / 2;
        const x = 420 + Math.cos(a) * R;
        const y = 250 + Math.sin(a) * R;
        const on = v.active === i;
        const leak = v.leak === i;
        const fixed = v.fixed === i;
        const ip = enter(sp, cont, 4 + i * 4);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `translate(-50%, -50%) scale(${(on ? 1.1 : 1) * ip})`,
              ...card(on || leak || fixed, leak ? "red" : "accent"),
              ...body(36, 800),
              padding: "16px 24px",
              color: leak ? C.red : on || fixed ? C.accent : C.text,
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {l}
            {fixed ? <Tick size={30} color={C.accent} /> : null}
            {leak ? (
              <div style={{ position: "absolute", left: "50%", top: "100%", width: 12, height: 12, borderRadius: "0 50% 50% 50%", background: C.red, transform: `translate(-50%, ${((f * 2) % 60) + 6}px) rotate(45deg)`, opacity: 1 - ((f * 2) % 60) / 60 }} />
            ) : null}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Timeline: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const steps: [string, string][] = v.steps;
  const n = steps.length;
  const fill = v.active < 0 ? 0 : v.active / Math.max(1, n - 1);
  const fp = cont ? sp(0) : sp(10);
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 92, top: 30, bottom: 30, width: 6, borderRadius: 3, background: C.lineStrong }} />
      <div style={{ position: "absolute", left: 92, top: 30, width: 6, borderRadius: 3, background: C.accent, height: `${(440 - 60) * fill * fp}px`, boxShadow: `0 0 20px ${C.accent}` }} />
      {steps.map(([when, what], i) => {
        const p = enter(sp, cont, i * 4);
        const on = v.active === i;
        const past = v.active > i;
        const y = 30 + (i / Math.max(1, n - 1)) * 380;
        return (
          <div key={i} style={{ position: "absolute", top: y, left: 70, transform: "translateY(-50%)", display: "flex", alignItems: "center", gap: 30, opacity: p * (v.active >= 0 && !on && !past ? 0.5 : 1) }}>
            <div style={{ width: 50, height: 50, borderRadius: 25, background: on || past ? C.accent : C.bg, border: `4px solid ${on || past ? C.accent : C.lineStrong}`, boxShadow: on ? `0 0 30px ${C.accent}` : "none" }} />
            <div style={{ ...card(on), padding: "14px 26px", display: "flex", alignItems: "baseline", gap: 22 }}>
              <span style={{ ...label(24), color: on ? C.accent : C.muted }}>{when}</span>
              <span style={{ ...body(38, 700) }}>{what}</span>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Strike: React.FC<P> = ({ v }) => {
  const { sp } = useT();
  const p = sp(0);
  const s = sp(12, 20);
  return (
    <Center>
      <div style={{ position: "relative", ...card(), padding: "40px 50px", opacity: p, transform: `rotate(-2deg) scale(${1 - 0.06 * s})` }}>
        <div style={{ ...display(text(v.text).length > 14 ? 70 : 88, 105), color: `${C.text}`, opacity: 1 - 0.5 * s, textTransform: "uppercase", textAlign: "center" }}>{v.text}</div>
        <div style={{ position: "absolute", left: 20, right: 20, top: "50%", height: 14, background: C.red, borderRadius: 7, transform: `scaleX(${s}) rotate(-3deg)`, transformOrigin: "left", boxShadow: `0 0 30px ${C.red}88` }} />
      </div>
    </Center>
  );
};
const text = (s: unknown) => String(s ?? "");

const Icon: React.FC<{ glyph: string; size: number; color: string }> = ({ glyph, size, color }) => {
  const s = { fill: "none", stroke: color, strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const g: Record<string, React.ReactNode> = {
    rocket: (
      <>
        <path {...s} d="M12 2c3 2 5 6 5 10l-2 4H9l-2-4c0-4 2-8 5-10z" />
        <circle {...s} cx={12} cy={9} r={1.8} />
        <path {...s} d="M9 16l-3 3 1-5M15 16l3 3-1-5M12 18v4" />
      </>
    ),
    brain: (
      <>
        <path {...s} d="M9 4a3 3 0 00-3 3 3 3 0 00-2 5 3 3 0 002 5 3 3 0 003 3h1V4H9zM15 4a3 3 0 013 3 3 3 0 012 5 3 3 0 01-2 5 3 3 0 01-3 3h-1V4h1z" />
        <path {...s} d="M7 10h3M14 14h3M7 14h2M15 10h2" />
      </>
    ),
    eyeoff: (
      <>
        <path {...s} d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
        <circle {...s} cx={12} cy={12} r={3} />
        <path {...s} d="M3 21L21 3" />
      </>
    ),
    search: (
      <>
        <circle {...s} cx={10.5} cy={10.5} r={6.5} />
        <path {...s} d="M15.5 15.5L21 21" />
      </>
    ),
    skull: (
      <>
        <path {...s} d="M12 3a8 8 0 00-8 8c0 3 1.5 5 3 6v3h10v-3c1.5-1 3-3 3-6a8 8 0 00-8-8z" />
        <circle {...s} cx={9} cy={11} r={1.6} />
        <circle {...s} cx={15} cy={11} r={1.6} />
        <path {...s} d="M10 20v-2M14 20v-2" />
      </>
    ),
    tangle: <path {...s} d="M3 12c3-6 6 6 9 0s6 6 9 0M4 7c4 8 8-6 12 4s4-2 5-3M4 17c3-5 7 3 10-3s5 1 7 2" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {g[glyph] ?? g.search}
    </svg>
  );
};

const IconM: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const bob = Math.sin(f / 12) * 8;
  return (
    <Center gap={34}>
      <div style={{ width: 280, height: 280, borderRadius: 140, ...card(true), display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p}) translateY(${bob}px)` }}>
        <Icon glyph={v.glyph} size={170} color={C.accent} />
      </div>
      <div style={{ ...display(54, 108), color: C.text, opacity: p, textAlign: "center", maxWidth: 820 }}>{v.label}</div>
    </Center>
  );
};

const Curve: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const draw = interpolate(f, [4, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pts: [number, number][] = [];
  for (let i = 0; i <= 40; i++) {
    const x = i / 40;
    const y = v.down ? 0.85 * Math.exp(-3 * x) + 0.08 + 0.03 * Math.sin(x * 20) : 0.06 + 0.86 * Math.pow(x, 2.4) + 0.02 * Math.sin(x * 18);
    pts.push([60 + x * 700, 420 - y * 360]);
  }
  const d = pts.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(" ");
  const last = pts[Math.min(pts.length - 1, Math.floor(draw * (pts.length - 1)))];
  const col = v.down ? C.red : C.accent;
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <svg width={840} height={500} style={{ position: "absolute" }}>
        <line x1={60} y1={430} x2={780} y2={430} stroke={C.lineStrong} strokeWidth={3} />
        <line x1={60} y1={40} x2={60} y2={430} stroke={C.lineStrong} strokeWidth={3} />
        <path d={d} fill="none" stroke={col} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 14px ${col})` }} />
        <circle cx={last[0]} cy={last[1]} r={14} fill={col} />
      </svg>
      <div style={{ position: "absolute", left: 90, top: v.down ? 300 : 40, ...label(28), color: col }}>{v.label}</div>
    </AbsoluteFill>
  );
};

const Branch: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const pick = Math.floor(f / 24) % 3;
  const ends = [
    [140, 380],
    [420, 400],
    [700, 380],
  ];
  return (
    <AbsoluteFill style={{ opacity: p }}>
      <svg width={840} height={500} style={{ position: "absolute" }}>
        {ends.map(([x, y], i) => (
          <path key={i} d={`M420 120 C420 240 ${x} 220 ${x} ${y}`} fill="none" stroke={i === pick ? C.accent : C.lineStrong} strokeWidth={i === pick ? 7 : 4} strokeDasharray={i === pick ? "none" : "10 10"} />
        ))}
        {ends.map(([x, y], i) => (
          <circle key={`c${i}`} cx={x} cy={y} r={22} fill={i === pick ? C.accent : C.panel} stroke={i === pick ? C.accent : C.lineStrong} strokeWidth={4} />
        ))}
      </svg>
      <div style={{ position: "absolute", left: 420, top: 70, transform: "translateX(-50%)", ...card(true), padding: "16px 30px", display: "flex", gap: 14, alignItems: "center" }}>
        <Mark size={40} />
        <span style={{ ...body(36, 800), color: C.accent }}>Agent</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 450, textAlign: "center", ...label(26), color: C.muted }}>{v.label}</div>
    </AbsoluteFill>
  );
};

const Brand: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  return (
    <Center gap={40}>
      <div style={{ transform: `scale(${0.7 + 0.3 * p}) rotate(${Math.sin(f / 30) * 2}deg)`, opacity: p, filter: `drop-shadow(0 0 40px ${C.accent}55)` }}>
        <Mark size={300} />
      </div>
      <div style={{ ...label(30), color: C.accentInk, background: C.accent, borderRadius: 999, padding: "16px 34px", opacity: sp(10) }}>{v.label}</div>
    </Center>
  );
};

const Calendar: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  const weeks = v.weeks ?? 4;
  const jump = v.mark === "jump";
  const cell = 92;
  return (
    <Center gap={26}>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(7, ${cell}px)`, gap: 12, opacity: p, transform: `scale(${jump ? 1 - 0.25 * sp(20) : 1})` }}>
        {Array.from({ length: weeks * 7 }).map((_, i) => {
          const wk = Math.floor(i / 7);
          const lit = v.mark === "fill" ? f > 4 + i * 2 : !jump && i % 7 === 0 && f > 8 + wk * 10;
          return (
            <div key={i} style={{ width: cell, height: cell * 0.8, borderRadius: 12, background: lit ? C.accent : C.panel, border: `2px solid ${lit ? C.accent : C.lineStrong}`, boxShadow: lit ? `0 0 26px ${C.accent}66` : "none", display: "flex", alignItems: "center", justifyContent: "center", ...label(18), color: lit ? C.accentInk : C.muted, opacity: jump ? 1 - 0.6 * sp(20) : 1 }}>
              {lit ? "✓" : i + 1}
            </div>
          );
        })}
      </div>
      {v.label ? <div style={{ ...display(60, 110), color: C.accent, opacity: jump ? sp(24) : 1, transform: `translateY(${jump ? (1 - sp(24)) * 40 : 0}px)` }}>{v.label} →</div> : null}
    </Center>
  );
};

const Gauge: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const p = enter(sp, cont, 0);
  const val = v.value * sp(8, 10);
  const a = -180 + 180 * val;
  return (
    <Center gap={10}>
      <svg width={600} height={330} viewBox="-150 -140 300 165" style={{ opacity: p }}>
        <path d="M-120 0 A120 120 0 0 1 120 0" fill="none" stroke={C.lineStrong} strokeWidth={22} strokeLinecap="round" />
        <path d="M-120 0 A120 120 0 0 1 120 0" fill="none" stroke={C.accent} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - val} />
        <line x1={0} y1={0} x2={95} y2={0} stroke={C.text} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
        <circle r={10} fill={C.text} />
      </svg>
      <div style={{ ...display(64, 110), color: C.text }}>{v.label}</div>
      <div style={{ ...label(26), color: C.muted }}>{v.text}</div>
    </Center>
  );
};

const Loop: React.FC<P> = ({ v, cont }) => {
  const { f, sp } = useT();
  const p = enter(sp, cont, 0);
  return (
    <Center gap={30}>
      <svg width={320} height={320} viewBox="-60 -60 120 120" style={{ opacity: p, transform: `rotate(${f * 4}deg)` }}>
        <circle r={44} fill="none" stroke={C.lineStrong} strokeWidth={7} />
        <path d="M0 -44 A44 44 0 1 1 -44 0" fill="none" stroke={C.accent} strokeWidth={7} strokeLinecap="round" />
        <path d="M-56 -6 L-44 8 L-32 -6" fill="none" stroke={C.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{ ...display(58, 110), color: C.text, opacity: p, textAlign: "center" }}>{v.label}</div>
    </Center>
  );
};

const Memo: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const p = enter(sp, cont, 0);
  const parts: string[] = v.parts;
  return (
    <Center>
      <div style={{ width: 720, background: "#F3F1EA", borderRadius: 18, padding: "30px 40px", boxShadow: "0 40px 90px rgba(0,0,0,.6)", opacity: p, transform: `translateY(${(1 - p) * 100}px) rotate(1deg)` }}>
        <div style={{ ...label(22), color: "#6B6A63", marginBottom: 18 }}>Memo · 1 page</div>
        {parts.map((t, i) => {
          const on = v.active === i;
          const ip = cont ? 1 : sp(6 + i * 5);
          return (
            <div key={i} style={{ marginBottom: 18, opacity: ip * (v.active >= 0 && !on ? 0.45 : 1), padding: on ? "8px 14px" : "0 14px", borderRadius: 10, background: on ? C.accent : "transparent" }}>
              <div style={{ ...body(36, 800), color: "#14151A" }}>
                {i + 1}. {t}
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <div style={{ height: 10, width: 300 - i * 30, background: on ? "#0A0D0233" : "#D9D6CB", borderRadius: 5 }} />
                <div style={{ height: 10, width: 160, background: on ? "#0A0D0233" : "#D9D6CB", borderRadius: 5 }} />
              </div>
            </div>
          );
        })}
      </div>
    </Center>
  );
};

const Nest: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const p = enter(sp, cont, 0);
  const ip = cont ? 1 : sp(12);
  return (
    <Center>
      <div style={{ width: 700, height: 440, border: `4px dashed ${C.text}`, borderRadius: 30, position: "relative", opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>
        <div style={{ position: "absolute", top: -26, left: 40, background: C.bg, padding: "0 16px", ...label(32), color: C.text }}>{v.outer}</div>
        <div style={{ position: "absolute", inset: 90, ...card(true), display: "flex", alignItems: "center", justifyContent: "center", gap: 18, transform: `scale(${ip})` }}>
          <Mark size={60} />
          <span style={{ ...display(64, 110), color: C.accent }}>{v.inner}</span>
        </div>
      </div>
    </Center>
  );
};

const Notes: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const items: string[] = v.items;
  const pick: number[] = v.pick ?? [];
  const pos = [
    [30, 20, -4],
    [440, 0, 3],
    [120, 170, 2],
    [470, 190, -3],
    [250, 330, 4],
  ];
  return (
    <AbsoluteFill>
      {items.map((it, i) => {
        const p = enter(sp, cont, i * 4);
        const [x, y, r] = pos[i % pos.length];
        const picked = pick.includes(i);
        const dim = pick.length > 0 && !picked;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 340,
              padding: "26px 24px",
              background: picked ? C.accent : "#FFE27A",
              color: C.accentInk,
              ...body(36, 750),
              fontFamily: F.body,
              borderRadius: 6,
              boxShadow: "0 24px 50px rgba(0,0,0,.5)",
              transform: `rotate(${r}deg) scale(${p * (picked ? 1.06 : 1)})`,
              opacity: dim ? 0.35 : 1,
            }}
          >
            <div style={{ ...label(16), color: "#0A0D0299", marginBottom: 8 }}>Why it failed · {i + 1}</div>
            {it}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const Rhythm: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const rows: [string, string][] = v.rows;
  return (
    <Center gap={18}>
      {rows.map(([k, d], i) => {
        const p = enter(sp, cont, i * 4);
        const on = v.active === i;
        return (
          <div key={i} style={{ ...card(on), width: 780, padding: "24px 30px", display: "flex", alignItems: "center", gap: 28, opacity: p * (on ? 1 : 0.5), transform: `scale(${on ? 1.03 : 1})` }}>
            <span style={{ ...display(46, 100), color: on ? C.accent : C.text, width: 290, textTransform: "uppercase" }}>{k}</span>
            <span style={{ ...body(32, 600), color: C.text }}>{d}</span>
          </div>
        );
      })}
    </Center>
  );
};

const Rules: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const items: string[] = v.items;
  return (
    <Center gap={16}>
      {items.map((it, i) => {
        const p = enter(sp, cont, i * 4);
        const on = v.active === i;
        const past = v.active > i;
        return (
          <div key={i} style={{ ...card(on), width: 780, padding: "22px 28px", display: "flex", alignItems: "center", gap: 24, opacity: p * (on || past ? 1 : 0.45) }}>
            <svg width={48} height={48} viewBox="0 0 24 24">
              <path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5l8-3z" fill={on || past ? C.accent : "none"} stroke={on || past ? C.accent : C.muted} strokeWidth={1.8} />
              {on || past ? <path d="M8 12l3 3 5-6" fill="none" stroke={C.accentInk} strokeWidth={2.4} strokeLinecap="round" /> : null}
            </svg>
            <span style={{ ...body(38, 700) }}>{it}</span>
          </div>
        );
      })}
    </Center>
  );
};

const Tiers: React.FC<P> = ({ v, cont }) => {
  const { sp } = useT();
  const names: string[] = v.names;
  return (
    <Center col={false} gap={22}>
      {names.map((n, i) => {
        const p = enter(sp, cont, i * 5);
        const on = v.active === i;
        const h = 280 + i * 60;
        return (
          <div key={i} style={{ ...card(on), width: 250, height: h, alignSelf: "flex-end", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "30px 10px", opacity: p * (v.active >= 0 && !on ? 0.5 : 1), transform: `translateY(${(1 - p) * 80}px) scale(${on ? 1.05 : 1})`, position: "relative" }}>
            {v.anchor && i === names.length - 1 ? <div style={{ position: "absolute", top: -22, ...label(18), background: C.amber, color: C.accentInk, borderRadius: 999, padding: "6px 14px" }}>Anchor</div> : null}
            <span style={{ ...label(24), color: on ? C.accent : C.muted }}>{n}</span>
            <span style={{ ...display(64, 100), color: on ? C.accent : C.text }}>{"₹".repeat(i + 1)}</span>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "70%" }}>
              {Array.from({ length: i + 2 }).map((_, j) => (
                <div key={j} style={{ height: 8, borderRadius: 4, background: on ? `${C.accent}88` : C.lineStrong }} />
              ))}
            </div>
          </div>
        );
      })}
    </Center>
  );
};

const End: React.FC<P> = ({ v }) => {
  const { sp } = useT();
  return (
    <Center gap={30}>
      <div style={{ transform: `scale(${sp(0)})`, filter: `drop-shadow(0 0 50px ${C.accent}66)` }}>
        <Mark size={200} />
      </div>
      <div style={{ ...display(70, 112), color: C.accentInk, background: C.accent, borderRadius: 20, padding: "22px 38px", textTransform: "uppercase", opacity: sp(6), transform: `translateY(${(1 - sp(6)) * 40}px)`, textAlign: "center" }}>
        {v.cta}
      </div>
      <div style={{ ...label(34), color: C.brass, opacity: sp(12) }}>
        {HANDLE} · {SITE}
      </div>
    </Center>
  );
};

export const REG: Record<string, React.FC<P>> = {
  stack: Stack,
  funnel: Funnel,
  count: Count,
  scale: Scale,
  flow: Flow,
  check: Check,
  vs: Vs,
  doc: Doc,
  bars: Bars,
  clock: Clock,
  chat: Chat,
  list: List,
  metrics: Metrics,
  loops: Loops,
  timeline: Timeline,
  strike: Strike,
  icon: IconM,
  curve: Curve,
  branch: Branch,
  brand: Brand,
  calendar: Calendar,
  gauge: Gauge,
  loop: Loop,
  memo: Memo,
  nest: Nest,
  notes: Notes,
  rhythm: Rhythm,
  rules: Rules,
  tiers: Tiers,
  end: End,
};

/** Renders one beat's motif inside the stage, with an EXAMPLE chip when the numbers are illustrative. */
export const Motif: React.FC<P> = (props) => {
  const M = REG[props.v.m];
  const { sp } = useT();
  if (!M) throw new Error(`Unknown motif ${props.v.m}`);
  return (
    <div style={{ position: "absolute", ...STAGE }}>
      <M {...props} />
      {props.v.eg ? (
        <div style={{ position: "absolute", right: 0, top: -10, ...label(20), color: C.amber, border: `1.5px solid ${C.amber}`, borderRadius: 999, padding: "8px 16px", opacity: sp(4) }}>Example numbers</div>
      ) : null}
    </div>
  );
};
