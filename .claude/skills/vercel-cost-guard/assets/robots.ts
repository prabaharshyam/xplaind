import type { MetadataRoute } from "next";

// Template from the vercel-cost-guard skill (Next.js App Router: save as app/robots.ts).
// Every request costs hosting money, whoever makes it. Keep the crawlers that bring visitors
// (search engines and the AI answer engines you want to be quoted by), turn away the ones that
// only cost money, and keep private paths out of every index. Previews never get indexed.

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";
const PRIVATE = ["/api/", "/dashboard", "/settings", "/signin", "/auth/"];

// Search and AI answer crawlers: named so a later blanket rule cannot shut them out by accident.
const WELCOME = ["Googlebot", "Bingbot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User", "Google-Extended", "Applebot"];

// Crawlers that send no visitors. GoogleOther is not used for Google Search. Remove an SEO tool's
// bot if the owner uses that tool. AI *training* crawlers (GPTBot, ClaudeBot, CCBot,
// meta-externalagent) are the owner's choice: add them here to save money, leave them out to be learnt from.
const TURN_AWAY = ["GoogleOther", "AhrefsBot", "SemrushBot", "MJ12bot", "DotBot"];

export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV !== "production") return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: WELCOME, allow: "/", disallow: PRIVATE },
      { userAgent: TURN_AWAY, disallow: "/" },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
