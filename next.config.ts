import type { NextConfig } from "next";

/**
 * SC-8: security headers on every response. The policy is narrow on purpose: it stops other sites framing ours
 * (clickjacking), injected <base> tags and plugins, and does not list script sources, because Google sign-in, Razorpay,
 * Cashfree, Pyodide, YouTube and our own inline boot scripts must keep working. The microphone stays on for the AI interviewer.
 */
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  // PAY-5: the menu shows Pricing only when Pro passes are switched on. Only this yes/no reaches the browser.
  env: { NEXT_PUBLIC_PRO_OPEN: ["sandbox", "production"].includes((process.env.PAYMENTS_MODE ?? "").trim().toLowerCase()) ? "1" : "" },
  // APP-0: the signed-in test build lives in its own folder (npm run build:app), so it never replaces the normal build.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  cacheComponents: true,
  // RM-4: video thumbnails come through our image server, so browsers never call YouTube before play.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/**" }],
  },
  // getContent reads content/ with process.cwd(), which file tracing cannot follow, so ship the
  // content with every route. Not only API routes read it at run time: a partly dynamic page such as
  // /dashboard re-renders on each request once accounts are on, and an unknown lesson or post renders
  // its not-found page on demand. Without the files those pages crashed on Vercel (2026-11-03).
  outputFileTracingIncludes: {
    // Share images draw the logo from this file; the root share image belongs to every page.
    "/**": ["./.content/*.json", "./content/**/*", "./data/**/*", "./public/brand/xplaind-wordmark.png"],
    // AQ-1: the score card image draws the dark wordmark in Cabinet Grotesk.
    "/interview/share/**": ["./public/brand/xplaind-wordmark-dark.png", "./src/fonts/*.ttf"],
  },
  // The roles were reorganised on 2026-10-26: old links land on the closest new roadmap.
  async redirects() {
    const moved: [string, string][] = [
      ["llmops-engineer", "mlops-engineer"],
      ["rag-expert", "genai-engineer"],
      ["ai-for-beginners", "ai-engineer"],
    ];
    // 2026-11-02: the AI coach was merged into the AI tutor.
    // 2026-11-12 (FOCUS-2): the AI roadmap generator was removed; the hand-built roadmaps are the product.
    const merged = [
      // LR-1 (2026-11-20, launch check): the addresses people type for signing in or up reach the real page.
      ...["/signup", "/sign-up", "/register", "/join"].map((source) => ({ source, destination: "/signin", permanent: false })),
      ...["/login", "/log-in", "/sign-in"].map((source) => ({ source, destination: "/signin?mode=signin", permanent: false })),
      // IP-6 (2026-11-27): the answers by role moved into the Questions page.
      { source: "/interview/answers", destination: "/interview", permanent: true },
      // SE-20 (2026-12-28, site audit): addresses people and other sites guess for our pages reach the real one.
      { source: "/roadmaps", destination: "/paths", permanent: true },
      { source: "/roadmaps/:slug", destination: "/roadmap/:slug", permanent: true },
      // SL-1 (2026-12-28, site audit): the job names people search with, on the pages that already answer them.
      { source: "/switch-to-ai", destination: "/switch", permanent: true },
      { source: "/switch-to-ai/production-support", destination: "/switch/application-support", permanent: true },
      { source: "/switch-to-ai/software-testing", destination: "/switch/testing", permanent: true },
      { source: "/switch-to-ai/cloud-operations", destination: "/switch/infrastructure", permanent: true },
      { source: "/switch-to-ai/non-it", destination: "/switch/other-jobs", permanent: true },
      { source: "/switch-to-ai/:field", destination: "/switch/:field", permanent: true },
      { source: "/interview-questions", destination: "/interview", permanent: true },
      { source: "/interview-questions/:role", destination: "/interview/for/:role", permanent: true },
      { source: "/ai/coach", destination: "/ai/tutor", permanent: true },
      { source: "/ai/roadmap", destination: "/paths", permanent: true },
      // VC-4 (2026-12-25): Anthropic folded its two MCP courses into one, so the old link opens the new course.
      { source: "/go/anthropic-mcp-advanced", destination: "/go/anthropic-mcp-course", permanent: true },
      // The Rust track was dropped as off-topic for AI careers; its pages go to the topic list and the blog.
      // LY-2: the topic list is now the Library's "By topic" view.
      { source: "/topics/rust", destination: "/library/topics", permanent: true },
      ...["why-rust", "rust-basics", "rust-ownership-borrowing", "rust-structs-enums-matching", "rust-errors-traits-generics", "rust-concurrency-async", "rust-for-ai-and-python"].map(
        (id) => ({ source: `/stop/${id}`, destination: "/library/topics", permanent: true }),
      ),
      { source: "/blog/rust-programming-language-2026", destination: "/blog", permanent: true },
      // LY-5 (2026-12-14): the Library's views became parts with their own addresses. Old links and bookmarks land on the
      // right part; the rest of the query (topic, level, q) comes along, and All lessons reads it.
      { source: "/library", has: [{ type: "query", key: "view", value: "topics" }], destination: "/library/topics", permanent: true },
      { source: "/library", has: [{ type: "query", key: "view", value: "lessons" }], destination: "/library/lessons", permanent: true },
      { source: "/library", has: [{ type: "query", key: "kind", value: "lesson" }], destination: "/library/lessons", permanent: true },
      { source: "/library", has: [{ type: "query", key: "kind", value: "skill" }], destination: "/library/glossary", permanent: true },
      { source: "/library", has: [{ type: "query", key: "level" }], destination: "/library/lessons", permanent: true },
      { source: "/library", has: [{ type: "query", key: "q" }], destination: "/library/lessons", permanent: true },
    ];
    // 2026-11-08: cheatsheets are paused for now; old links land on Practice. Temporary, since they come back.
    const paused = [
      { source: "/cheatsheets", destination: "/practice", permanent: false },
      { source: "/cheatsheets/:id", destination: "/practice", permanent: false },
    ];
    return [...merged, ...paused, ...moved.flatMap(([from, to]) => [
      { source: `/roadmap/${from}`, destination: `/roadmap/${to}`, permanent: true },
      { source: `/interview/for/${from}`, destination: `/interview/for/${to}`, permanent: true },
      { source: `/interview/top/${from}`, destination: `/interview/top/${to}`, permanent: true },
    ])];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
