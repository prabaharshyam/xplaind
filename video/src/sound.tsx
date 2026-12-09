// VID-1: the soundtrack under the voice: a soft looping music bed that dips while the narrator speaks, and a small
// sound for each beat (a pop when something appears, a chime for a summary point, a whoosh when the camera moves).
// The sounds are made by scripts/video-sound.ts.
import { Html5Audio, Sequence, interpolate, staticFile } from "remotion";
import { type ExplainerData, FPS, partStarts } from "./data";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Frames where someone is speaking, as [start, end] pairs. */
function speech(d: ExplainerData, ctaFrom: number | null): [number, number][] {
  const starts = partStarts(d);
  const spans = d.scenes.map((s, i): [number, number] => [starts[i] + Math.round((s.words[0]?.t ?? 0) * FPS), starts[i] + Math.round(s.seconds * FPS)]);
  if (ctaFrom !== null) spans.push([ctaFrom, ctaFrom + Math.round(d.cta.seconds * FPS)]);
  return spans;
}

export function Music({ data, total, ctaFrom }: { data: ExplainerData; total: number; ctaFrom: number | null }) {
  const spans = speech(data, ctaFrom);
  const volume = (f: number) => {
    const dist = Math.min(...spans.map(([a, b]) => (f < a ? a - f : f > b ? f - b : 0)));
    const level = 0.07 + 0.11 * interpolate(dist, [0, 18], [0, 1], clamp);
    return level * interpolate(f, [0, 20, total - 50, total - 2], [0, 1, 1, 0], clamp);
  };
  return <Html5Audio src={staticFile("sound/music.wav")} loop volume={volume} />;
}

type Beat = ExplainerData["scenes"][number]["beats"][number];
/** One sound per beat: the most telling thing that happens in it. */
function soundFor(b: Beat): [string, number] | null {
  const shows = b.do.flatMap((op) => ("show" in op ? [op.show] : "become" in op ? [op.become.into] : []));
  if (shows.some((s) => s.type === "statement" || s.type === "space")) return ["hit", 0.32];
  if (b.do.some((op) => "become" in op)) return ["whoosh", 0.2];
  if (b.do.some((op) => "pan" in op)) return ["whoosh", 0.22];
  if (shows.some((s) => s.type === "point")) return ["chime", 0.26];
  if (shows.some((s) => s.type === "title")) return ["pop-low", 0.3];
  if (shows.some((s) => s.type !== "arrow")) return ["pop", 0.2];
  return ["tick", 0.14];
}

export function Effects({ data }: { data: ExplainerData }) {
  const starts = partStarts(data);
  const hits = data.scenes.flatMap((s, i) =>
    s.beats.flatMap((b) => {
      const sfx = soundFor(b);
      if (!sfx) return [];
      const f = starts[i] + Math.round(b.t * FPS);
      // A big reveal gets a swell that peaks exactly as it lands.
      return sfx[0] === "hit" ? [{ f: f - Math.round(1.3 * FPS), src: "riser", vol: 0.2 }, { f, src: "hit", vol: sfx[1] }] : [{ f, src: sfx[0], vol: sfx[1] }];
    }),
  );
  return (
    <>
      {hits.filter((h) => h.f >= 0).map((h, i) => (
        <Sequence key={i} from={h.f} durationInFrames={FPS * 2}>
          <Html5Audio src={staticFile(`sound/${h.src}.wav`)} volume={h.vol} />
        </Sequence>
      ))}
      <Sequence from={2} durationInFrames={FPS * 3}>
        <Html5Audio src={staticFile("sound/logo.wav")} volume={0.32} />
      </Sequence>
    </>
  );
}
