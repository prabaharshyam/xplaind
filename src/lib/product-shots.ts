// AQ-2: the home page's real product screenshots (public/product/, written by `npm run shots`). Pages read the
// sizes from here, so they never hard-code them; when a shot is taken again, copy the sizes the script prints.

export type ShotName = "roadmap" | "lesson" | "lesson-phone" | "report" | "report-phone" | "call";

export type ProductShot = {
  light: string;
  dark: string;
  /** The picture's size in pixels (taken at 2x, so twice its CSS size on the page it came from). */
  width: number;
  height: number;
  alt: string;
  /** The address the picture shows, for the desktop frame's bar. */
  path: string;
};

const files = (name: ShotName) => ({ light: `/product/${name}-light.webp`, dark: `/product/${name}-dark.webp` });

export const PRODUCT_SHOTS: Record<ShotName, ProductShot> = {
  roadmap: {
    ...files("roadmap"),
    width: 1400,
    height: 837,
    alt: "The Generative AI & LLM Engineer roadmap, with its first two stages and topics in order",
    path: "xplaind.app/roadmap/genai-engineer",
  },
  lesson: {
    ...files("lesson"),
    width: 1400,
    height: 875,
    alt: "A lesson on a laptop: the lesson's title, the explainer video and the quick answer",
    path: "xplaind.app/stop/what-is-ai",
  },
  "lesson-phone": {
    ...files("lesson-phone"),
    width: 780,
    height: 1688,
    alt: "A lesson on a phone: the explainer video, the quick answer and the first part",
    path: "xplaind.app/stop/what-is-ai",
  },
  report: {
    ...files("report"),
    width: 1400,
    height: 1560,
    alt: "A sample interview report: score 72 out of 100, verdict Hire, and five skill scores",
    path: "xplaind.app/interview/sample-report",
  },
  "report-phone": {
    ...files("report-phone"),
    width: 780,
    height: 1688,
    alt: "A sample interview report on a phone",
    path: "xplaind.app/interview/sample-report",
  },
  call: {
    ...files("call"),
    width: 780,
    height: 1688,
    alt: "An AI mock interview on a phone, with Zarina asking the first question",
    path: "xplaind.app/interview/simulator",
  },
};
