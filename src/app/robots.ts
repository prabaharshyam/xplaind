import type { MetadataRoute } from "next";
import { AI_CRAWLERS, allowIndexing } from "@/lib/indexing";
import { siteUrl } from "@/lib/site";

// Personal pages, sign-in and redirects add nothing to search results.

/**
 * CO-4 (2026-12-19, owner: "cant we prevent these kinda things happening?"): crawlers that cost hosting money and send
 * no learners. On 18 Dec GoogleOther (Google's research crawler, not Search) made 21,501 of 69,000 requests and most of
 * that day's US$2.20 of Fast Origin Transfer; AhrefsBot (an SEO tool's crawler) made 2,688. Googlebot, Bingbot and the
 * AI answer crawlers stay allowed, so the site still shows up in search and AI answers.
 * CO-7 (2026-12-28): three more SEO tools' crawlers, Majestic (MJ12bot), Semrush and SE Ranking.
 */
const BLOCKED_CRAWLERS = ["GoogleOther", "AhrefsBot", "MJ12bot", "SemrushBot", "SERankingBacklinksBot"] as const;
/**
 * SE-22 (2026-12-31): "?_rsc=" addresses are Next.js's own page data for clicks inside the site, never a page. Search
 * Console showed most of Google's requests to xplaind.app going to files like these and few to pages, while the main
 * roadmaps had not been read once. The pages arrive as full HTML, so a crawler loses nothing by skipping them.
 */
const PRIVATE = ["/go/", "/result", "/api/", "/dashboard", "/settings", "/signin", "/auth/", "/card/", "/*?_rsc=", "/*&_rsc="];

export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: [...AI_CRAWLERS], allow: "/", disallow: PRIVATE },
      { userAgent: [...BLOCKED_CRAWLERS], disallow: "/" },
    ],
    // SE-22: the short list first, so the pages that matter most are found first and can be followed in Search Console.
    sitemap: [`${siteUrl()}/sitemap-main.xml`, `${siteUrl()}/sitemap.xml`],
    host: siteUrl(),
  };
}
