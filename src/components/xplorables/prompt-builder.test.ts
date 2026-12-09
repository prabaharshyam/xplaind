import { describe, expect, it } from "vitest";
import { answerLevel } from "./prompt-builder";

const p = (on: string[]) => ({ role: on.includes("role"), context: on.includes("context"), task: true, format: on.includes("format"), example: on.includes("example") });

describe("answerLevel", () => {
  it("climbs from vague to the example's style", () => {
    expect(answerLevel(p([]))).toBe("vague");
    expect(answerLevel(p(["role"]))).toBe("polite");
    expect(answerLevel(p(["context"]))).toBe("on-topic");
    expect(answerLevel(p(["context", "format"]))).toBe("formatted");
    expect(answerLevel(p(["context", "format", "example"]))).toBe("styled");
  });
  it("cannot fill a format without the facts", () => {
    expect(answerLevel(p(["format", "role"]))).toBe("generic-format");
  });
});
