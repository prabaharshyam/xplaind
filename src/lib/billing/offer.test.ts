import { describe, expect, it } from "vitest";
import { FIRST_PASS_LINE, OFFER, offerCovers, offerPercentFor, offerRunning, passMinor } from "./offer";
import { PLANS, money } from "./plans";
import { discountedPaise } from "./promo";

const during = Date.parse("2026-12-28T10:00:00+05:30");
const after = OFFER.endsAt + 1000;

describe("PAY-30 introductory price", () => {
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

  it("is the same for everyone until the date shown, whether or not they have bought before", () => {
    expect(new Date(OFFER.endsAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" })).toBe(OFFER.endsLabel);
    for (const first of [true, false]) {
      expect(offerPercentFor("pass_year", "INR", during, first)).toBe(50);
      expect(offerPercentFor("pass_6month", "INR", OFFER.endsAt - 1, first)).toBe(50);
    }
    expect(offerPercentFor("pass_month", "INR", during, true)).toBe(0);
    expect(offerRunning(OFFER.endsAt)).toBe(false);
  });

  it("then takes 20% off 6 months and 25% off 12 on a first pass only, with no end date (PAY-27)", () => {
    expect(offerPercentFor("pass_6month", "INR", after, true)).toBe(20);
    expect(offerPercentFor("pass_year", "INR", after + 90 * 86_400_000, true)).toBe(25);
    expect(offerPercentFor("pass_year", "INR", after, false)).toBe(0);
    expect(offerPercentFor("pass_month", "INR", after, true)).toBe(0);
    expect(offerPercentFor("pass_year", "USD", after, true)).toBe(0);
    expect(money(passMinor("pass_6month", "INR", 20), "INR")).toBe("₹1,899");
    expect(money(passMinor("pass_year", "INR", 25), "INR")).toBe("₹3,591");
    expect(passMinor("pass_6month", "INR", 50)).toBe(119_700);
    expect(passMinor("pass_6month", "INR", 0)).toBe(239_400);
    expect(passMinor("pass_6month", "USD", 20)).toBe(3_920);
    expect(FIRST_PASS_LINE).toBe("20% off 6 months and 25% off 12 months");
  });
});
