import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { adPageUrl, adTagIds, adTagsOn } from "./ads";

describe("ad tag settings (ADS-5)", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is off with nothing set, and with a value in the wrong shape", () => {
    expect(adTagsOn()).toBe(false);
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "G-ABC123");
    expect(adTagsOn()).toBe(false);
  });

  it("reads the id, spaces and all", () => {
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", " AW-123456789 ");
    expect(adTagIds().google).toBe("AW-123456789");
    expect(adTagsOn()).toBe(true);
  });

  it("keeps only the ad's own tags of an address", () => {
    expect(adPageUrl("https://xplaind.app/signin?next=/x&token=secret&utm_source=ig&gclid=abc&email=a%40b.com#frag")).toBe("https://xplaind.app/signin?utm_source=ig&gclid=abc");
    expect(adPageUrl("https://xplaind.app/pricing?buy=pass_year")).toBe("https://xplaind.app/pricing");
  });
});

describe("the tag in the browser (ADS-5)", () => {
  let store: Map<string, string>;
  let scripts: string[];
  let cookies: string[];
  const reload = vi.fn();
  const win = () => globalThis as unknown as { dataLayer?: ArrayLike<unknown>[] };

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
    vi.stubGlobal("dataLayer", undefined);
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
    expect(win().dataLayer).toBeUndefined();
    expect(reload).not.toHaveBeenCalled();
  });

  it("after a yes, loads the tag once, counts one view for each page and sends a sale with its order number", async () => {
    const ads = await import("./browser/ad-tags");
    ads.setAdsChoice("yes");
    ads.adPageView();
    ads.adEvent("purchase", { plan: "pass_year", value: 2027, currency: "INR" }, "xp_1");
    ads.adEvent("stop_done", { stop_id: "rag" });
    expect(scripts).toEqual(["https://www.googletagmanager.com/gtag/js?id=AW-123456789"]);
    const google = win().dataLayer!.map((a) => Array.from(a));
    expect(google).toContainEqual(["event", "conversion", { send_to: "AW-123456789/abcDEF_123", value: 2027, currency: "INR", transaction_id: "xp_1" }]);
    expect(google).toContainEqual(["config", "AW-123456789", { page_location: "https://xplaind.app/pricing?utm_source=ig" }]);
    expect(google.filter((c) => c[0] === "config")).toHaveLength(1);
    expect(JSON.stringify(google)).not.toContain("pass_year");
  });

  it("taking the yes back removes Google's cookies only and starts the page again without the tag", async () => {
    const ads = await import("./browser/ad-tags");
    ads.setAdsChoice("yes");
    ads.setAdsChoice("no");
    expect(cookies.some((c) => c.startsWith("_fbp"))).toBe(false); // Meta's are AN-4's to clear.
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
