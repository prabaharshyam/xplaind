// VID-1: the explainer video. One continuous stage instead of slides: things appear as the narrator names them, stay,
// move and connect; the camera glides to a fresh screen for each idea and pulls back at the end to show the whole
// lesson as one map. Captions light up word by word with the voice.
import { useMemo } from "react";
import { AbsoluteFill, Easing, Html5Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { type Cam, type ExplainerData, FPS, INTRO, OUTRO, U, buildTimeline, partFrames, partStarts } from "./data";
import { ThingView } from "./stage";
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
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 58, textAlign: "center", fontFamily: SANS, fontWeight: 500, fontSize: 44, lineHeight: 1.25, padding: "0 240px" }}>
      {line.words.map((x, i) => (
        <span key={i} style={{ color: i === spoken - 1 ? C.sea : "#fff", opacity: i < spoken ? 1 : 0.38 }}>
          {x.w}{" "}
        </span>
      ))}
    </div>
  );
}

function Hex({ size, color }: { size: number; color: string }) {
  return <div style={{ width: size * 1.15, height: size, background: color, clipPath: "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)" }} />;
}

function Chrome({ chapter, progress }: { chapter: string; progress: number }) {
  return (
    <>
      <div style={{ position: "absolute", top: 46, left: 72, display: "flex", alignItems: "center", gap: 14 }}>
        <Hex size={26} color={C.sea} />
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 26, color: "#fff", letterSpacing: "0.04em" }}>xplaind</span>
      </div>
      <div style={{ position: "absolute", top: 50, right: 72, fontFamily: MONO, fontSize: 24, color: C.brass, textTransform: "uppercase", letterSpacing: "0.14em" }}>{chapter}</div>
      <div style={{ position: "absolute", left: 0, bottom: 0, height: 5, width: `${progress * 100}%`, background: C.sea, opacity: 0.8 }} />
    </>
  );
}

function Intro({ data, frame }: { data: ExplainerData; frame: number }) {
  const p = spring({ frame, fps: FPS, config: { damping: 20 } });
  const dash = interpolate(frame, [6, 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(frame, [INTRO - 14, INTRO], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", opacity: out, background: C.ink }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: p }}>
        <Hex size={44} color={C.sea} />
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 44, color: "#fff", letterSpacing: "0.04em" }}>xplaind</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 46 }}>
        <div style={{ width: 360 * dash, borderTop: `3px dashed ${C.line}` }} />
        <div style={{ fontFamily: MONO, fontSize: 30, color: C.sea, letterSpacing: "0.14em", textTransform: "uppercase", opacity: dash }}>{data.level ? `explainer · level ${data.level}` : "explainer"}</div>
        <div style={{ width: 360 * dash, borderTop: `3px dashed ${C.line}` }} />
      </div>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 76, lineHeight: 1.12, color: "#fff", marginTop: 34, maxWidth: 1500, transform: `translateY(${(1 - p) * 40}px)`, opacity: p }}>{data.lesson}</div>
    </AbsoluteFill>
  );
}

function Outro({ frame }: { frame: number }) {
  const p = spring({ frame, fps: FPS, config: { damping: 18 } });
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", textAlign: "center", background: C.ink, opacity: p }}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Hex size={70} color={C.sea} />
        <span style={{ fontFamily: FONT, fontWeight: 700, fontSize: 96, color: "#fff", letterSpacing: "0.03em" }}>xplaind</span>
      </div>
      <div style={{ fontFamily: SANS, fontSize: 40, color: C.mist, marginTop: 36 }}>The full lesson, with diagrams, labs and a quick check, is free at</div>
      <div style={{ fontFamily: MONO, fontSize: 56, color: C.sea, marginTop: 16 }}>xplaind.in</div>
    </AbsoluteFill>
  );
}

export const Explainer = ({ data }: { id: string; data: ExplainerData | null }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const tl = useMemo(() => (data ? buildTimeline(data) : null), [data]);
  const lines = useMemo(() => (data ? captionLines(data) : []), [data]);
  if (!data || !tl) return <AbsoluteFill style={{ background: C.ink }} />;
  const starts = partStarts(data);
  const end = starts[starts.length - 1] + partFrames(data.scenes[data.scenes.length - 1]);
  const cam = cameraAt(tl.cams, frame);
  const z = cam.zoom;
  const chapter = data.scenes.filter((s, i) => starts[i] <= frame && s.chapter).at(-1)?.chapter ?? "";
  // The ground is a dot grid fixed to the world, so every camera move reads as travel.
  const dot = U / 2;
  return (
    <AbsoluteFill style={{ background: C.ink, overflow: "hidden" }}>
      <style>{fontFaces}</style>
      <AbsoluteFill
        style={{
          backgroundImage: `radial-gradient(circle, rgba(127,209,199,0.16) ${1.6 * Math.max(z, 0.5)}px, transparent ${2.2 * Math.max(z, 0.5)}px)`,
          backgroundSize: `${dot * z}px ${dot * z}px`,
          backgroundPosition: `${960 - cam.x * U * z}px ${540 - cam.y * U * z}px`,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(2,12,14,0.7) 100%)" }} />
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${960 - cam.x * U * z}px, ${540 - cam.y * U * z}px) scale(${z})` }}>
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
          <Chrome chapter={chapter} progress={frame / durationInFrames} />
        </>
      )}
      {frame < INTRO && <Intro data={data} frame={frame} />}
      {frame >= end && <Outro frame={frame - end} />}
    </AbsoluteFill>
  );
};

export const totalFrames = (d: ExplainerData) => partStarts(d).at(-1)! + partFrames(d.scenes.at(-1)!) + OUTRO;
