import { describe, expect, it } from "vitest";
import { FigureError, describeFigure, figureBlocks, holdMs, parseFigure, stateAt } from "./figure";

const SRC = `
title: Attention for one word
takeaway: The word "she" takes most of its meaning from "Priya".
numbers: illustrative
panels:
  - id: toks
    kind: tokens
    label: The sentence
    tokens: [Priya, paid, the, bill, because, she]
    values: [2.1, 0.4, 0.1, 0.9, 0.3, 1.0]
  - id: w
    kind: bars
    unit: "%"
    items: [{ label: Priya, value: 61 }, { label: bill, value: 18 }]
  - id: net
    kind: network
    layers: [2, 3, 1]
  - id: code
    kind: code
    code: |
      scores = Q @ K.T
      weights = softmax(scores)
steps:
  - caption: The sentence is split into tokens.
    do: { toks: { reveal: all } }
  - caption: Each token gets a score.
    do: { toks: { values: true, highlight: she }, code: { highlight: 1 }, net: { flow: forward } }
  - caption: Softmax turns scores into weights.
    do: { w: { reveal: all, highlight: Priya }, toks: { arcs: [[she, Priya]] }, code: { highlight: [2] } }
`;

describe("lesson figures (FG-1)", () => {
  it("reads a figure and turns every reference into an index", () => {
    const f = parseFigure(SRC);
    expect(f.title).toBe("Attention for one word");
    expect(f.steps).toHaveLength(3);
    expect(f.steps[1].do.toks).toEqual({ values: true, highlight: [5] });
    expect(f.steps[1].do.code).toEqual({ highlight: [0] });
    expect(f.steps[2].do.toks.arcs).toEqual([[5, 0]]);
    expect(f.steps[0].do.toks.reveal).toBe(6);
  });

  it("folds the steps into the picture at any step", () => {
    const f = parseFigure(SRC);
    const s0 = stateAt(f, 0);
    expect(s0.panels.toks.reveal).toBe(6);
    expect(s0.panels.toks.values).toBe(false);
    expect(s0.panels.w.reveal).toBe(0);
    expect(s0.touched).toEqual(["toks"]);
    const s2 = stateAt(f, 2);
    expect(s2.panels.toks).toMatchObject({ values: true, highlight: [5], arcs: [[5, 0]] });
    expect(s2.panels.w).toMatchObject({ reveal: 2, highlight: [0] });
    // Out-of-range steps clamp to the ends.
    expect(stateAt(f, 99)).toEqual(s2);
    expect(stateAt(f, -3)).toEqual(s0);
  });

  it("plays a pulse only in the step that starts it", () => {
    const f = parseFigure(SRC);
    expect(stateAt(f, 1).panels.net.flow).toBe("forward");
    expect(stateAt(f, 2).panels.net.flow).toBeNull();
  });

  it("explains what is wrong with a broken figure", () => {
    const bad = (from: string, to: string) => () => parseFigure(SRC.replace(from, to));
    expect(bad("highlight: she", "highlight: he")).toThrow(/"he" is not in toks/);
    expect(bad("code: { highlight: 1 }", "code: { highlight: 9 }")).toThrow(/past the end/);
    expect(bad("w: { reveal: all, highlight: Priya }", "w: { flow: forward }")).toThrow(/bars panel does not take "flow"/);
    expect(bad("toks: { reveal: all }", "tok: { reveal: all }")).toThrow(/no panel "tok"/);
    expect(bad("numbers: illustrative", "numbers: real")).toThrow(/needs a source/);
    expect(bad("values: [2.1, 0.4, 0.1, 0.9, 0.3, 1.0]", "values: [2.1]")).toThrow(/1 values for 6 tokens/);
    expect(bad("toks: { reveal: all }", "toks: { reveal: 7 }")).toThrow(/more than toks has/);
    expect(() => parseFigure("title: [unclosed")).toThrow(FigureError);
    expect(() => parseFigure("title: x\nnumbers: real")).toThrow(FigureError);
  });

  it("finds figure blocks in a lesson and gives a text version", () => {
    const body = "Intro\n\n```figure\n" + SRC.trim() + "\n```\n\nMore text.\n\n```python\nprint(1)\n```\n";
    const blocks = figureBlocks(body);
    expect(blocks).toHaveLength(1);
    expect(describeFigure(parseFigure(blocks[0]))).toEqual(["The sentence is split into tokens.", "Each token gets a score.", "Softmax turns scores into weights."]);
  });

  it("holds each step long enough to read its caption", () => {
    expect(holdMs("Short.")).toBe(3000);
    expect(holdMs("x".repeat(140))).toBe(7000);
  });
});
