import { describe, expect, it } from "vitest";
import { share } from "./index";

describe("app progress (UX-28)", () => {
  it("turns a count into a share from 0 to 1", () => {
    expect(share(0, 10)).toBe(0);
    expect(share(5, 10)).toBe(0.5);
    expect(share(12, 10)).toBe(1);
    expect(share(-1, 10)).toBe(0);
    expect(share(3, 0)).toBe(0);
  });
});
