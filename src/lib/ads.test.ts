import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adNetworks, adPageUrl, adTagIds, adTagsOn, metaEvent } from "./ads";

const META = "123456789012345";

describe("ad tag settings (ADS-5)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is off with nothing set, and with a value in the wrong shape", () => {
    expect(adTagsOn()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "<script>");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "G-ABC123");
    expect(adTagsOn()).toBe(false);
  });

  it("reads each network on its own", () => {
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", ` ${META} `);
    expect(adTagIds().meta).toBe(META);
    expect(adNetworks()).toBe("Meta (Facebook and Instagram)");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "AW-123456789");
    expect(adNetworks()).toBe("Meta (Facebook and Instagram) and Google");
  });

  it("keeps only the ad's own tags of an address", () => {
    expect(adPageUrl("https://xplaind.app/signin?next=/x&token=secret&utm_source=ig&gclid=abc&email=a%40b.com#frag")).toBe("https://xplaind.app/signin?utm_source=ig&gclid=abc");
    expect(adPageUrl("https://xplaind.app/pricing?buy=pass_year")).toBe("https://xplaind.app/pricing");
  });

  it("names only the steps the ad networks are told about", () => {
    expect(metaEvent("purchase")).toEqual({ name: "Purchase", standard: true });
    expect(metaEvent("stop_done")).toBeNull();
  });
});

describe("the tags in the browser (ADS-5)", () => {
  let store: Map<string, string>;
  let scripts: string[];
  let cookies: string[];
  const reload = vi.fn();
  const win = () => globalThis as unknown as { fbq?: { queue: unknown[][] }; dataLayer?: ArrayLike<unknown>[] };

  beforeEach(() => {
    vi.resetModules();
    store = new Map();
    scripts = [];
    cookies = [];
    reload.mockClear();
    vi.stubGlobal("window", globalThis);
    vi.stubGlobal("localStorage", { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) });
    vi.stubGlobal("location", { href: "https://xplaind.app/pricing?utm_source=ig", pathname: "/pricing", hostname: "xplaind.app", reload });
    vi.stubGlobal("document", {
      get cookie() {
        return "_fbp=fb.1.2.3; xp_seen=1; _gcl_au=1";
      },
      set cookie(v: string) {
        cookies.push(v);
      },
      createElement: () => ({}),
      head: { appendChild: (s: { src: string }) => scripts.push(s.src) },
    });
    vi.stubGlobal("fbq", undefined);
    vi.stubGlobal("dataLayer", undefined);
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", META);
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "AW-123456789");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL", "abcDEF_123");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("loads nothing before a yes, nor after a no", async () => {
    const ads = await import("./browser/ad-tags");
    ads.adPageView();
    ads.adEvent("purchase", { value: 399, currency: "INR" }, "xp_1");
    expect(scripts).toEqual([]);
    ads.setAdsChoice("no");
    ads.adPageView();
    expect(scripts).toEqual([]);
    expect(win().fbq).toBeUndefined();
    expect(reload).not.toHaveBeenCalled();
  });

  it("after a yes, loads each tag once, counts one view for each page and sends a sale with its order number", async () => {
    const ads = await import("./browser/ad-tags");
    ads.setAdsChoice("yes");
    ads.adPageView();
    ads.adEvent("purchase", { plan: "pass_year", value: 2027, currency: "INR" }, "xp_1");
    ads.adEvent("stop_done", { stop_id: "rag" });
    expect(scripts).toEqual(["https://connect.facebook.net/en_US/fbevents.js", "https://www.googletagmanager.com/gtag/js?id=AW-123456789"]);
    const calls = win().fbq!.queue;
    expect(calls.filter((c) => c[1] === "PageView")).toHaveLength(1);
    expect(calls[0]).toEqual(["set", "autoConfig", false, META]);
    expect(calls.at(-1)).toEqual(["track", "Purchase", { value: 2027, currency: "INR" }, { eventID: "xp_1" }]);
    const google = win().dataLayer!.map((a) => Array.from(a));
    expect(google).toContainEqual(["event", "conversion", { send_to: "AW-123456789/abcDEF_123", value: 2027, currency: "INR", transaction_id: "xp_1" }]);
    expect(google).toContainEqual(["config", "AW-123456789", { page_location: "https://xplaind.app/pricing?utm_source=ig" }]);
    expect(JSON.stringify(calls)).not.toContain("pass_year");
  });

  it("taking the yes back removes the ad cookies only and starts the page again without the tags", async () => {
    const ads = await import("./browser/ad-tags");
    ads.setAdsChoice("yes");
    ads.setAdsChoice("no");
    expect(cookies.some((c) => c.startsWith("_fbp=; path=/; max-age=0"))).toBe(true);
    expect(cookies.some((c) => c.startsWith("_gcl_au=;"))).toBe(true);
    expect(cookies.some((c) => c.startsWith("xp_seen"))).toBe(false);
    expect(reload).toHaveBeenCalledOnce();
  });

  it("treats a browser with no storage as a no", async () => {
    vi.stubGlobal("localStorage", {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => undefined,
    });
    const ads = await import("./browser/ad-tags");
    expect(ads.adsChoice()).toBe("no");
  });
});
