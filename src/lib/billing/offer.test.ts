import { describe, expect, it } from "vitest";
import { OFFER, OFFER_PLANS, offerPaise, offerPercentFor, passMinor } from "./offer";
import { PLANS, money } from "./plans";

describe("the standing 2027 offer (PAY-30)", () => {
  it("is the owner's price: 27% off 6 months, 12 months for ₹2,027, 30 days unchanged", () => {
    expect(money(offerPaise("pass_6month"), "INR")).toBe("₹1,747");
    expect(money(offerPaise("pass_year"), "INR")).toBe("₹2,027");
    expect(money(offerPaise("pass_month"), "INR")).toBe("₹399");
  });

  it("never claims a bigger saving than the real one", () => {
    for (const id of OFFER_PLANS) {
      const real = (1 - offerPaise(id) / PLANS[id].paise) * 100;
      expect(OFFER.percentOff[id]!, id).toBeLessThanOrEqual(real);
      expect(real - OFFER.percentOff[id]!, id).toBeLessThan(1);
    }
  });

  it("leaves dollar prices alone", () => {
    expect(offerPercentFor("pass_year", "USD")).toBe(0);
    expect(passMinor("pass_year", "USD", offerPercentFor("pass_year", "USD"))).toBe(PLANS.pass_year.cents);
  });

  it("still knows the prices of orders started under the earlier offers", () => {
    expect(passMinor("pass_6month", "INR", 20)).toBe(189_900);
    expect(passMinor("pass_6month", "INR", 50)).toBe(119_700);
    expect(passMinor("pass_year", "INR", 25)).toBe(359_100);
    expect(passMinor("pass_year", "INR", 50)).toBe(239_400);
  });
});
