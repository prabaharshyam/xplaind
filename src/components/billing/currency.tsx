"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Currency } from "@/lib/billing/plans";

// GL-2: the visitor's currency lives on <html data-cur>: set before paint from the time zone (CURRENCY_SCRIPT),
// then corrected from the visitor's country by CurrencySync. Prices on the page switch with it through CSS
// (DualPrice); client components read it with useCurrency.

const read = (): Currency => (document.documentElement.dataset.cur === "USD" ? "USD" : "INR");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-cur"] });
  return () => observer.disconnect();
}

/** The currency this visitor sees and pays in. Rupees on the server, until the browser knows. */
export const useCurrency = (): Currency => useSyncExternalStore(subscribe, read, () => "INR");

/** Asks the server, which knows the visitor's country, and settles <html data-cur>. */
export function CurrencySync() {
  useEffect(() => {
    void fetch("/api/billing/currency")
      .then((r) => (r.ok ? (r.json() as Promise<{ currency?: string }>) : null))
      .then((b) => {
        if (b?.currency === "USD") document.documentElement.dataset.cur = "USD";
        else if (b?.currency === "INR") delete document.documentElement.dataset.cur;
      })
      .catch(() => undefined);
  }, []);
  return null;
}
