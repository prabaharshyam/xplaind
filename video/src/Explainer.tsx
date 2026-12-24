// VID-1: the explainer video. One continuous stage instead of slides: things appear as the narrator names them, stay,
// move and connect; the camera glides to a fresh screen for each idea, and the last part is a summary page whose
// points tick in as they are said. Captions light up word by word; music and sound effects sit under the voice.
// Two cuts from the same timeline: "platform" (inside a lesson) and "youtube" (adds the spoken CTA end card).
import { useMemo } from "react";
import { AbsoluteFill, Easing, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { type Cam, type ExplainerData, FPS, INTRO, U, buildTimeline, partFrames, partStarts } from "./data";
import { PLATFORM_END, PlatformEnd, type Variant, Wordmark, YoutubeEnd, youtubeEnd } from "./endings";
import { Effects, Music } from "./sound";
import { Flight, LottieData, Ripple, ThingView } from "./stage";
import { C, FONT, FONT_WEIGHT, MONO, SANS } from "./theme";

const fontFaces = `
@font-face { font-family: "Cabinet Grotesk"; src: url("${staticFile("fonts/cabinet-grotesk-800.woff2")}") format("woff2"); font-weight: 800; }
@font-face { font-family: "Onest"; src: url("${staticFile("fonts/onest.woff2")}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Geist Mono"; src: url("${staticFile("fonts/geist-mono.woff2")}") format("woff2"); }
`;
/** The level in words, as the site says it: "beginner 1" for B1 (VC-2). */
const LEVEL_WORD: Record<string, string> = { B: "beginner", I: "intermediate", P: "advanced" };
/** " · beginner 1", or " · expert" for a lesson on an expert track (EX-1), which the site calls Expert, not advanced 3. */
const levelWords = (level: string) => (level === "expert" ? " · expert" : level ? ` · ${LEVEL_WORD[level[0]] ?? "level"} ${level.slice(1)}` : "");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Where the camera is: each move eases from wherever the last one had got to. */
function cameraAt(cams: Cam[], frame: number) {
  let cur = cams[0];
  for (let i = 1; i < cams.length && cams[i].f <= frame; i++) {
    const to = cams[i];
    const p = interpolate(frame - to.f, [0, 42], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
    // Zoom blends in log space so a pull-back feels even.
    cur = { f: to.f, x: cur.x + (to.x - cur.x) * p, y: cur.y + (to.y - cur.y) * p, zoom: Math.exp(Math.log(cur.zoom) + (Math.log(to.zoom) - Math.log(cur.zoom)) * p) };
  }
  return cur;
}

type Line = { words: { w: string; f: number }[]; end: number };

/** The narration in short lines, each word with the frame it is spoken. */
function captionLines(data: ExplainerData): Line[] {
  const starts = partStarts(data);
  const out: Line[] = [];
  data.scenes.forEach((s, i) => {
    let line: Line["words"] = [];
    const end = starts[i] + Math.ceil(s.seconds * FPS) + 6;
    for (const { w, t } of s.words) {
      line.push({ w, f: starts[i] + Math.round(t * FPS) });
      const chars = line.reduce((n, x) => n + x.w.length + 1, 0);
      if (/[.?!:]$/.test(w) || chars > 46 || (/,$/.test(w) && chars > 28)) {
        out.push({ words: line, end });
        line = [];
      }
    }
    if (line.length) out.push({ words: line, end });
  });
  return out;
}

/** The current line, each word lighting up as it is spoken. */
function Captions({ lines, frame }: { lines: Line[]; frame: number }) {
  const line = lines.findLast((l) => l.words[0].f <= frame);
  if (!line || frame > line.end) return null;
  const spoken = line.words.filter((x) => x.f <= frame).length;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 44, lineHeight: 1.25, padding: "0 380px" }}>
      {line.words.map((x, i) => (
        <span key={i} style={{ color: i === spoken - 1 ? C.teal : C.ink, opacity: i < spoken ? 1 : 0.3 }}>
          {x.w}{" "}
        </span>
      ))}
    </div>
  );
}


/** Kept minimal: the wordmark, the address, and what you are watching. */
function Chrome({ title, progress }: { title: string; progress: number }) {
  return (
    <>
      <div style={{ position: "absolute", top: 44, left: 64, opacity: 0.9 }}>
        <Wordmark height={26} />
      </div>
      <div style={{ position: "absolute", top: 44, right: 64, fontFamily: MONO, fontSize: 24, color: C.soft, letterSpacing: "0.04em" }}>xplaind.app</div>
      <div style={{ position: "absolute", bottom: 26, right: 64, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.soft }}>
        <div style={{ width: 10, height: 10, borderRadius: 5, background: C.teal }} />
        {title}
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${progress * 100}%`, background: C.teal }} />
    </>
  );
}

/** The opening sting: the wordmark is wiped on by a teal bar, which then settles under it as the logo's bar. */
function Intro({ data, frame }: { data: ExplainerData; frame: number }) {
  const wipe = interpolate(frame, [4, 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const settle = interpolate(frame, [26, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const q = spring({ frame: frame - 34, fps: FPS, config: { damping: 13 } });
  const dash = interpolate(frame, [30, 54], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(frame, [INTRO - 12, INTRO], [1, 0], clamp);
  const W = (1008 / 159) * 60;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", opacity: out, transform: `scale(${1 + (1 - out) * 0.08})` }}>
      <div style={{ position: "relative", width: W, height: 60 }}>
        <div style={{ clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0)` }}>
          <Wordmark height={60} />
        </div>
        <div
          style={{
            position: "absolute",
            top: settle < 1 ? -10 + settle * 88 : 78,
            left: settle < 1 ? wipe * W - 14 + settle * (W / 2 - 60 - (wipe * W - 14)) : W / 2 - 60,
            width: 14 + settle * 106,
            height: settle < 1 ? 80 - settle * 70 : 10,
            borderRadius: 6,
            background: C.teal,
            opacity: wipe > 0 ? 1 : 0,
          }}
        />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 70 }}>
        <div style={{ width: 300 * dash, borderTop: `3px dashed ${C.line}` }} />
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.teal, letterSpacing: "0.14em", textTransform: "uppercase", opacity: dash }}>{`explainer${levelWords(data.level)}`}</div>
        <div style={{ width: 300 * dash, borderTop: `3px dashed ${C.line}` }} />
      </div>
      <div style={{ fontFamily: FONT, fontWeight: FONT_WEIGHT, fontSize: 92, lineHeight: 1.1, color: C.ink, marginTop: 34, maxWidth: 1500, transform: `translateY(${(1 - q) * 50}px)`, opacity: q, letterSpacing: "-0.02em" }}>{data.lesson}</div>
    </AbsoluteFill>
  );
}

/** Far-away soft shapes that drift at under half the camera's speed: depth behind the stage. */
function FarLayer({ cam, z }: { cam: { x: number; y: number }; z: number }) {
  const shapes = Array.from({ length: 70 }, (_, i) => {
    const r = (n: number) => (((i + 3) * (n * 7907 + 13)) % 1000) / 1000;
    return { x: r(1) * 64 - 8, y: r(2) * 36 - 6, s: 0.6 + r(3) * 1.8, kind: i % 3, rot: r(4) * 90 };
  });
  const k = 0.42;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${960 - cam.x * U * z * k}px, ${540 - cam.y * U * z * k}px) scale(${z})`, transformOrigin: "0 0", filter: "blur(1.5px)" }}>
      {shapes.map((sh, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: sh.x * U,
            top: sh.y * U,
            width: sh.s * U,
            height: sh.s * U,
            border: `3px solid rgba(14,124,116,0.07)`,
            borderRadius: sh.kind === 0 ? "50%" : sh.kind === 1 ? 18 : 0,
            clipPath: sh.kind === 2 ? "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)" : undefined,
            background: sh.kind === 2 ? "rgba(14,124,116,0.05)" : undefined,
            transform: `rotate(${sh.rot}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export const Explainer = ({ data, variant = "platform" }: { id: string; variant?: Variant; data: ExplainerData | null }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tl = useMemo(() => (data ? buildTimeline(data) : null), [data]);
  const lines = useMemo(() => (data ? captionLines(data) : []), [data]);
  if (!data || !tl) return <AbsoluteFill style={{ background: C.bg }} />;
  const starts = partStarts(data);
  const end = starts[starts.length - 1] + partFrames(data.scenes[data.scenes.length - 1]);
  const base = cameraAt(tl.cams, frame);
  // The camera never quite rests: a slow breathing push-in and drift.
  const cam = { x: base.x + Math.sin(frame / 130) * 0.06, y: base.y + Math.cos(frame / 160) * 0.04, zoom: base.zoom * (1.01 + Math.sin(frame / 120) * 0.008) };
  const z = cam.zoom;
  // Motion blur while the camera travels: blur grows with its speed on screen.
  const prev = cameraAt(tl.cams, frame - 1);
  const speed = Math.hypot(base.x - prev.x, base.y - prev.y) * U;
  const blur = Math.min(7, Math.max(0, speed - 6) * 0.12);
  // The ground is a dot grid fixed to the world, so every camera move reads as travel.
  const dot = U / 2;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <style>{fontFaces}</style>
      <FarLayer cam={cam} z={z} />
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${C.dot} ${1.6 * Math.max(z, 0.5)}px, transparent ${2.2 * Math.max(z, 0.5)}px)`,
          backgroundSize: `${dot * z}px ${dot * z}px`,
          backgroundPosition: `${960 - cam.x * U * z}px ${540 - cam.y * U * z}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.85) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${960 - cam.x * U * z}px, ${540 - cam.y * U * z}px) scale(${z})`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
        {[...tl.things.values()].map((t) => (
          <Ripple key={`r-${t.def.id}`} t={t} frame={frame} />
        ))}
        <LottieData.Provider value={data.lotties ?? {}}>
          {[...tl.things.values()].map((t) => (
            <ThingView key={t.def.id} t={t} frame={frame} all={tl.things} />
          ))}
        </LottieData.Provider>
        {[...tl.things.values()].map((t) => (
          <Flight key={`f-${t.def.id}`} t={t} frame={frame} />
        ))}
      </div>
      {data.scenes.map((s, i) => (
        <Sequence key={i} from={starts[i]} durationInFrames={partFrames(s)}>
          <Html5Audio src={staticFile(s.audio)} />
        </Sequence>
      ))}
      {frame >= INTRO && frame < end && (
        <>
          <Captions lines={lines} frame={frame} />
          <Chrome title={data.lesson} progress={frame / durationInFrames} />
        </>
      )}
      {frame < INTRO && <Intro data={data} frame={frame} />}
      {frame >= end && (variant === "youtube" ? <YoutubeEnd data={data} frame={frame - end} /> : <PlatformEnd frame={frame - end} />)}
      {variant === "youtube" && (
        <Sequence from={end}>
          <Html5Audio src={staticFile(data.cta.audio)} />
        </Sequence>
      )}
      <Music data={data} total={durationInFrames} ctaFrom={variant === "youtube" ? end : null} />
      <Effects data={data} />
    </AbsoluteFill>
  );
};

export const totalFrames = (d: ExplainerData, variant: Variant = "platform") =>
  partStarts(d).at(-1)! + partFrames(d.scenes.at(-1)!) + (variant === "youtube" ? youtubeEnd(d) : PLATFORM_END);
