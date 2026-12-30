// ADS-5: tells Meta about a verified sale from our server too, because ad blockers and iPhones drop many browser events.
// Sent only for a buyer who allowed ad tracking: the pixel's own cookie (_fbp) exists only after a yes and goes when the
// yes is taken back. The order number is the event id on both sides, so Meta counts the sale once. No name, email or phone.
// ponytail: a sale confirmed only by Razorpay's webhook (the buyer closed the tab) is not sent; it would need the cookie kept with the order.
import type { SupabaseClient } from "@supabase/supabase-js";
import { adTagIds } from "@/lib/ads";
import { siteUrl } from "@/lib/site";

const API = "https://graph.facebook.com/v27.0";

export type MetaVisitor = { fbp: string; fbc: string | null; ip: string | null; userAgent: string | null };

/** The buyer's side of the event, or null when they have not allowed ad tracking. */
export function metaVisitor(request: Request): MetaVisitor | null {
  const cookie = (name: string) => request.headers.get("cookie")?.match(new RegExp(`(?:^|; )${name}=([\\w.-]{1,500})`))?.[1] ?? null;
  const fbp = cookie("_fbp");
  if (!fbp) return null;
  return { fbp, fbc: cookie("_fbc"), ip: request.headers.get("x-forwarded-for")?.split(",")[0].trim() || null, userAgent: request.headers.get("user-agent") };
}

export function purchaseEvent(order: { id: string; amount_paise: number; currency: string | null }, v: MetaVisitor, now: number) {
  return {
    event_name: "Purchase",
    event_time: Math.floor(now / 1000),
    event_id: order.id,
    action_source: "website",
    event_source_url: `${siteUrl()}/pricing`,
    user_data: { fbp: v.fbp, ...(v.fbc ? { fbc: v.fbc } : {}), ...(v.ip ? { client_ip_address: v.ip } : {}), ...(v.userAgent ? { client_user_agent: v.userAgent } : {}) },
    custom_data: { currency: order.currency ?? "INR", value: order.amount_paise / 100 },
  };
}

/** Never throws: telling Meta must not touch the sale. */
export async function sendMetaPurchase(admin: SupabaseClient, orderId: string, visitor: MetaVisitor | null): Promise<void> {
  const { meta } = adTagIds();
  const token = process.env.META_CAPI_TOKEN?.trim();
  if (!meta || !token || !visitor) return;
  try {
    const { data } = await admin.from("payments").select("amount_paise, currency, environment").eq("order_id", orderId).eq("status", "paid").maybeSingle();
    if (!data || data.environment !== "production" || !(data.amount_paise > 0)) return;
    const res = await fetch(`${API}/${meta}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ data: [purchaseEvent({ id: orderId, amount_paise: data.amount_paise, currency: data.currency }, visitor, Date.now())] }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) console.error(`Meta purchase event refused: ${res.status}`);
  } catch (e) {
    console.error(`Meta purchase event failed: ${e instanceof Error ? e.name : "unknown"}`);
  }
}
