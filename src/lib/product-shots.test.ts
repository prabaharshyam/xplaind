import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PRODUCT_SHOTS } from "./product-shots";

// AQ-2: every home page screenshot exists in public/product, light and dark, and stays small enough to load fast.
describe("product screenshots", () => {
  for (const [name, shot] of Object.entries(PRODUCT_SHOTS)) {
    for (const file of [shot.light, shot.dark]) {
      it(`${name}: ${file} exists and is 200 KB or less`, () => {
        const abs = path.join(process.cwd(), "public", file);
        expect(fs.existsSync(abs)).toBe(true);
        expect(fs.statSync(abs).size).toBeLessThanOrEqual(200 * 1024);
      });
    }
    it(`${name} has a size and an alt text`, () => {
      expect(shot.width).toBeGreaterThan(0);
      expect(shot.height).toBeGreaterThan(0);
      expect(shot.alt.length).toBeGreaterThan(20);
    });
  }
});
