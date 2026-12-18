import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ZARINA_STATUS, ZarinaOrb, ZarinaPlate, type ZarinaState } from "./zarina";

// AQ-1: Zarina is an orb, never a letter, and every movement stops when the learner asks for less motion.
const STATES: ZarinaState[] = ["idle", "speaking", "listening", "thinking"];
const text = (html: string) => html.replace(/<[^>]*>/g, "").trim();
const classes = (html: string) => [...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/));

describe("ZarinaOrb", () => {
  for (const state of STATES) {
    it(`is hidden from screen readers and shows no letter while ${state}`, () => {
      const html = renderToStaticMarkup(createElement(ZarinaOrb, { size: "xl", state }));
      expect(html).toMatch(/^<span[^>]*aria-hidden="true"/);
      expect(text(html)).toBe("");
    });

    it(`keeps every animation behind motion-safe while ${state}`, () => {
      const html = renderToStaticMarkup(createElement(ZarinaOrb, { size: "lg", state }));
      const moving = classes(html).filter((c) => /animate-|scale-\[|transition/.test(c));
      for (const c of moving) expect(c.startsWith("motion-safe:")).toBe(true);
    });
  }

  it("follows the microphone level only under motion-safe", () => {
    const html = renderToStaticMarkup(createElement(ZarinaOrb, { state: "listening", level: 0.5 }));
    expect(html).toContain("--xp-level:0.5");
    expect(classes(html).some((c) => c.startsWith("motion-safe:scale-["))).toBe(true);
  });
});

describe("ZarinaPlate", () => {
  it("names Zarina and her status in words", () => {
    const html = renderToStaticMarkup(createElement(ZarinaPlate, { state: "speaking", status: ZARINA_STATUS.speaking }));
    expect(text(html)).toContain("Zarina");
    expect(text(html)).toContain("Speaking");
  });
});
