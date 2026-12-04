import { loadFont as loadLocal } from "@remotion/fonts";
import { staticFile } from "remotion";

/**
 * Xplaind brand (docs/brand.md, BR-10): deep teal-black page, sea glass for links and focus,
 * brass only for what a learner earns. Here: sea glass is the working accent, brass marks the
 * payoff (the number that matters, the end card's handle).
 */
export const C = {
  bg: "#071A1D",
  bg2: "#0A2E33",
  panel: "#0D2A2F",
  line: "#173A40",
  lineStrong: "#24515A",
  text: "#E6EFED",
  muted: "#8FAAA6",
  accent: "#7FD1C7",
  accentInk: "#06201F",
  teal: "#0E4A50",
  brass: "#D9B26A",
  red: "#F2777A",
  amber: "#F2C14E",
};

export const HANDLE = "@xplaind.in";
export const SITE = "xplaind.in";

export const W = 1080;
export const H = 1920;
export const FPS = 30;

// Fonts are bundled in public/ (all SIL Open Font License 1.1), so renders never depend on the network.
loadLocal({ family: "Bricolage Grotesque", url: staticFile("BricolageGrotesque-Variable.woff2"), weight: "200 800" });
loadLocal({ family: "Geist", url: staticFile("Geist-Variable.woff2"), weight: "100 900" });
loadLocal({ family: "Geist Mono", url: staticFile("GeistMono-Variable.woff2"), weight: "100 900" });

export const F = {
  display: "'Bricolage Grotesque', 'Arial Black', sans-serif",
  body: "Geist, sans-serif",
  mono: "'Geist Mono', monospace",
};

/** Display type: Bricolage Grotesque, heavy, tight. `stretch` is kept for call compatibility (the face has no width axis). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const display = (size: number, stretch = 100): React.CSSProperties => ({
  fontFamily: F.display,
  fontWeight: 800,
  fontSize: size,
  lineHeight: 0.98,
  letterSpacing: "-0.03em",
});

/** Small labels: Geist Mono, sentence case (brand: small labels are never capitals). */
export const label = (size = 24): React.CSSProperties => ({
  fontFamily: F.mono,
  fontWeight: 500,
  fontSize: size,
  letterSpacing: "0.02em",
});
