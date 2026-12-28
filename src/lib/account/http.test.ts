import { describe, expect, it } from "vitest";
import { arrival, safeNext } from "./http";

describe("safeNext", () => {
  it("allows same-site paths only", () => {
    expect(safeNext("/stop/what-is-ai")).toBe("/stop/what-is-ai");
    expect(safeNext("https://evil.example")).toBe("/");
    expect(safeNext("//evil.example")).toBe("/");
    expect(safeNext("/\\evil.example")).toBe("/");
    expect(safeNext(null)).toBe("/");
    // SC-7: a tab or line break is dropped when the address is parsed, which would leave "//evil.example".
    for (const c of ["\t", "\n", "\r"]) expect(safeNext(`/${c}/evil.example`)).toBe("/");
  });
});

describe("arrival (AN-3)", () => {
  it("marks a brand-new account's first page and leaves the rest alone", () => {
    expect(arrival("/pricing?buy=pass_year", "ok")).toBe("/pricing?buy=pass_year");
    expect(arrival("/pricing?buy=pass_year", "new")).toBe("/pricing?buy=pass_year&joined=1");
    expect(arrival("/dashboard#plan", "new")).toBe("/dashboard?joined=1#plan");
  });
});
