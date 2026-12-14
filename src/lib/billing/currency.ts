// GL-2: the currency a request pays in, from the visitor's country. Vercel sets x-vercel-ip-country on every
// request; without it (local runs) the visitor counts as abroad. Node only: the browser never chooses its currency.
import { headers } from "next/headers";
import { type Currency, currencyFor, usdPricesOn } from "./plans";

export async function requestCurrency(): Promise<Currency> {
  const country = (await headers()).get("x-vercel-ip-country");
  return currencyFor(country, usdPricesOn());
}
