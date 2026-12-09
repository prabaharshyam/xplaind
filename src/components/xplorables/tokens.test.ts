import { describe, expect, it } from "vitest";
import { estimateTokens } from "./tokens";

const EN = "Please send me the invoice for last month.";
const HI = "कृपया मुझे पिछले महीने का बिल भेज दीजिए।";
const TA = "தயவுசெய்து கடந்த மாதத்துக்கான பில்லை எனக்கு அனுப்புங்கள்.";

describe("estimateTokens", () => {
  it("keeps common words whole with their leading space and splits rare ones", () => {
    expect(estimateTokens(EN)).toEqual(["Please", " send", " me", " the", " invo", "ice", " for", " last", " month", "."]);
  });

  it("gives back the original text when joined", () => {
    for (const t of [EN, HI, TA, "Hello,  world 2026!"]) expect(estimateTokens(t).join("")).toBe(t);
  });

  it("needs more tokens for Hindi and Tamil than for English", () => {
    const en = estimateTokens(EN).length;
    expect(estimateTokens(HI).length).toBeGreaterThan(en);
    expect(estimateTokens(TA).length).toBeGreaterThan(en);
  });

  it("returns nothing for empty or blank text", () => {
    expect(estimateTokens("")).toEqual([]);
    expect(estimateTokens("   ")).toEqual([]);
  });
});
