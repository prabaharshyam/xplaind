import { describe, expect, it } from "vitest";
import { androidBrowserLink, inAppBrowser } from "./in-app";

const ANDROID = "Mozilla/5.0 (Linux; Android 15; SM-S921B Build/AP3A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/142.0.0.0 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22G86";

describe("AC-14: browsers inside other apps", () => {
  it("names the app", () => {
    expect(inAppBrowser(`${ANDROID} Instagram 410.0.0.0 Android`)).toEqual({ app: "Instagram", android: true });
    expect(inAppBrowser(`${IPHONE} Instagram 410.0.0.0`)).toEqual({ app: "Instagram", android: false });
    expect(inAppBrowser(`${IPHONE} [FBAN/FBIOS;FBAV/530.0]`)).toEqual({ app: "Facebook", android: false });
    expect(inAppBrowser(`${IPHONE} [LinkedInApp]/9.31`)).toEqual({ app: "LinkedIn", android: false });
    expect(inAppBrowser(ANDROID)).toEqual({ app: "this app", android: true });
  });
  it("leaves normal browsers alone", () => {
    expect(inAppBrowser(ANDROID.replace("; wv", "").replace("Version/4.0 ", ""))).toBeNull();
    expect(inAppBrowser(`${IPHONE.replace("Mobile/22G86", "Version/18.6 Mobile/22G86 Safari/604.1")}`)).toBeNull();
    expect(inAppBrowser("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/142.0.0.0 Safari/537.36")).toBeNull();
  });
  it("keeps the page and its query in the Android link", () => {
    expect(androidBrowserLink("xplaind.app", "/pricing?buy=pass_year")).toBe("intent://xplaind.app/pricing?buy=pass_year#Intent;scheme=https;action=android.intent.action.VIEW;end");
  });
});
