// VID-1: the timing file scripts/video-voice.ts writes for each explainer (the script's parts, each with its narration
// clip, its length, when each word is spoken and when each beat starts), and the stage timeline built from it.
export type Tone = "sea" | "brass" | "mist" | "red" | "dim";
export type Thing = {
  type:
    | "title" | "label" | "card" | "node" | "chip" | "numbers" | "arrow" | "axes" | "vector" | "angle" | "code" | "bar" | "scale" | "point"
    | "icon" | "statement" | "space" | "mark" | "ui" | "lottie" | "dots" | "plot";
  id: string;
  x?: number;
  y?: number;
  text?: string;
  sub?: string;
  tone?: Tone;
  size?: number;
  w?: number;
  h?: number;
  values?: number[];
  from?: string | number;
  to?: string | number;
  label?: string;
  dashed?: boolean;
  on?: string;
  angle?: number;
  length?: number;
  code?: string;
  value?: number;
  band?: [number, number];
  min?: number;
  max?: number;
  n?: number;
  icon?: string;
  name?: string;
  points?: [number, number, number][];
  p?: [number, number, number];
  kind?: "search" | "inbox" | "chat" | "bars" | "line";
  title?: string;
  query?: string;
  rows?: { text: string; meta?: string; tone?: Tone }[];
  output?: string;
  place?: "above" | "below";
  format?: "decimal" | "percent" | "count";
  unit?: string;
  cols?: number;
  groups?: { n: number; tone: Tone }[];
  series?: { values: number[]; tone?: Tone; label?: string }[];
  hot?: [number, number][];
  ticks?: { at: number; text: string }[];
  rule?: { at: number; text: string; tone?: Tone };
};
type Op =
  | { show: Thing }
  | { hide: string | string[] }
  | { move: { id: string; x?: number; y?: number; angle?: number; length?: number; value?: number } }
  | { tone: { id: string; tone: Tone } }
  | { strike: string }
  | { become: { id: string; into: Thing } }
  | { pan: "right" | "left" | "down" | "up" };
export type Part = {
  say: string;
  chapter?: string;
  audio: string;
  seconds: number;
  words: { w: string; t: number }[];
  beats: { at: string; t: number; do: Op[] }[];
};
export type ExplainerData = { id: string; title: string; lesson: string; level: string; scenes: Part[]; lotties?: Record<string, object>; cta: { audio: string; seconds: number; words: { w: string; t: number }[] } };

export const FPS = 30;
/** Grid unit in pixels: the 1920 x 1080 screen is 16 x 9 units. */
export const U = 120;
/** A breath after each part's narration before the next starts. */
export const GAP = 0.5;
export const partFrames = (s: Part) => Math.ceil((s.seconds + GAP) * FPS);
/** The title before the first part. */
export const INTRO = 3 * FPS;

export const partStarts = (d: ExplainerData) => d.scenes.map((_, i) => INTRO + d.scenes.slice(0, i).reduce((n, s) => n + partFrames(s), 0));

/** A keyframe of a thing's changeable state. */
export type Key = { f: number; x: number; y: number; angle?: number; length?: number; value?: number };
export type Live = {
  def: Thing;
  born: number;
  died: number | null;
  keys: Key[];
  tones: { f: number; tone: Tone }[];
  struck: number | null;
  /** The top-left of the screen it was shown on, in world units. */
  ox: number;
  oy: number;
  /** Set when this thing was made by "become": the text and centre of what it came from, for the letters' flight. */
  src?: { text: string; x: number; y: number; f: number; def: Thing };
};
export type Cam = { f: number; x: number; y: number; zoom: number };
export type Timeline = { things: Map<string, Live>; cams: Cam[]; screens: [number, number][] };

/** Replay every beat in order into: each thing's life and changes, and the camera's moves. World units. */
export function buildTimeline(d: ExplainerData): Timeline {
  const things = new Map<string, Live>();
  const cams: Cam[] = [{ f: 0, x: 8, y: 4.5, zoom: 1 }];
  let sx = 0;
  let sy = 0;
  const screens: [number, number][] = [[0, 0]];
  const starts = partStarts(d);
  d.scenes.forEach((part, i) => {
    for (const beat of part.beats) {
      const f = starts[i] + Math.round(beat.t * FPS);
      for (const op of beat.do) {
        if ("pan" in op) {
          sx += op.pan === "right" ? 1 : op.pan === "left" ? -1 : 0;
          sy += op.pan === "down" ? 1 : op.pan === "up" ? -1 : 0;
          if (!screens.some(([a, b]) => a === sx && b === sy)) screens.push([sx, sy]);
          cams.push({ f, x: sx * 16 + 8, y: sy * 9 + 4.5, zoom: 1 });
        } else if ("show" in op || "become" in op) {
          const t = "show" in op ? op.show : op.become.into;
          // A "become" hides the old thing now and builds the new one once its letters have flown over.
          let src: Live["src"];
          let born = f;
          if ("become" in op) {
            const old = things.get(op.become.id);
            if (old) {
              // Gone at once: its letters take its place and fly.
              old.died = f - 11;
              const k = old.keys[old.keys.length - 1];
              src = { text: old.def.text ?? old.def.label ?? old.def.id, x: k.x, y: k.y, f, def: old.def };
              born = f + 14;
            }
          }
          things.set(t.id, {
            def: t,
            src,
            born,
            died: null,
            keys: [{ f: born, x: sx * 16 + (t.x ?? 8), y: sy * 9 + (t.y ?? 4.5), angle: t.angle, length: t.length, value: t.value }],
            tones: [{ f: born, tone: t.tone ?? "mist" }],
            struck: null,
            ox: sx * 16,
            oy: sy * 9,
          });
        } else if ("hide" in op) {
          for (const id of [op.hide].flat()) {
            const t = things.get(id);
            if (t) t.died = f;
          }
        } else if ("move" in op) {
          const t = things.get(op.move.id);
          if (!t) continue;
          const last = t.keys[t.keys.length - 1];
          t.keys.push({
            f,
            x: op.move.x === undefined ? last.x : t.ox + op.move.x,
            y: op.move.y === undefined ? last.y : t.oy + op.move.y,
            angle: op.move.angle ?? last.angle,
            length: op.move.length ?? last.length,
            value: op.move.value ?? last.value,
          });
        } else if ("tone" in op) {
          things.get(op.tone.id)?.tones.push({ f, tone: op.tone.tone });
        } else if ("strike" in op) {
          const t = things.get(op.strike);
          if (t) t.struck = f;
        }
      }
    }
  });
  return { things, cams, screens };
}
