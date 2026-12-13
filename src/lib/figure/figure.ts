// FG-1 (2026-12-12, owner: "I want the animated visualization like the one on log2base2.com/ai-visualized in our
// lessons, as detailed as that page"). A lesson figure that builds up step by step, with real or labelled numbers,
// written as YAML inside a ```figure block:
//
//   ```figure
//   title: One prediction, traced
//   takeaway: A confident wrong answer gives a large loss, so it changes the weights the most.
//   numbers: illustrative          # or: real, with a source: line
//   panels:
//     - { id: probs, kind: bars, label: What the network says, unit: "", items: [{ label: leaf spot, value: 0.81 }] }
//   steps:
//     - caption: The network gives each disease a probability.
//       do: { probs: { reveal: all } }
//
// Panels hold the content; each step's `do` changes some panels (reveal more, highlight, light a node, run a pulse).
// The state at step n is every patch up to n merged in order, so a figure is a pure fold: no React, no DOM, so
// content:validate and unit tests can run it, and the player can jump to any step.
import { parse as parseYaml } from "yaml";
import { z } from "zod";

export class FigureError extends Error {}

const text = (max: number) => z.string().trim().min(1).max(max);
const num = z.number().finite();
const cellValue = z.union([num, text(12)]);
const ref = z.union([z.string().trim().min(1), z.number().int().min(1)]);

const base = {
  id: z.string().regex(/^[a-z][a-z0-9-]{0,23}$/, "an id is lowercase letters, digits and hyphens"),
  label: text(64).optional(),
  /** Takes the whole width of the figure instead of one of two columns. */
  wide: z.boolean().optional(),
  /** Starts hidden; a step shows it with `show: true`. */
  hidden: z.boolean().optional(),
};

const PANEL = z.discriminatedUnion("kind", [
  z.strictObject({ ...base, kind: z.literal("tokens"), tokens: z.array(text(24)).min(1).max(12), values: z.array(cellValue).optional() }),
  z.strictObject({ ...base, kind: z.literal("vector"), rows: z.array(z.strictObject({ label: text(48), cells: z.array(cellValue).min(1).max(8) })).min(1).max(6) }),
  z.strictObject({ ...base, kind: z.literal("calc"), lines: z.array(text(64)).min(1).max(6) }),
  z.strictObject({
    ...base,
    kind: z.literal("network"),
    layers: z.array(z.number().int().min(1).max(6)).min(2).max(5),
    inputs: z.array(text(16)).optional(),
    outputs: z.array(text(16)).optional(),
  }),
  z.strictObject({ ...base, kind: z.literal("bars"), items: z.array(z.strictObject({ label: text(22), value: num.min(0) })).min(1).max(6), unit: z.string().max(6).optional(), max: num.positive().optional(), digits: z.number().int().min(0).max(3).optional() }),
  z.strictObject({ ...base, kind: z.literal("line"), points: z.array(num).min(2).max(40), x: text(28).optional(), y: text(28).optional() }),
  z.strictObject({
    ...base,
    kind: z.literal("scatter"),
    points: z.array(z.strictObject({ label: text(40), x: num.min(0).max(100), y: num.min(0).max(100) })).min(1).max(8),
    query: z.strictObject({ label: text(40), x: num.min(0).max(100), y: num.min(0).max(100) }).optional(),
  }),
  z.strictObject({ ...base, kind: z.literal("code"), code: z.string().min(1), lang: z.string().max(12).optional() }),
  z.strictObject({ ...base, kind: z.literal("cycle"), nodes: z.array(text(18)).min(3).max(6) }),
  z.strictObject({ ...base, kind: z.literal("pipeline"), stages: z.array(text(24)).min(2).max(5) }),
  z.strictObject({ ...base, kind: z.literal("chat"), messages: z.array(z.strictObject({ from: z.enum(["user", "model"]), text: text(160), mark: text(40).optional() })).min(1).max(4) }),
  z.strictObject({ ...base, kind: z.literal("card"), lines: z.array(text(80)).min(1).max(5), tone: z.enum(["code", "note"]).optional() }),
]);
export type Panel = z.infer<typeof PANEL>;
export type PanelKind = Panel["kind"];

const refs = z.union([ref, z.array(ref).max(12)]).transform((v) => (Array.isArray(v) ? v : [v]));
const PATCH = z.strictObject({
  show: z.boolean().optional(),
  reveal: z.union([z.number().int().min(0), z.literal("all")]).optional(),
  highlight: refs.optional(),
  active: ref.nullable().optional(),
  arcs: z.array(z.tuple([ref, ref])).max(4).optional(),
  values: z.boolean().optional(),
  flow: z.enum(["forward", "backward"]).nullable().optional(),
  note: text(48).nullable().optional(),
  set: z.record(z.string(), num.min(0)).optional(),
  query: z.boolean().optional(),
  links: refs.optional(),
  packet: text(32).nullable().optional(),
});
type RawPatch = z.infer<typeof PATCH>;

/** Which patch keys each kind understands; `show` works on every panel. */
const ALLOWED: Record<PanelKind, (keyof RawPatch)[]> = {
  tokens: ["reveal", "highlight", "arcs", "values"],
  vector: ["reveal", "highlight"],
  calc: ["reveal"],
  network: ["flow", "note", "active"],
  bars: ["reveal", "highlight", "set"],
  line: ["reveal"],
  scatter: ["reveal", "query", "links", "highlight"],
  code: ["highlight"],
  cycle: ["active"],
  pipeline: ["active", "packet"],
  chat: ["reveal"],
  card: ["reveal"],
};

const FIGURE = z.strictObject({
  title: text(80),
  takeaway: text(140).optional(),
  numbers: z.enum(["illustrative", "real"]),
  source: text(160).optional(),
  panels: z.array(PANEL).min(1).max(5),
  steps: z.array(z.strictObject({ caption: text(140), do: z.record(z.string(), PATCH) })).min(2).max(10),
});

/** A patch with every reference turned into a 0-based index, so the player never looks labels up. */
export type Patch = Omit<RawPatch, "reveal" | "highlight" | "active" | "arcs" | "links"> & {
  reveal?: number;
  highlight?: number[];
  active?: number | null;
  arcs?: [number, number][];
  links?: number[];
};
export type Step = { caption: string; do: Record<string, Patch> };
export type Figure = Omit<z.infer<typeof FIGURE>, "steps"> & { steps: Step[] };

/** The items a panel's references and `reveal` count over: labels for lookup, and how many there are. */
function items(p: Panel): string[] {
  switch (p.kind) {
    case "tokens":
      return p.tokens;
    case "vector":
      return p.rows.map((r) => r.label);
    case "calc":
      return p.lines;
    case "network":
      // `active` lights a layer: 1 is the input layer.
      return p.layers.map((_, i) => `layer ${i + 1}`);
    case "bars":
      return p.items.map((i) => i.label);
    case "line":
      return p.points.map(String);
    case "scatter":
      return p.points.map((x) => x.label);
    case "code":
      return codeLines(p.code);
    case "cycle":
      return p.nodes;
    case "pipeline":
      return p.stages;
    case "chat":
      return p.messages.map((m) => m.text);
    case "card":
      return p.lines;
  }
}

export const codeLines = (code: string) => code.replace(/\n+$/, "").split("\n");

function resolve(p: Panel, key: keyof RawPatch, r: string | number, where: string): number {
  const list = items(p);
  if (typeof r === "number") {
    if (r > list.length) throw new FigureError(`${where}: ${key} ${r} is past the end (${p.id} has ${list.length})`);
    return r - 1;
  }
  const i = list.indexOf(r);
  if (i < 0) throw new FigureError(`${where}: ${key} "${r}" is not in ${p.id} (it has: ${list.slice(0, 8).join(", ")})`);
  return i;
}

/** Reads and checks a ```figure block. Throws a FigureError that says what to fix. */
export function parseFigure(src: string): Figure {
  let raw: unknown;
  try {
    raw = parseYaml(src);
  } catch (e) {
    throw new FigureError(`not valid YAML: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
  }
  const r = FIGURE.safeParse(raw);
  if (!r.success) {
    const i = r.error.issues[0];
    throw new FigureError(`${i.path.join(".") || "figure"}: ${i.message}`);
  }
  const f = r.data;
  if (f.numbers === "real" && !f.source) throw new FigureError("numbers: real needs a source: line");
  const byId = new Map<string, Panel>();
  for (const p of f.panels) {
    if (byId.has(p.id)) throw new FigureError(`two panels have the id "${p.id}"`);
    byId.set(p.id, p);
    if (p.kind === "tokens" && p.values && p.values.length !== p.tokens.length) throw new FigureError(`${p.id}: ${p.values.length} values for ${p.tokens.length} tokens`);
    if (p.kind === "network" && p.inputs && p.inputs.length !== p.layers[0]) throw new FigureError(`${p.id}: ${p.inputs.length} input labels for ${p.layers[0]} inputs`);
    if (p.kind === "network" && p.outputs && p.outputs.length !== p.layers.at(-1)) throw new FigureError(`${p.id}: ${p.outputs.length} output labels for ${p.layers.at(-1)} outputs`);
    if (p.kind === "code") {
      const lines = codeLines(p.code);
      if (lines.length > 14) throw new FigureError(`${p.id}: code has ${lines.length} lines (14 at most)`);
      const long = lines.findIndex((l) => l.length > 72);
      if (long >= 0) throw new FigureError(`${p.id}: code line ${long + 1} is longer than 72 characters`);
    }
  }
  const steps: Step[] = f.steps.map((s, si) => {
    const out: Record<string, Patch> = {};
    for (const [id, patch] of Object.entries(s.do)) {
      const where = `step ${si + 1}`;
      const p = byId.get(id);
      if (!p) throw new FigureError(`${where}: there is no panel "${id}"`);
      for (const k of Object.keys(patch) as (keyof RawPatch)[]) {
        if (k !== "show" && !ALLOWED[p.kind].includes(k)) throw new FigureError(`${where}: a ${p.kind} panel does not take "${k}" (it takes: show, ${ALLOWED[p.kind].join(", ")})`);
      }
      const { reveal, highlight, active, arcs, links, set, ...rest } = patch;
      const q: Patch = { ...rest };
      const n = items(p).length;
      if (reveal !== undefined) {
        if (reveal !== "all" && reveal > n) throw new FigureError(`${where}: reveal ${reveal} is more than ${p.id} has (${n})`);
        q.reveal = reveal === "all" ? n : reveal;
      }
      // Code lines are numbered from 1 like an editor, so `highlight: 3` means line 3.
      if (highlight) q.highlight = highlight.map((h) => resolve(p, "highlight", h, where));
      if (active !== undefined) q.active = active === null ? null : resolve(p, "active", active, where);
      if (arcs) q.arcs = arcs.map(([a, b]) => [resolve(p, "arcs", a, where), resolve(p, "arcs", b, where)]);
      if (links) q.links = links.map((l) => resolve(p, "links", l, where));
      if (set) {
        for (const label of Object.keys(set)) resolve(p, "set", label, where);
        q.set = set;
      }
      if (patch.query && p.kind === "scatter" && !p.query) throw new FigureError(`${where}: ${p.id} has no query point to show`);
      out[id] = q;
    }
    if (Object.keys(out).length === 0) throw new FigureError(`step ${si + 1} changes nothing`);
    return { caption: s.caption, do: out };
  });
  return { ...f, steps };
}

export type PanelState = {
  visible: boolean;
  reveal: number;
  highlight: number[];
  active: number | null;
  arcs: [number, number][];
  values: boolean;
  flow: "forward" | "backward" | null;
  note: string | null;
  set: Record<string, number>;
  query: boolean;
  links: number[];
  packet: string | null;
};

export type FigureState = {
  panels: Record<string, PanelState>;
  /** Panels this step changed, so the player can mark what moved. */
  touched: string[];
};

const blank = (p: Panel): PanelState => ({
  visible: !p.hidden,
  reveal: 0,
  highlight: [],
  active: null,
  arcs: [],
  values: false,
  flow: null,
  note: null,
  set: {},
  query: false,
  links: [],
  packet: null,
});

/** The picture after step `step` (0-based): every patch up to and including it, merged in order. */
export function stateAt(f: Figure, step: number): FigureState {
  const last = Math.max(0, Math.min(step, f.steps.length - 1));
  const panels: Record<string, PanelState> = Object.fromEntries(f.panels.map((p) => [p.id, blank(p)]));
  for (let i = 0; i <= last; i++) {
    // A pulse plays only in the step that starts it.
    for (const s of Object.values(panels)) s.flow = null;
    for (const [id, patch] of Object.entries(f.steps[i].do)) {
      const s = panels[id];
      const { show, set, ...rest } = patch;
      Object.assign(s, rest);
      if (show !== undefined) s.visible = show;
      if (set) s.set = { ...s.set, ...set };
    }
  }
  return { panels, touched: Object.keys(f.steps[last].do) };
}

/** The figure as plain sentences: its text alternative for screen readers and search engines. */
export function describeFigure(f: Figure): string[] {
  return f.steps.map((s) => s.caption);
}

/** The fenced ```figure blocks in a lesson body. */
export function figureBlocks(body: string): string[] {
  return [...body.matchAll(/^```figure[^\S\n]*\n([\s\S]*?)^```/gm)].map((m) => m[1]);
}

/** A rough reading time for a caption, so auto-play does not move on before a step can be read. */
export function holdMs(caption: string): number {
  return Math.min(7000, Math.max(3000, 1400 + caption.length * 45));
}
