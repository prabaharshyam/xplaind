// AQ-3: the top menu is two groups of four, and every menu and footer link opens a real page.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FOOTER_COLUMNS, FOOTER_SMALL } from "@/components/site-footer";
import { getPaths } from "./content";
import { MENU_ITEMS, NAV_GROUPS, PRO_LINK } from "./nav";
import { SITE_MAP } from "./site-map";

const APP = join(process.cwd(), "src/app");
/** True when an address has a page under src/app. A role's roadmap has no folder of its own: /roadmap/[path] serves it (SE-22). */
function routeExists(href: string): boolean {
  const role = href.match(/^\/roadmap\/([a-z-]+)$/)?.[1];
  if (role) return getPaths().some((p) => p.id === role);
  const path = href.split("#")[0].replace(/^\//, "");
  const dir = join(APP, ...path.split("/").filter(Boolean));
  return existsSync(dir) && readdirSync(dir).some((f) => /^page\.(tsx|ts|mdx)$/.test(f));
}

describe("the top menu (AQ-3)", () => {
  it("has two groups of four, Roadmaps and Interview, with Pricing on its own", () => {
    expect(NAV_GROUPS.map((g) => g.label)).toEqual(["Roadmaps", "Interview"]);
    for (const g of NAV_GROUPS) expect(g.items, g.label).toHaveLength(4);
    expect(PRO_LINK.label).toBe("Pricing");
  });
  it("links only to pages that exist", () => {
    for (const i of [...NAV_GROUPS.flatMap((g) => g.items), PRO_LINK]) expect(routeExists(i.href), i.href).toBe(true);
  });
  it("keeps every page that left the menu one tap from All pages", () => {
    const listed = new Set(SITE_MAP.flatMap((c) => c.links.map((l) => l.href)));
    for (const i of MENU_ITEMS) expect(listed.has(i.href), i.href).toBe(true);
  });
});

describe("the footer (AQ-3)", () => {
  const cols = FOOTER_COLUMNS.flatMap((c) => c.links.map((l) => l.href));
  const all = [...cols, ...FOOTER_SMALL.map((l) => l.href)];
  it("has four columns of about 22 links: AQ-3's 19 and the three roadmaps people search for most (SE-22)", () => {
    expect(FOOTER_COLUMNS.map((c) => c.title)).toEqual(["Learn", "Interview", "Career", "Company"]);
    expect(cols.length).toBeGreaterThanOrEqual(21);
    expect(cols.length).toBeLessThanOrEqual(22);
  });
  it("lists each link once, and each opens a real page", () => {
    expect(new Set(all).size).toBe(all.length);
    for (const href of all) expect(routeExists(href), href).toBe(true);
  });
});
