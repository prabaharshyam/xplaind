import type { SupabaseClient } from "@supabase/supabase-js";
import { afterEach, describe, expect, it, vi } from "vitest";
import { metaVisitor, purchaseEvent, sendMetaPurchase } from "./meta-purchase";

const request = (cookie: string) => new Request("https://xplaind.app/api/billing/verify-payment", { headers: { cookie, "user-agent": "UA", "x-forwarded-for": "203.0.113.5, 10.0.0.1" } });
const admin = (row: object | null) => {
  const q = { select: () => q, eq: () => q, maybeSingle: async () => ({ data: row }) };
  return { from: () => q } as unknown as SupabaseClient;
};
const paid = { amount_paise: 202700, currency: "INR", environment: "production" };
const visitor = { fbp: "fb.1.2.3", fbc: null, ip: null, userAgent: null };

describe("the sale reported to Meta from the server (ADS-5)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("knows a buyer who allowed ad tracking by the pixel's own cookie", () => {
    expect(metaVisitor(request("xp_seen=1"))).toBeNull();
    expect(metaVisitor(request("xp_seen=1; _fbp=fb.1.2.3; _fbc=fb.1.9.click"))).toEqual({ fbp: "fb.1.2.3", fbc: "fb.1.9.click", ip: "203.0.113.5", userAgent: "UA" });
  });

  it("carries the order number and what was paid, and nothing about the person", () => {
    const e = purchaseEvent({ id: "xp_1", ...paid }, visitor, 1_800_000_000_500);
    expect(e).toMatchObject({ event_name: "Purchase", event_id: "xp_1", event_time: 1_800_000_000, custom_data: { currency: "INR", value: 2027 }, user_data: { fbp: "fb.1.2.3" } });
    expect(Object.keys(e.user_data)).toEqual(["fbp"]);
  });

  it("sends once set up, for a real paid order and a buyer who said yes, and never breaks the sale", async () => {
    const send = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", send);
    await sendMetaPurchase(admin(paid), "xp_1", visitor);
    expect(send).not.toHaveBeenCalled(); // no ids set
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "123456789012345");
    vi.stubEnv("META_CAPI_TOKEN", "t");
    await sendMetaPurchase(admin(paid), "xp_1", null);
    await sendMetaPurchase(admin({ ...paid, environment: "sandbox" }), "xp_1", visitor);
    await sendMetaPurchase(admin({ ...paid, amount_paise: 0 }), "xp_1", visitor);
    await sendMetaPurchase(admin(null), "xp_1", visitor);
    expect(send).not.toHaveBeenCalled();
    await sendMetaPurchase(admin(paid), "xp_1", visitor);
    expect(send).toHaveBeenCalledOnce();
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("down"))));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await expect(sendMetaPurchase(admin(paid), "xp_1", visitor)).resolves.toBeUndefined();
  });
});
