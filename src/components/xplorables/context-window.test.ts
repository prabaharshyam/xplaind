import { describe, expect, it } from "vitest";
import { fitWindow } from "./context-window";

describe("fitWindow", () => {
  it("keeps everything when it fits", () => {
    const f = fitWindow(8000, 800, 2000, 1000, [400, 1200]);
    expect(f.kept).toEqual([true, true]);
    expect(f.used).toBe(4400);
    expect(f.replyRoom).toBe(3600);
  });
  it("drops the oldest chat turns first", () => {
    const f = fitWindow(8000, 800, 2000, 1000, [2000, 1500, 1200, 600]);
    expect(f.kept).toEqual([false, true, true, true]);
    expect(f.dropped).toBe(1);
    expect(f.replyRoom).toBeGreaterThanOrEqual(1000);
  });
  it("flags when fixed parts alone overflow", () => {
    const f = fitWindow(8000, 1000, 7000, 1000, [400]);
    expect(f.tooBig).toBe(true);
    expect(f.kept).toEqual([false]);
    expect(f.replyRoom).toBe(0);
  });
});
