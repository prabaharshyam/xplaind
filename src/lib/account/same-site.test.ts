import { describe, expect, it } from "vitest";
import { isCrossSiteAuthPost } from "./same-site";

const from = (site?: string) => new Headers(site ? { "sec-fetch-site": site } : {});

describe("sign-in forms posted from another website (SC-8)", () => {
  it("refuses them", () => {
    for (const path of ["/auth/password", "/auth/email-link", "/auth/oauth", "/auth/set-password", "/auth/signout"]) expect(isCrossSiteAuthPost("POST", path, from("cross-site"))).toBe(true);
  });

  it("allows our own forms, and browsers that do not say", () => {
    for (const site of ["same-origin", "same-site", "none", undefined]) expect(isCrossSiteAuthPost("POST", "/auth/password", from(site))).toBe(false);
  });

  it("allows Google's own post, email links and payment webhooks", () => {
    expect(isCrossSiteAuthPost("POST", "/auth/google", from("cross-site"))).toBe(false);
    expect(isCrossSiteAuthPost("GET", "/auth/callback", from("cross-site"))).toBe(false);
    expect(isCrossSiteAuthPost("POST", "/api/billing/razorpay-webhook", from("cross-site"))).toBe(false);
  });
});
