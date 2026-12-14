// GL-2: which currency this visitor sees and pays in, for the pricing page. The page itself is static; this
// answers per visitor from the host's country header. The browser keeps the answer for a day.
import { json } from "@/lib/account/http";
import { requestCurrency } from "@/lib/billing/currency";

export async function GET() {
  const res = json({ currency: await requestCurrency() });
  res.headers.set("Cache-Control", "private, max-age=86400");
  return res;
}
