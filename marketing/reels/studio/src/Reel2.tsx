/* Season 2 reel: 50-60 s, chapter rail, transitions, camera, particles. */
import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, F, display, label } from "./theme";
import { Background, Header, Headline, Progress, SceneOut, Word } from "./ui";
import { Viz } from "./motifs";
import { REG2, glass } from "./motifs2";

export type Scene2 = { kind: "hook" | "beat"; start: number; end: number; text: string; viz?: Viz; ch?: number | null; words: Word[] };
export type Reel2Props = {
  season: number;
  day: number;
  date: string;
  title: string;
  pillar: string;
  hook: string;
  promise: string;
  chapters: number;
  duration: number;
  audio: string;
  scenes: Scene2[];
  sources: string[];
};

const STAGE2 = { top: 690, left: 80, width: 840, height: 500 };
const fit = (text: string, base: number) => {
  const w = text.split(/\s+/);
  const longest = Math.max(...w.map((x) => x.length));
  let size = Math.min(base, Math.floor(900 / (longest * 0.88)));
  // Greedy wrap estimate (uppercase display face): keep headlines to two lines so they never meet the stage.
  const cw = (ch: string) => (/[MW]/i.test(ch) ? 0.92 : /[I:.,' ]/.test(ch) ? 0.3 : 0.72);
  const ww = (x: string) => [...x].reduce((t, ch) => t + cw(ch), 0);
  const lines = (sz: number) => {
    let n = 1;
    let len = 0;
    for (const x of w) {
      const add = len ? len + 0.3 + ww(x) : ww(x);
      if (add * sz > 800 && len) {
        n += 1;
        len = ww(x);
      } else len = add;
    }
    return n;
  };
  while (size > 60 && lines(size) > 2) size -= 4;
  return size;
};

/** Floating light particles: slow drift up, twinkle. */
const Particles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 34 }).map((_, i) => {
        const x = random(`x${i}`) * 1080;
        const speed = 0.4 + random(`v${i}`) * 1.1;
        const y = 1920 - ((random(`y${i}`) * 1920 + f * speed) % 2000);
        const s = 2 + random(`s${i}`) * 5;
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(f / (14 + i) + i));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: C.accent, opacity: 0.35 * tw, boxShadow: `0 0 ${s * 3}px ${C.accent}` }} />;
      })}
    </AbsoluteFill>
  );
};

/** Chapter progress rail under the header: segments + "03 / 07". */
const Rail: React.FC<{ total: number; scenes: Scene2[] }> = ({ total, scenes }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  let cur = 0;
  let since = 0;
  scenes.forEach((s) => {
    if (s.ch && s.start <= t) {
      cur = s.ch;
      since = t - s.start;
    }
  });
  if (!total || total < 2) return null;
  const pop = spring({ frame: since * fps, fps, config: { damping: 12, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", top: 298, left: 80, right: 80, display: "flex", alignItems: "center", gap: 18 }}>
      <div style={{ flex: 1, display: "flex", gap: 8 }}>
        {Array.from({ length: total }).map((_, i) => {
          const on = i < cur;
          const now = i === cur - 1;
          return <div key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: on ? C.accent : C.lineStrong, boxShadow: now ? `0 0 ${16 * pop}px ${C.accent}` : "none", transform: `scaleY(${now ? 1 + 0.6 * (1 - pop) : 1})` }} />;
        })}
      </div>
      <div style={{ ...label(24), color: cur ? C.accent : C.muted, fontVariantNumeric: "tabular-nums", minWidth: 110, textAlign: "right" }}>
        {cur ? `${String(cur).padStart(2, "0")} / ${String(total).padStart(2, "0")}` : `${total} steps`}
      </div>
    </div>
  );
};

/** Entrance for each beat: chapter scenes get a sea-glass wipe + numeral flash, others a zoom-blur. */
const Enter: React.FC<{ ch?: number | null; children: React.ReactNode }> = ({ ch, children }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, 9], [1.08, 1], { extrapolateRight: "clamp" });
  const blur = interpolate(f, [0, 8], [10, 0], { extrapolateRight: "clamp" });
  const o = interpolate(f, [0, 5], [0, 1], { extrapolateRight: "clamp" });
  const wipe = interpolate(f, [0, 12], [-1, 1.2], { extrapolateRight: "clamp" });
  const num = interpolate(f, [0, 4, 16, 24], [0, 1, 1, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${z})`, filter: `blur(${blur}px)`, opacity: o }}>{children}</AbsoluteFill>
      {ch ? (
        <>
          <div style={{ position: "absolute", top: 640, height: 600, left: 0, width: 1080, background: `linear-gradient(100deg, transparent 0%, ${C.accent}00 35%, ${C.accent}55 48%, ${C.accent} 50%, ${C.accent}55 52%, transparent 65%)`, transform: `translateX(${wipe * 1080}px)`, mixBlendMode: "screen", pointerEvents: "none" }} />
          <div style={{ position: "absolute", right: 60, top: 560, ...display(260, 100), color: `${C.accent}`, opacity: num * 0.18, transform: `scale(${0.8 + 0.2 * num})` }}>{String(ch).padStart(2, "0")}</div>
        </>
      ) : null}
    </AbsoluteFill>
  );
};

/** Gentle 3D camera on the stage: slow push and drift. */
const Camera: React.FC<{ dur: number; base?: number; children: React.ReactNode }> = ({ dur, base = 1.1, children }) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [base, base + 0.04]);
  const rx = Math.sin(f / 50) * 2.2;
  const ry = Math.cos(f / 60) * 3;
  return (
    <div style={{ position: "absolute", ...STAGE2, perspective: 1600 }}>
      <div style={{ position: "absolute", inset: 0, transform: `scale(${push}) rotateX(${rx}deg) rotateY(${ry}deg)`, transformStyle: "preserve-3d" }}>{children}</div>
    </div>
  );
};

/** Burned-in captions, clear of the right-hand buttons, on a soft glass pill. */
const Captions2: React.FC<{ words: Word[]; offset: number }> = ({ words, offset }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = offset + f / fps;
  if (!words.length) return null;
  const chunks: Word[][] = [];
  for (let i = 0; i < words.length; i += 6) chunks.push(words.slice(i, i + 6));
  const current = chunks.find((c) => t < c[c.length - 1].e + 0.05) ?? chunks[chunks.length - 1];
  return (
    <div style={{ position: "absolute", top: 1262, left: 70, right: 190, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 12px", padding: "14px 20px", borderRadius: 22, background: "rgba(7,26,29,.62)", backdropFilter: "blur(10px)" }}>
        {current.map((w, i) => {
          const active = t >= w.s && t < w.e;
          const said = t >= w.e;
          return (
            <span key={i} style={{ fontFamily: F.body, fontWeight: 800, fontSize: 48, lineHeight: 1.22, color: active ? C.accentInk : said ? C.text : `${C.text}70`, background: active ? C.accent : "transparent", borderRadius: 10, padding: "0 8px", transform: `scale(${active ? 1.08 : 1})` }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Motif2: React.FC<{ v: Viz; cont: boolean; dur: number }> = (props) => {
  const M = REG2[props.v.m];
  if (!M) throw new Error(`Unknown motif ${props.v.m}`);
  const f = useCurrentFrame();
  const chip = spring({ frame: f - 6, fps: 30, config: { damping: 14 } });
  return (
    <>
      <M {...props} />
      {props.v.eg ? <div style={{ position: "absolute", right: 0, top: -30, ...label(20), color: C.amber, border: `1.5px solid ${C.amber}`, borderRadius: 999, padding: "8px 16px", opacity: chip, background: "rgba(7,26,29,.7)" }}>Example numbers</div> : null}
    </>
  );
};

const Hook2: React.FC<{ text: string; promise: string; dur: number; title: string; chapters: number }> = ({ text, promise, dur, chapters }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = interpolate(f, [0, dur], [1, 1.05]);
  const pp = spring({ frame: f - 8, fps, config: { damping: 12, stiffness: 170 } });
  const words = text.split(/\s+/).length;
  const size = fit(text, words <= 3 ? 160 : words <= 5 ? 132 : 112);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      {chapters > 1 ? (
        <div style={{ position: "absolute", right: 40, top: 640, ...display(560, 100), color: C.accent, opacity: 0.1 + 0.04 * Math.sin(f / 6), lineHeight: 1 }}>{chapters}</div>
      ) : null}
      <div style={{ position: "absolute", top: 430, left: 80, display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ ...label(24), color: C.accentInk, background: C.accent, borderRadius: 999, padding: "10px 18px" }}>Save for later</div>
        <div style={{ ...label(24), color: C.muted }}>60-second explainer</div>
      </div>
      <Headline text={text} size={size} top={520} visibleAtStart />
      <div style={{ position: "absolute", top: 1080, left: 80, ...glass(true), borderRadius: 999, padding: "18px 30px", ...label(30), color: C.accent, opacity: pp, transform: `translateY(${(1 - pp) * 40}px) scale(${0.9 + 0.1 * pp})` }}>
        → {promise}
      </div>
    </AbsoluteFill>
  );
};

export const Reel2: React.FC<Reel2Props> = (p) => {
  const { fps, durationInFrames } = useVideoConfig();
  let lastText = p.hook;
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Background />
      <Particles />
      <Audio src={staticFile(p.audio)} />
      {p.scenes.map((sc, i) => {
        const from = Math.round(sc.start * fps);
        const to = i === p.scenes.length - 1 ? durationInFrames : Math.round(p.scenes[i + 1].start * fps);
        const dur = Math.max(1, to - from);
        const prev = p.scenes[i - 1];
        const next = p.scenes[i + 1];
        const text = sc.text || lastText;
        const sameText = i > 0 && text === lastText;
        lastText = text;
        const cont = !!(prev?.viz && sc.viz && prev.viz.m === sc.viz.m && !["end", "slam", "prompt"].includes(sc.viz.m));
        const keep = !!(next?.viz && sc.viz && next.viz.m === sc.viz.m && !["slam", "prompt"].includes(sc.viz.m));
        const isEnd = sc.viz?.m === "end";
        const isSlam = sc.viz?.m === "slam";
        const stage = sc.viz ? (
          <Camera dur={dur} base={(() => {
            const n = Math.max(sc.viz.items?.length ?? 0, sc.viz.steps?.length ?? 0, sc.viz.rows?.length ?? 0);
            if (sc.viz.m === "bars" || sc.viz.m === "vs") return 0.94;
            return n > 5 ? 0.84 : n > 4 ? 0.98 : 1.1;
          })()}>
            <Motif2 v={sc.viz} cont={cont} dur={dur} />
          </Camera>
        ) : null;
        return (
          <Sequence key={i} from={from} durationInFrames={dur} name={`${sc.kind} ${i}${sc.ch ? ` ch${sc.ch}` : ""}`}>
            {sc.kind === "hook" ? (
              <SceneOut dur={dur}>
                <Hook2 text={sc.text} promise={p.promise} dur={dur} title={p.title} chapters={p.chapters} />
              </SceneOut>
            ) : (
              <>
                {!isEnd && !isSlam ? <Headline text={text} visibleAtStart={sameText} size={fit(text, text.split(/\s+/).length > 4 ? 80 : 92)} top={370} /> : null}
                {cont ? stage : <Enter ch={sc.ch}>{keep ? stage : <SceneOut dur={dur}>{stage}</SceneOut>}</Enter>}
              </>
            )}
            <Captions2 words={sc.words} offset={sc.start} />
          </Sequence>
        );
      })}
      <Header pillar={p.pillar} />
      <Rail total={p.chapters} scenes={p.scenes} />
      <Progress total={durationInFrames} />
    </AbsoluteFill>
  );
};
