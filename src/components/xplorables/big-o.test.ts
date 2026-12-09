import { describe, expect, it } from "vitest";
import { duration, nFromSlider, ORDERS } from "./big-o";

describe("big O", () => {
  it("maps the slider to 1 through 10 lakh", () => {
    expect(nFromSlider(0)).toBe(1);
    expect(nFromSlider(6)).toBe(1_000_000);
  });
  it("counts steps", () => {
    const at = (n: number) => ORDERS.map((o) => o.steps(n));
    expect(at(1024)).toEqual([1, 10, 1024, 10240, 1048576]);
  });
  it("O(n²) at one lakh items takes about 3 hours", () => {
    expect(duration(1e5 * 1e5)).toBe("about 3 hours");
    expect(duration(10)).toBe("under a millisecond");
    expect(duration(1e12)).toBe("about 12 days");
  });
});
