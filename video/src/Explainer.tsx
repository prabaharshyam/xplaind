// VID-1: the explainer video. One continuous stage instead of slides: things appear as the narrator names them, stay,
// move and connect; the camera glides to a fresh screen for each idea and pulls back at the end to show the whole
// lesson as one map. Captions light up word by word with the voice.
import { useMemo } from "react";
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { type Cam, type ExplainerData, FPS, INTRO, OUTRO, U, buildTimeline, partFrames, partStarts } from "./data";
import { Ripple, ThingView } from "./stage";
import { C, FONT, MONO, SANS } from "./theme";

const fontFaces = `
@font-face { font-family: "Unbounded"; src: url("${staticFile("fonts/unbounded.woff2")}") format("woff2"); font-weight: 200 900; }
@font-face { font-family: "Onest"; src: url("${staticFile("fonts/onest.woff2")}") format("woff2"); font-weight: 100 900; }
@font-face { font-family: "Geist Mono"; src: url("${staticFile("fonts/geist-mono.woff2")}") format("woff2"); }
`;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Where the camera is: each move eases from wherever the last one had got to. */
function cameraAt(cams: Cam[], frame: number) {
  let cur = cams[0];
  for (let i = 1; i < cams.length && cams[i].f <= frame; i++) {
    const to = cams[i];
    const p = interpolate(frame - to.f, [0, to.slow ? 70 : 42], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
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

const Wordmark = ({ height }: { height: number }) => <Img src={staticFile("wordmark.png")} style={{ height, width: (1008 / 159) * height, display: "block" }} />;

/** Kept minimal: the wordmark, the address, and what you are watching. */
function Chrome({ title, progress }: { title: string; progress: number }) {
  return (
    <>
      <div style={{ position: "absolute", top: 44, left: 64, opacity: 0.9 }}>
        <Wordmark height={26} />
      </div>
      <div style={{ position: "absolute", top: 44, right: 64, fontFamily: MONO, fontSize: 24, color: C.soft, letterSpacing: "0.04em" }}>xplaind.in</div>
      <div style={{ position: "absolute", bottom: 26, right: 64, display: "flex", alignItems: "center", gap: 12, fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.soft }}>
        <div style={{ width: 10, height: 10, borderRadius: 5, background: C.teal }} />
        {title}
      </div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${progress * 100}%`, background: C.teal }} />
    </>
  );
}

function Intro({ data, frame }: { data: ExplainerData; frame: number }) {
  const p = spring({ frame, fps: FPS, config: { damping: 13 } });
  const q = spring({ frame: frame - 10, fps: FPS, config: { damping: 13 } });
  const dash = interpolate(frame, [6, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(frame, [INTRO - 12, INTRO], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", opacity: out, transform: `scale(${1 + (1 - out) * 0.08})` }}>
      <div style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
        <Wordmark height={52} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 50 }}>
        <div style={{ width: 300 * dash, borderTop: `3px dashed ${C.line}` }} />
        <div style={{ fontFamily: MONO, fontSize: 28, color: C.teal, letterSpacing: "0.14em", textTransform: "uppercase", opacity: dash }}>{data.level ? `explainer · level ${data.level}` : "explainer"}</div>
        <div style={{ width: 300 * dash, borderTop: `3px dashed ${C.line}` }} />
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 92, lineHeight: 1.1, color: C.ink, marginTop: 34, maxWidth: 1500, transform: `translateY(${(1 - q) * 50}px)`, opacity: q, letterSpacing: "-0.02em" }}>{data.lesson}</div>
    </AbsoluteFill>
  );
}

function Outro({ frame }: { frame: number }) {
  const p = spring({ frame, fps: FPS, config: { damping: 13 } });
  const q = spring({ frame: frame - 8, fps: FPS, config: { damping: 13 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", background: C.bg }}>
      <div style={{ opacity: p, transform: `scale(${0.9 + 0.1 * p})` }}>
        <Wordmark height={84} />
      </div>
      <div style={{ fontFamily: SANS, fontSize: 40, color: C.soft, marginTop: 44, opacity: q }}>The full lesson, with diagrams, labs and a quick check, is free at</div>
      <div style={{ fontFamily: MONO, fontSize: 60, color: C.teal, marginTop: 16, opacity: q, transform: `translateY(${(1 - q) * 20}px)` }}>xplaind.in</div>
    </AbsoluteFill>
  );
}

export const Explainer = ({ data }: { id: string; data: ExplainerData | null }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tl = useMemo(() => (data ? buildTimeline(data) : null), [data]);
  const lines = useMemo(() => (data ? captionLines(data) : []), [data]);
  if (!data || !tl) return <AbsoluteFill style={{ background: C.bg }} />;
  const starts = partStarts(data);
  const end = starts[starts.length - 1] + partFrames(data.scenes[data.scenes.length - 1]);
  const base = cameraAt(tl.cams, frame);
  // The camera never quite rests: a slow breathing push-in and drift.
  const cam = { x: base.x + Math.sin(frame / 110) * 0.12, y: base.y + Math.cos(frame / 140) * 0.08, zoom: base.zoom * (1.015 + Math.sin(frame / 95) * 0.015) };
  const z = cam.zoom;
  // The ground is a dot grid fixed to the world, so every camera move reads as travel.
  const dot = U / 2;
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <style>{fontFaces}</style>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, ${C.dot} ${1.6 * Math.max(z, 0.5)}px, transparent ${2.2 * Math.max(z, 0.5)}px)`,
          backgroundSize: `${dot * z}px ${dot * z}px`,
          backgroundPosition: `${960 - cam.x * U * z}px ${540 - cam.y * U * z}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 60%, rgba(255,255,255,0.85) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${960 - cam.x * U * z}px, ${540 - cam.y * U * z}px) scale(${z})` }}>
        {[...tl.things.values()].map((t) => (
          <Ripple key={`r-${t.def.id}`} t={t} frame={frame} />
        ))}
        {[...tl.things.values()].map((t) => (
          <ThingView key={t.def.id} t={t} frame={frame} all={tl.things} />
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
      {frame >= end && <Outro frame={frame - end} />}
    </AbsoluteFill>
  );
};

export const totalFrames = (d: ExplainerData) => partStarts(d).at(-1)! + partFrames(d.scenes.at(-1)!) + OUTRO;
