import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ON_SALE_PLAN_IDS } from "@/lib/billing/plans";
import { allowPixel, arrive, fromMetaAd, metaEvent, metaVisitor, pixelEvent, pixelMode, pixelOn, pixelPage, refusePixel, safeAddress } from "./meta-pixel";

const AD = "?utm_source=instagram&utm_medium=paid&utm_campaign=newyear2027";

describe("who the Meta Pixel is for (AN-4)", () => {
  it("counts only our paid Facebook and Instagram links", () => {
    expect(fromMetaAd(AD)).toBe(true);
    expect(fromMetaAd("?utm_source=Facebook&utm_medium=CPC")).toBe(true);
    for (const s of ["fb", "ig"]) expect(fromMetaAd(`?utm_source=${s}&utm_medium=paid`)).toBe(true); // Meta fills in {{site_source_name}}.
    for (const s of ["", "?fbclid=abc", "?utm_source=instagram&utm_medium=social", "?utm_source=linkedin&utm_medium=paid"]) expect(fromMetaAd(s)).toBe(false);
  });

  it("tells people in India, asks in Europe and the UK, and skips everyone else", () => {
    for (const z of ["Asia/Kolkata", "Asia/Calcutta"]) expect(pixelMode(z)).toBe("notice");
    for (const z of ["Europe/London", "Europe/Paris", "Atlantic/Canary", "Asia/Nicosia"]) expect(pixelMode(z)).toBe("ask");
    for (const z of ["America/New_York", "Asia/Dubai", "UTC", ""]) expect(pixelMode(z)).toBe("none");
  });

  it("never counts a page whose address could hold something personal or typed", () => {
    expect(safeAddress("/roadmap/ai-engineer", AD)).toBe(true);
    expect(safeAddress("/pricing", "?buy=pass_year")).toBe(true);
    expect(safeAddress("/dashboard", "")).toBe(true); // Many new accounts land here, where the sign-up is counted.
    for (const [p, q] of [["/library/lessons", "?q=my+name"], ["/pricing/return", ""], ["/settings", ""], ["/auth/callback", ""], ["/u/asha", ""], ["/r/ABC", ""], ["/", "?token=x"]]) expect(safeAddress(p, q)).toBe(false);
  });

  it("sends only the three sales steps, and nothing about the learner", () => {
    expect(metaEvent("signup")).toEqual(["CompleteRegistration", { content_name: "free" }]);
    expect(metaEvent("checkout_start", { plan: "pass_month", currency: "INR", value: 399 })).toEqual(["InitiateCheckout", { value: 399, currency: "INR", content_name: "Pro 30 days" }]);
    expect(metaEvent("purchase", { plan: "pass_year", currency: "INR", value: 2027, email: "a@b.c" })).toEqual(["Purchase", { value: 2027, currency: "INR", content_name: "Pro 12 months" }]);
    for (const plan of ON_SALE_PLAN_IDS) expect(metaEvent("purchase", { plan })![1].content_name).toMatch(/^Pro \d/);
    for (const e of ["quiz_started", "stop_done", "interview_started"]) expect(metaEvent(e)).toBeNull();
  });
});

describe("the choice (AN-4)", () => {
  let store: Record<string, string>;
  let win: { fbq?: { queue: unknown[][] }; location: { search: string; pathname: string; hostname: string } };
  const visit = (zone: string, search: string, gpc = false) => {
    win.location.search = search;
    vi.stubGlobal("navigator", { globalPrivacyControl: gpc });
    vi.spyOn(Intl, "DateTimeFormat").mockReturnValue({ resolvedOptions: () => ({ timeZone: zone }) } as Intl.DateTimeFormat);
    return arrive();
  };
  const sent = () => (win.fbq?.queue ?? []).filter((q) => q[0] === "track").map((q) => q[1]);

  beforeEach(() => {
    store = {};
    win = { location: { search: "", pathname: `/p${Math.random()}`, hostname: "localhost" } };
    vi.stubGlobal("window", Object.assign(win, { localStorage: { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => void (store[k] = v) } }));
    vi.stubGlobal("document", { cookie: "", querySelector: () => null });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("does nothing for someone who found us on their own", () => {
    expect(visit("Asia/Kolkata", "")).toBe("none");
    pixelPage();
    pixelEvent("signup");
    expect(win.fbq).toBeUndefined();
    expect(store).toEqual({});
  });

  it("marks who has this notice, so Google's question is not shown as well (ADS-5)", () => {
    visit("Asia/Kolkata", "");
    expect(metaVisitor()).toBe(false);
    visit("Europe/Berlin", AD);
    expect(metaVisitor()).toBe(true);
    refusePixel();
    visit("Europe/Berlin", "");
    expect(metaVisitor()).toBe(true);
  });

  it("in India runs with the notice, and Turn off stops it for good", () => {
    expect(visit("Asia/Kolkata", AD)).toBe("notice");
    pixelPage();
    pixelEvent("signup");
    expect(sent()).toEqual(["PageView", "CompleteRegistration"]);
    refusePixel();
    pixelEvent("purchase", { value: 1, currency: "INR" });
    expect(sent()).toHaveLength(2);
    expect(visit("Asia/Kolkata", AD)).toBe("none");
    expect(pixelOn()).toBe(false);
  });

  it("sends an order once, with its number for Meta to match, even if it is reported again", () => {
    visit("Asia/Kolkata", AD);
    const sale = { plan: "pass_month", value: 399, currency: "INR" };
    pixelEvent("checkout_start", sale, "xp_order_1");
    for (const id of ["xp_order_1", "xp_order_1", "xp_order_2"]) pixelEvent("purchase", sale, id);
    const tracked = win.fbq!.queue.filter((q) => q[0] === "track");
    expect(tracked.map((q) => [q[1], q[3]])).toEqual([["InitiateCheckout", undefined], ["Purchase", { eventID: "xp_order_1" }], ["Purchase", { eventID: "xp_order_2" }]]);
    expect(pixelOn()).toBe(true); // Remembering the order keeps the choice and its 7 days.
  });

  it("in Europe loads and stores nothing before a yes", () => {
    expect(visit("Europe/Berlin", AD)).toBe("ask");
    pixelPage();
    expect(win.fbq).toBeUndefined();
    expect(store).toEqual({});
    allowPixel();
    expect(sent()).toEqual(["PageView"]);
    expect(visit("Europe/Berlin", AD)).toBe("none");
  });

  it("tells everyone who agreed to the earlier words once more, and asks again in Europe", () => {
    const KEY = "xp-meta-pixel";
    const before = JSON.stringify({ on: true, seen: true, until: Date.now() + 86_400_000 }); // Saved before the words changed.

    store = { [KEY]: before };
    expect(visit("Asia/Kolkata", "")).toBe("notice"); // On any page, not only from an ad.
    expect(pixelOn()).toBe(true);
    allowPixel();
    expect(visit("Asia/Kolkata", "")).toBe("none");
    expect(visit("Asia/Kolkata", AD)).toBe("none");

    store = { [KEY]: before };
    expect(visit("Europe/Berlin", "")).toBe("ask");
    expect(pixelOn()).toBe(false); // The old yes was not to this.
    allowPixel();
    expect(pixelOn()).toBe(true);
    expect(visit("Europe/Berlin", "")).toBe("none");

    store = { [KEY]: JSON.stringify({ on: true, seen: true, until: Date.now() - 1 }) };
    expect(visit("Asia/Kolkata", "")).toBe("none"); // Its 7 days are over.
    store = { [KEY]: JSON.stringify({ on: false }) };
    expect(visit("Asia/Kolkata", AD)).toBe("none"); // A no stays a no.
  });

  it("obeys the browser's own privacy signal, and ends 7 days after the ad", () => {
    expect(visit("Asia/Kolkata", AD, true)).toBe("none");
    expect(store).toEqual({});
    visit("Asia/Kolkata", AD);
    expect(pixelOn()).toBe(true);
    vi.useFakeTimers({ now: Date.now() + 8 * 86_400_000 });
    expect(pixelOn()).toBe(false);
  });
});
