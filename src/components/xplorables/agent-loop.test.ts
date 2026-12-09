import { describe, expect, it } from "vitest";
import { runAgent } from "./agent-loop";

describe("runAgent", () => {
  it("books the meeting in three model calls", () => {
    const r = runAgent(6, false);
    expect(r.status).toBe("done");
    expect(r.calls).toBe(3);
    expect(r.tokens).toBe(900 + 1300 + 1700);
  });
  it("stops at the step limit when the tool keeps failing", () => {
    const r = runAgent(5, true);
    expect(r.status).toBe("stopped");
    expect(r.calls).toBe(5);
    expect(r.phases.at(-1)?.text).toContain("Nothing was booked");
  });
  it("token counts only grow", () => {
    const t = runAgent(10, true).phases.map((p) => p.tokens);
    expect([...t].sort((a, b) => a - b)).toEqual(t);
  });
});
