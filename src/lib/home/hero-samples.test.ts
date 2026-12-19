import { describe, expect, it } from "vitest";
import { heroSamples } from "./hero-samples";
import { getStop, getTranslation } from "@/lib/content";

describe("the hero's lesson sample (AQ-6)", () => {
  it("returns only the languages that have a translation, English first", () => {
    const got = heroSamples("what-is-ai", "AI is software.", (lang) => ({ ta: "தமிழ் பதில்", hinglish: "  " })[lang as "ta" | "hinglish"]);
    expect(got.map((s) => s.id)).toEqual(["en", "ta"]);
    expect(got[1]).toEqual({ id: "ta", label: "தமிழ்", htmlLang: "ta", text: "தமிழ் பதில்", href: "/stop/what-is-ai/ta" });
  });

  it("finds all five languages for the first lesson in the real content", () => {
    const got = heroSamples("what-is-ai", getStop("what-is-ai")!.answer, (lang) => getTranslation("what-is-ai", lang)?.answer);
    expect(got.map((s) => s.htmlLang)).toEqual(["en", "ta", "hi", "ta-Latn", "hi-Latn"]);
    expect(new Set(got.map((s) => s.text)).size).toBe(5); // a real translation in each, not the English again
  });
});
