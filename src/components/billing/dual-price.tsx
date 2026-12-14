import { usdPricesOn } from "@/lib/billing/plans";

/**
 * GL-2: one price, or one line, in both currencies. Both are in the page; globals.css shows the one that matches
 * <html data-cur>, so static pages need no per-visitor render. With US dollar prices off, only rupees are sent.
 */
export function DualPrice({ inr, usd }: { inr: React.ReactNode; usd: React.ReactNode }) {
  if (!usdPricesOn()) return <>{inr}</>;
  return (
    <>
      <span className="cur-inr">{inr}</span>
      <span className="cur-usd">{usd}</span>
    </>
  );
}
