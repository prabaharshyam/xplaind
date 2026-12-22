import { describe, expect, it } from "vitest";
import { OFFER, countdown, offerCovers, offerPercentFor, offerRunning, offerStage, windowEndsAt, windowOpen } from "./offer";
import { readStart, signStart } from "./offer-cookie";
import { PLANS, money } from "./plans";
import { discountedPaise } from "./promo";

const start = Date.parse("2026-12-24T10:00:00+05:30");
const min = 60_000;

describe("PAY-20 Christmas & New Year offer", () => {
  it("halves the 6-month and 12-month passes to the owner's prices", () => {
    expect(money(discountedPaise(PLANS.pass_6month.paise, OFFER.percentOff), "INR")).toBe("₹1,197");
    expect(money(discountedPaise(PLANS.pass_year.paise, OFFER.percentOff), "INR")).toBe("₹2,394");
  });

  it("covers only the longer passes, in rupees", () => {
    expect(offerCovers("pass_6month", "INR")).toBe(true);
    expect(offerCovers("pass_year", "INR")).toBe(true);
    expect(offerCovers("pass_month", "INR")).toBe(false);
    expect(offerCovers("pass_year", "USD")).toBe(false);
  });

  it("gives each visitor exactly 30 minutes from their start, then ends for good", () => {
    expect(windowOpen(start, start)).toBe(true);
    expect(windowOpen(start, start + 29 * min)).toBe(true);
    expect(windowOpen(start, start + 30 * min)).toBe(false);
    expect(windowOpen(start, start + 3 * 60 * min)).toBe(false);
    expect(offerPercentFor("pass_year", "INR", start, start + 10 * min)).toBe(50);
    expect(offerPercentFor("pass_year", "INR", start, start + 31 * min)).toBe(0);
    expect(offerPercentFor("pass_year", "INR", null, start)).toBe(0);
  });

  it("promises the home page offer only to a new device, counts down a running window and then stays quiet (PAY-22)", () => {
    expect(offerStage(null, false, start)).toBe("new");
    expect(offerStage(null, true, start)).toBe("over");
    expect(offerStage(start + 30 * min, true, start + min)).toBe("live");
    expect(offerStage(start + 30 * min, false, start + 30 * min)).toBe("over");
    expect(offerStage(start + 90 * min, false, start)).toBe("over"); // not an end time the server gives
    expect(offerStage(null, false, OFFER.endsAt)).toBe("over");
  });

  it("never runs past the offer's end date, and a start in the future does not count", () => {
    const late = OFFER.endsAt - 10 * min;
    expect(windowEndsAt(late)).toBe(OFFER.endsAt);
    expect(windowOpen(late, OFFER.endsAt + 1)).toBe(false);
    expect(offerRunning(OFFER.endsAt)).toBe(false);
    expect(windowOpen(start + 10 * min, start)).toBe(false);
  });

  it("counts down in minutes and seconds", () => {
    expect(countdown(30 * min)).toBe("30:00");
    expect(countdown(29 * min + 41_000)).toBe("29:41");
    expect(countdown(-5)).toBe("0:00");
  });

  it("signs the start time so the browser cannot move it", () => {
    const env = { OFFER_SECRET: "test-secret" } as unknown as NodeJS.ProcessEnv;
    const value = signStart(start, env)!;
    expect(readStart(value, env)).toBe(start);
    const moved = value.replace(String(start), String(start + 60 * min));
    expect(readStart(moved, env)).toBeNull();
    expect(readStart(value, { OFFER_SECRET: "other" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(readStart(value.replace(OFFER.id, "oldsale"), env)).toBeNull();
    expect(signStart(start, {} as NodeJS.ProcessEnv)).toBeNull();
  });
});
