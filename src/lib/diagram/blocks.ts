// DG-1 (2026-12-09, owner: "start with the diagrams", after the Fanout comparison): more kinds of lesson diagram
// than the ```flow flowchart, each written as a short text block and drawn as HTML, so it restacks on a phone
// instead of scrolling sideways. Every kind takes `title:` and `takeaway:` (one line under the drawing that says
// the point). Pure: no React, no DOM, so content:validate and unit tests can run it.
//
//   ```compare                      ```layers                     ```stat
//   columns: Training | Inference   Interface | chat, an API      value: 16 GB
//   Weights | change | read-only    *Model | the part you rent    label: one 8B model in memory
//   When | once | every request     Data | your documents         Weights | 8 billion
//                                                                 Bytes each | 2
//   ```beforeafter                  ```cycle
//   before: One long prompt         Plan | pick the next step
//   - every fix breaks something    Act | call a tool
//   after: Three small calls        Observe | read the result
//   - each one tested               center: the agent loop
//
// In layers, a leading * marks the layer the lesson is about.

export type BlockKind = "compare" | "layers" | "stat" | "beforeafter" | "cycle";
export const BLOCK_KINDS: readonly BlockKind[] = ["compare", "layers", "stat", "beforeafter", "cycle"];

type Common = { title?: string; takeaway?: string };
export type Item = { label: string; note?: string };
export type Compare = Common & { kind: "compare"; columns: string[]; rows: string[][] };
export type Layers = Common & { kind: "layers"; layers: (Item & { focus: boolean })[] };
export type Stat = Common & { kind: "stat"; value: string; label?: string; parts: Item[] };
export type BeforeAfter = Common & { kind: "beforeafter"; before: { heading: string; items: string[] }; after: { heading: string; items: string[] } };
export type Cycle = Common & { kind: "cycle"; steps: Item[]; center?: string };
export type Block = Compare | Layers | Stat | BeforeAfter | Cycle;

export class BlockError extends Error {}

const cells = (t: string) => t.split("|").map((c) => c.trim());
const item = (t: string, line: number, max = 60): Item => {
  const [label, ...rest] = cells(t);
  if (!label) throw new BlockError(`line ${line}: an entry has no text`);
  if (label.length > max) throw new BlockError(`line ${line}: "${label.slice(0, 30)}…" is too long (${max} characters at most)`);
  const note = rest.join(" | ").trim() || undefined;
  if (note && note.length > 120) throw new BlockError(`line ${line}: a note is too long (120 characters at most)`);
  return { label, note };
};
const count = (n: number, min: number, max: number, what: string) => {
  if (n < min || n > max) throw new BlockError(`a ${what} needs ${min} to ${max} entries; this one has ${n}`);
};

export function parseBlock(kind: BlockKind, src: string): Block {
  const common: Common = {};
  const lines: { text: string; line: number }[] = [];
  const meta: Record<string, string> = {};
  src.split(/\r?\n/).forEach((raw, i) => {
    const text = raw.trim();
    if (!text || text.startsWith("#")) return;
    const m = text.match(/^(title|takeaway|columns|value|label|center|before|after):\s*(.*)$/);
    if (m && !(kind === "beforeafter" && (m[1] === "before" || m[1] === "after"))) {
      if (m[1] === "title" || m[1] === "takeaway") common[m[1]] = m[2].trim();
      else meta[m[1]] = m[2].trim();
      return;
    }
    lines.push({ text, line: i + 1 });
  });
  if (common.takeaway && common.takeaway.length > 140) throw new BlockError("the takeaway is too long (140 characters at most)");

  switch (kind) {
    case "compare": {
      if (!meta.columns) throw new BlockError("a compare diagram needs a columns: line");
      const columns = cells(meta.columns);
      count(columns.length, 2, 4, "compare diagram's columns");
      const rows = lines.map(({ text, line }) => {
        const r = cells(text);
        if (r.length !== columns.length) throw new BlockError(`line ${line}: ${r.length} cells, but there are ${columns.length} columns`);
        return r;
      });
      count(rows.length, 1, 8, "compare diagram");
      return { ...common, kind, columns, rows };
    }
    case "layers": {
      const layers = lines.map(({ text, line }) => {
        const focus = text.startsWith("*");
        return { ...item(focus ? text.slice(1) : text, line), focus };
      });
      count(layers.length, 2, 8, "layers diagram");
      return { ...common, kind, layers };
    }
    case "stat": {
      if (!meta.value) throw new BlockError("a stat diagram needs a value: line");
      if (meta.value.length > 24) throw new BlockError("the value is too long (24 characters at most)");
      const parts = lines.map(({ text, line }) => item(text, line));
      count(parts.length, 0, 5, "stat diagram's breakdown");
      return { ...common, kind, value: meta.value, label: meta.label || undefined, parts };
    }
    case "beforeafter": {
      const side: Record<"before" | "after", { heading: string; items: string[] } | undefined> = { before: undefined, after: undefined };
      let cur: "before" | "after" | null = null;
      for (const { text, line } of lines) {
        const h = text.match(/^(before|after):\s*(.+)$/);
        if (h) {
          cur = h[1] as "before" | "after";
          if (side[cur]) throw new BlockError(`line ${line}: "${cur}:" appears twice`);
          side[cur] = { heading: h[2].trim(), items: [] };
        } else if (text.startsWith("- ") && cur) side[cur]!.items.push(text.slice(2).trim());
        else throw new BlockError(`line ${line}: write "before: …", "after: …" or "- a point"`);
      }
      if (!side.before || !side.after) throw new BlockError("a beforeafter diagram needs before: and after:");
      for (const k of ["before", "after"] as const) count(side[k]!.items.length, 1, 5, `${k} side`);
      return { ...common, kind, before: side.before, after: side.after };
    }
    case "cycle": {
      const steps = lines.map(({ text, line }) => item(text, line, 30));
      count(steps.length, 3, 6, "cycle diagram");
      return { ...common, kind, steps, center: meta.center || undefined };
    }
  }
}

/** The diagram as plain sentences, for screen readers and search engines. */
export function describeBlock(b: Block): string[] {
  const it = (x: Item) => (x.note ? `${x.label}: ${x.note}` : x.label);
  switch (b.kind) {
    case "compare":
      return b.rows.map((r) => `${r[0]}: ${r.slice(1).map((c, i) => `${b.columns[i + 1]}, ${c}`).join("; ")}`);
    case "layers":
      return b.layers.map((l, i) => `Layer ${i + 1}, ${it(l)}${l.focus ? " (this lesson)" : ""}`);
    case "stat":
      return [`${b.value}${b.label ? `, ${b.label}` : ""}`, ...b.parts.map(it)];
    case "beforeafter":
      return [`Before, ${b.before.heading}: ${b.before.items.join("; ")}`, `After, ${b.after.heading}: ${b.after.items.join("; ")}`];
    case "cycle":
      return [...b.steps.map((s, i) => `Step ${i + 1}, ${it(s)}`), `Then back to ${b.steps[0].label}.`];
  }
}

/** The fenced diagram blocks in a lesson body, with their kind and source. */
export function diagramBlocks(body: string): { kind: BlockKind; src: string }[] {
  return [...body.matchAll(/^```(compare|layers|stat|beforeafter|cycle)[^\S\n]*\n([\s\S]*?)^```/gm)].map((m) => ({ kind: m[1] as BlockKind, src: m[2] }));
}
