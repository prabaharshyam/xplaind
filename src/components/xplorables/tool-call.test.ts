import { describe, expect, it } from "vitest";
import { buildSteps } from "./tool-call";

describe("buildSteps", () => {
  it("answers in plain text when no tool fits", () => {
    const s = buildSteps("hello", false);
    expect(s).toHaveLength(2);
    expect(s[1].body).not.toContain("tool_call");
  });
  it("runs the tool through your code", () => {
    const s = buildSteps("weather", false);
    expect(s.map((x) => x.who)).toEqual(["app", "model", "code", "app", "model"]);
  });
  it("catches a wrong type and sends the error back", () => {
    const s = buildSteps("table", true);
    const failed = s.find((x) => x.bad && x.who === "code");
    expect(failed?.body).toContain("people must be an integer");
    expect(s.at(-1)?.body).toContain("table for 4");
  });
});
