// SE-22 (2026-12-31): the pages that matter most, about 60 of them, in a sitemap of their own. Google had read
// only part of the full sitemap and left the main roadmaps out; a short list can be sent, and followed, on its own. Dates come from the
// full sitemap, so the two never disagree.
import sitemap from "../sitemap";

/** Whole addresses, and folders whose every page counts. */
const PAGES = ["/", "/paths", "/switch", "/topics/ai-basics", "/jobs", "/start", "/certifications", "/resources", "/interview", "/interview/simulator", "/interview/top", "/glossary", "/library", "/projects", "/blog", "/about", "/pricing", "/stories"];
const FOLDERS = ["/roadmap/", "/switch/", "/blog/", "/interview/top/", "/compare/"];

export const isMainPage = (path: string) => PAGES.includes(path) || FOLDERS.some((f) => path.startsWith(f));

export function GET() {
  const rows = sitemap()
    .filter((e) => isMainPage(new URL(e.url).pathname))
    .map((e) => `<url><loc>${e.url}</loc><lastmod>${new Date(e.lastModified!).toISOString()}</lastmod></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join("\n")}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
