import path from "node:path";
import { describe, expect, it } from "vitest";
import { loadContent } from "@/lib/content/load";
import { codeKey, definedNames, lessonCodeKind } from "./lesson-code";
import { lessonCodeBlocks } from "./lesson-code-blocks";
import kinds from "./lesson-code.json";

describe("lesson code blocks say what they do on their own (PG-8)", () => {
  it("has a sorted entry for every runnable block, and none left over", () => {
    const { bundle } = loadContent(path.resolve(__dirname, "../../../content"));
    const keys = lessonCodeBlocks([...bundle.stops.map((s) => s.data.body), ...bundle.translations.map((t) => t.data.body)]).map(codeKey);
    const missing = keys.filter((k) => !(k in kinds));
    expect(missing, "lesson code changed: run npm run code:lessons").toEqual([]);
    expect(Object.keys(kinds).filter((k) => !keys.includes(k)), "stale entries: run npm run code:lessons").toEqual([]);
  });

  it("keys ignore surrounding blank lines, and unsorted code counts as runnable", () => {
    expect(codeKey("print(1)\n")).toBe(codeKey("\nprint(1)"));
    expect(codeKey("print(1)")).not.toBe(codeKey("print(2)"));
    expect(lessonCodeKind("print('never seen in a lesson 7f3a')")).toBe("runs");
  });

  it("finds the functions and classes a block defines", () => {
    expect(definedNames("import x\ndef two_sum(a, t):\n    pass\nclass Cache:\n    def get(self): pass\nasync def fetch(): pass")).toEqual(["two_sum", "Cache", "fetch"]);
  });
});
