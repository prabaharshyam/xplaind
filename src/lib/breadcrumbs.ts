// CR-2: the breadcrumb a page already shows, as schema.org data, so search results can show where the page sits.
import { siteUrl } from "@/lib/site";

export type Crumb = { href: string; label: string };

/** The links above the title, then the page itself (the last item needs no address). Pure, for tests. */
export function breadcrumbGraph(crumbs: Crumb[], current: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      ...crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, item: `${siteUrl()}${c.href}` })),
      { "@type": "ListItem", position: crumbs.length + 1, name: current },
    ],
  };
}
