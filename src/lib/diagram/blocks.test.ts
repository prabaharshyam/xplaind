import { describe, expect, it } from "vitest";
import { BlockError, describeBlock, diagramBlocks, parseBlock } from "./blocks";
import { flowOrder, parseFlow } from "./flow";

describe("lesson diagram kinds (DG-1)", () => {
  it("reads a comparison with its title and takeaway", () => {
    const b = parseBlock("compare", "title: Two phases\ncolumns: | Training | Inference\nWeights | change | read-only\nWhen | once | every request\ntakeaway: Trained once, run everywhere.");
    expect(b).toMatchObject({ kind: "compare", title: "Two phases", takeaway: "Trained once, run everywhere.", columns: ["", "Training", "Inference"] });
    expect(b.kind === "compare" && b.rows).toEqual([["Weights", "change", "read-only"], ["When", "once", "every request"]]);
    expect(() => parseBlock("compare", "columns: A | B\nx | y | z")).toThrow(/3 cells, but there are 2 columns/);
    expect(() => parseBlock("compare", "x | y")).toThrow(/columns: line/);
  });

  it("marks the layer the lesson is about", () => {
    const b = parseBlock("layers", "Interface | chat\n*Model | the part you rent\nData");
    expect(b.kind === "layers" && b.layers.map((l) => [l.label, l.focus])).toEqual([["Interface", false], ["Model", true], ["Data", false]]);
    expect(describeBlock(b)[1]).toBe("Layer 2, Model: the part you rent (this lesson)");
    expect(() => parseBlock("layers", "Only one")).toThrow(BlockError);
  });

  it("reads a key number with its breakdown", () => {
    const b = parseBlock("stat", "value: 16 GB\nlabel: one 8B model\nWeights | 8 billion\nBytes each | 2");
    expect(b).toMatchObject({ value: "16 GB", label: "one 8B model", parts: [{ label: "Weights", note: "8 billion" }, { label: "Bytes each", note: "2" }] });
    expect(() => parseBlock("stat", "label: no value")).toThrow(/value: line/);
  });

  it("reads before and after, each with points", () => {
    const b = parseBlock("beforeafter", "before: One long prompt\n- every fix breaks something\nafter: Three small calls\n- each one tested\n- cheaper model");
    expect(b).toMatchObject({ before: { heading: "One long prompt", items: ["every fix breaks something"] }, after: { heading: "Three small calls", items: ["each one tested", "cheaper model"] } });
    expect(() => parseBlock("beforeafter", "before: A\n- x")).toThrow(/needs before: and after:/);
    expect(() => parseBlock("beforeafter", "before: A\nstray line\nafter: B\n- y")).toThrow(/line 2/);
  });

  it("reads a loop of 3 to 6 steps and says it returns to the start", () => {
    const b = parseBlock("cycle", "Plan | pick a step\nAct | call a tool\nObserve\ncenter: the agent loop");
    expect(describeBlock(b).at(-1)).toBe("Then back to Plan.");
    expect(() => parseBlock("cycle", "A\nB")).toThrow(/3 to 6/);
  });

  it("finds the diagram blocks in a lesson body, and ignores other code", () => {
    const body = "Text\n\n```layers\nA\nB\n```\n\n```python\nprint(1)\n```\n\n```cycle\nA\nB\nC\n```\n";
    expect(diagramBlocks(body).map((d) => d.kind)).toEqual(["layers", "cycle"]);
  });

  it("gives a flowchart a takeaway and a reading order for the phone list", () => {
    const f = parseFlow("takeaway: Retry only what can succeed\nCall -> Ok?\nOk? -[no]-> Retry\nOk? -[yes]-> Use it\nRetry -> Call");
    expect(f.takeaway).toBe("Retry only what can succeed");
    expect(flowOrder(f)).toEqual(["Call", "Ok?", "Retry", "Use it"]);
  });
});
