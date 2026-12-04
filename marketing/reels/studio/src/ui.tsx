import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, display, label } from "./theme";
import { MARK_BAR, MARK_PATHS, MARK_VIEWBOX } from "./brand";

export type Word = { w: string; s: number; e: number };

/** Spring 0→1 starting `delay` frames into the current sequence. */
export const useIn = (delay = 0, damping = 16) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping, stiffness: 140, mass: 0.8 } });
};

export const lerp = (p: number, a: number, b: number) => a + (b - a) * p;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Brand mark: the Xplaind X with its sea-glass bar (mono: one colour). */
export const Mark: React.FC<{ size: number; mono?: boolean; color?: string }> = ({ size, mono, color = C.text }) => (
  <svg width={size} height={size} viewBox={MARK_VIEWBOX}>
    {MARK_PATHS.map((d, i) => (
      <path key={i} d={d} fill={color} />
    ))}
    <rect {...MARK_BAR} fill={mono ? color : C.accent} />
  </svg>
);

/** Wordmark for dark grounds: public/brand/xplaind-wordmark-dark.png (1008x159), "AI" in sea glass. */
export const Wordmark: React.FC<{ height: number }> = ({ height }) => (
  <Img src={staticFile("brand/xplaind-wordmark-dark.png")} style={{ height, width: height * (1008 / 159) }} />
);

/** Ambient background: deep teal-black, slow-drifting grid, a sea-glass glow and fine grain. */
export const Background: React.FC<{ glowX?: number; glowY?: number }> = ({ glowX = 0.75, glowY = 0.3 }) => {
  const f = useCurrentFrame();
  const drift = (f * 0.35) % 90;
  const gx = glowX + Math.sin(f / 90) * 0.06;
  const gy = glowY + Math.cos(f / 110) * 0.05;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${C.line}55 1px, transparent 1px), linear-gradient(90deg, ${C.line}55 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0 ${drift}px`,
          maskImage: "radial-gradient(ellipse 80% 65% at 50% 45%, black 30%, transparent 80%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 65% at 50% 45%, black 30%, transparent 80%)",
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(900px 700px at ${gx * 100}% ${gy * 100}%, ${C.accent}26, transparent 70%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(1200px 900px at 10% 105%, #0E4A5066, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          opacity: 0.07,
          mixBlendMode: "overlay",
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
          backgroundPosition: `${(f * 37) % 240}px ${(f * 53) % 240}px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Top brand row, kept below Instagram's top UI. */
export const Header: React.FC<{ pillar: string }> = ({ pillar }) => (
  <div style={{ position: "absolute", top: 210, left: 80, right: 80, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      <Mark size={58} />
      <Wordmark height={34} />
    </div>
    <div style={{ ...label(20), color: C.accent, border: `1.5px solid ${C.accent}66`, borderRadius: 999, padding: "10px 18px" }}>{pillar}</div>
  </div>
);

/** Thin progress line at the very top: a quiet retention cue. */
export const Progress: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: 0, left: 0, height: 6, width: `${(f / total) * 100}%`, background: C.accent, boxShadow: `0 0 20px ${C.accent}` }} />
  );
};

const emphasise = (tokens: string[]) => {
  const out: boolean[] = [];
  let next = false;
  tokens.forEach((t) => {
    const hit = next || /\d/.test(t) || /^[₹$]/.test(t);
    out.push(hit);
    next = /^(=|→|>|≠|vs)$/.test(t);
  });
  return out;
};

/** On-screen headline: words rise in on a stagger; numbers and the word after =/→ go sea glass. */
export const Headline: React.FC<{ text: string; size?: number; top?: number; center?: boolean; visibleAtStart?: boolean }> = ({
  text,
  size = 92,
  top = 330,
  center = false,
  visibleAtStart = false,
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokens = text.split(/\s+/).filter(Boolean);
  const em = emphasise(tokens);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 80,
        right: 80,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: center ? "center" : "flex-start",
        columnGap: size * 0.26,
        rowGap: size * 0.1,
        ...display(size),
        textTransform: "uppercase",
      }}
    >
      {tokens.map((t, i) => {
        const p = visibleAtStart ? 1 : spring({ frame: f - i * 2.5, fps, config: { damping: 15, stiffness: 160 } });
        return (
          <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: size * 0.06 }}>
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${(1 - p) * 110}%)`,
                color: em[i] ? C.accent : C.text,
                textShadow: em[i] ? `0 0 40px ${C.accent}55` : "none",
              }}
            >
              {t}
            </span>
          </span>
        );
      })}
    </div>
  );
};

/** Burned-in captions for the voiceover: the line on screen, the spoken word lit. */
export const Captions: React.FC<{ words: Word[]; offset: number }> = ({ words, offset }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = offset + f / fps;
  if (!words.length) return null;
  // Split long lines into chunks of ~7 words so captions stay two lines max.
  const chunks: Word[][] = [];
  for (let i = 0; i < words.length; i += 7) chunks.push(words.slice(i, i + 7));
  const current = chunks.find((c) => t < c[c.length - 1].e + 0.05) ?? chunks[chunks.length - 1];
  return (
    <div style={{ position: "absolute", top: 1250, left: 90, right: 90, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px" }}>
      {current.map((w, i) => {
        const active = t >= w.s && t < w.e;
        const said = t >= w.e;
        return (
          <span
            key={i}
            style={{
              fontFamily: F.body,
              fontWeight: 700,
              fontSize: 50,
              lineHeight: 1.25,
              color: active ? C.accentInk : said ? C.text : `${C.text}66`,
              background: active ? C.accent : "transparent",
              borderRadius: 10,
              padding: "0 8px",
              transform: `scale(${active ? 1.06 : 1})`,
              textShadow: active ? "none" : "0 2px 12px rgba(0,0,0,.8)",
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/** Fade/slide a scene out over its last few frames. */
export const SceneOut: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(f, [dur - 5, dur], [0, -24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o, transform: `translateY(${y}px)` }}>{children}</AbsoluteFill>;
};
