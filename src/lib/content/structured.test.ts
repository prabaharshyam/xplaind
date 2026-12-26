import { describe, expect, it } from "vitest";
import { getExplainerVideo, getStops } from "./index";
import { lessonGraph, videoNode } from "./structured";

type Node = Record<string, unknown>;
const graphOf = (g: Record<string, unknown>) => g["@graph"] as Node[];

describe("lesson structured data (SE-9): explainer videos for Google video results", () => {
  it("adds a VideoObject with every field Google requires to each lesson that has an explainer", () => {
    let withVideo = 0;
    for (const stop of getStops()) {
      const video = getExplainerVideo(stop.id);
      if (!video?.poster) continue;
      withVideo++;
      const nodes = graphOf(lessonGraph(stop, [], video));
      const v = nodes.find((n) => n["@type"] === "VideoObject");
      expect(v, stop.id).toBeDefined();
      expect(v!.name, stop.id).toBeTruthy();
      expect(v!.description, stop.id).toBeTruthy();
      expect(v!.thumbnailUrl, stop.id).toEqual([video.poster]);
      expect(v!.uploadDate, stop.id).toBe(`${video.date}T00:00:00+05:30`);
      expect(Date.parse(v!.uploadDate as string), stop.id).not.toBeNaN();
      expect(v!.contentUrl, stop.id).toBe(video.url);
      // The lesson points at its video.
      expect(nodes.find((n) => n["@type"] === "LearningResource")!.video, stop.id).toEqual({ "@id": v!["@id"] });
    }
    expect(withVideo).toBeGreaterThan(0);
  });

  it("writes the duration as ISO 8601 and skips a video without a thumbnail", () => {
    const base = { url: "https://x.test/a.mp4", title: "T", summary: "S", date: "2026-12-09" };
    expect(videoNode({ ...base, poster: "https://x.test/a.jpg", seconds: 229 }, "https://x.test/stop/a")!.duration).toBe("PT3M49S");
    expect(videoNode(base, "https://x.test/stop/a")).toBeNull();
  });

  it("leaves lessons without a video unchanged", () => {
    const stop = getStops()[0];
    expect(graphOf(lessonGraph(stop, [])).some((n) => n["@type"] === "VideoObject")).toBe(false);
  });

  it("marks a Pro lesson as paid content and keeps its flashcard answers out of the page (PAY-23)", () => {
    const stop = getStops().find((s) => s.flashcards.length > 0)!;
    const free = graphOf(lessonGraph(stop, []));
    expect(free.some((n) => n["@type"] === "FAQPage")).toBe(true);
    expect(free[0]).not.toHaveProperty("isAccessibleForFree");
    const pro = graphOf(lessonGraph(stop, [], null, true));
    expect(pro[0]).toMatchObject({ isAccessibleForFree: false, hasPart: { isAccessibleForFree: false, cssSelector: ".xp-paywall" } });
    expect(pro.some((n) => n["@type"] === "FAQPage")).toBe(false);
    expect(JSON.stringify(pro)).not.toContain(stop.flashcards[0].a.slice(0, 40));
  });
});
