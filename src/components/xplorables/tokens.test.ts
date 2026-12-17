import { describe, expect, it } from "vitest";
import { estimateTokens, exactPieces } from "./tokens";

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

describe("exactPieces (XP-2)", () => {
  it("joins tokens that hold only part of a character and counts them", () => {
    // A stand-in decoder: ids 1 and 2 are halves of one character, 3 is a whole word.
    const decode = (ids: number[]) => (ids.join(",") === "1" ? "\uFFFD" : ids.join(",") === "1,2" ? "न" : ids.includes(3) ? " hi" : "?");
    expect(exactPieces([1, 2, 3], decode)).toEqual([
      { text: "न", tokens: 2 },
      { text: " hi", tokens: 1 },
    ]);
  });

  it("matches the real o200k_base tokenizer on the three sample sentences", async () => {
    const { encode, decode } = await import("gpt-tokenizer/encoding/o200k_base");
    for (const t of [EN, HI, TA]) {
      const pieces = exactPieces(encode(t), decode);
      expect(pieces.map((p) => p.text).join("")).toBe(t);
      expect(pieces.reduce((n, p) => n + p.tokens, 0)).toBe(encode(t).length);
    }
    expect(encode(EN).length).toBeLessThan(encode(HI).length);
    expect(encode(HI).length).toBeLessThan(encode(TA).length);
  });
});
