import { describe, expect, it } from "vitest";
import { loss, status, step, type Curve } from "./gradient-descent";

const run = (x: number, lr: number, curve: Curve, n = 60) => {
  const p = [x];
  while (p.length <= n && status(p, curve) === "moving") p.push(step(p[p.length - 1], lr, curve));
  return p;
};

describe("gradient descent", () => {
  it("a good rate settles at the bottom", () => {
    const p = run(2.5, 0.3, "smooth");
    expect(status(p, "smooth")).toBe("settled");
    expect(loss(p[p.length - 1], "smooth")).toBeLessThan(0.001);
  });
  it("a tiny rate crawls", () => {
    expect(status(run(2.5, 0.01, "smooth"), "smooth")).toBe("moving");
  });
  it("too big a rate diverges", () => {
    expect(status(run(2.5, 1.2, "smooth"), "smooth")).toBe("diverged");
  });
  it("the bumpy curve can trap the ball in the higher valley", () => {
    const p = run(2.5, 0.1, "bumpy", 200);
    expect(p[p.length - 1]).toBeGreaterThan(1);
    expect(loss(p[p.length - 1], "bumpy")).toBeGreaterThan(loss(-0.61, "bumpy"));
  });
});
