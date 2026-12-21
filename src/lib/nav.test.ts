import { describe, expect, it } from "vitest";
import { MENU_ITEMS, NAV_GROUPS, RAIL, activeGroup, activeRail, activeSection, activeTab, tabBarHidden, toolTone } from "./nav";

describe("activeGroup (NV-2, AQ-3)", () => {
  it("marks the top-menu group a page belongs to", () => {
    expect(activeGroup("/paths")).toBe("roadmaps");
    expect(activeGroup("/roadmap/ai-engineer")).toBe("roadmaps");
    expect(activeGroup("/stop/rag-app")).toBe("roadmaps");
    expect(activeGroup("/library")).toBe("roadmaps");
    expect(activeGroup("/papers")).toBe("roadmaps");
    expect(activeGroup("/interview/simulator")).toBe("interview");
    expect(activeGroup("/interview/rag-basics")).toBe("interview");
    expect(activeGroup("/interview/patterns/rag-pipeline")).toBe("interview");
    expect(activeGroup("/practice/rag")).toBe("interview"); // IP-6
    expect(activeGroup("/ai/resume")).toBe("interview"); // PS-1
    // AQ-3: Career and AI Studio pages left the menu, so no group is marked there.
    expect(activeGroup("/jobs")).toBeNull();
    expect(activeGroup("/ai")).toBeNull();
    expect(activeGroup("/playground")).toBeNull();
  });

  it("keeps the app's places for the rail and tab bar (APP-1, APP-11)", () => {
    expect(activeSection("/jobs")).toBe("more");
    expect(activeSection("/sprint/me")).toBe("more");
    expect(activeSection("/ai")).toBe("more");
    expect(activeSection("/explore")).toBe("more");
    expect(activeSection("/ai/tutor")).toBe("practice");
    expect(activeSection("/ai/book")).toBe("practice");
    expect(activeSection("/playground")).toBe("practice");
    expect(activeSection("/plan")).toBe("learn"); // NV-10
    expect(activeSection("/xplorables/neuron")).toBe("learn"); // LY-4
    expect(activeSection("/ai/resume")).toBe("interview"); // PS-1
  });

  it("marks nothing on pages outside the menu, and does not match on a shared prefix", () => {
    expect(activeGroup("/")).toBeNull();
    expect(activeGroup("/about")).toBeNull();
    expect(activeGroup("/planets")).toBeNull();
  });

  it("lists every link once", () => {
    const hrefs = MENU_ITEMS.map((i) => i.href);
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });
});

describe("menu structure (LY-2, IP-4, NV-8, AQ-3)", () => {
  const items = (id: string) => NAV_GROUPS.find((g) => g.id === id)!.items.map((i) => i.href);

  it("has no separate Topics entry: Library covers it", () => {
    expect(MENU_ITEMS.some((i) => i.href === "/topics")).toBe(false);
    expect(items("roadmaps")).toContain("/library");
  });

  it("has the Roadmaps and Interview entries in order", () => {
    expect(items("roadmaps")).toEqual(["/switch", "/paths", "/library", "/projects"]);
    expect(items("interview")).toEqual(["/interview/simulator", "/ai/resume", "/interview", "/interview/prep"]);
    // Flashcards live inside the question bank on the website (IP-6); the app lists them under Practice (APP-11).
    expect(NAV_GROUPS.flatMap((g) => g.items).some((i) => i.href === "/practice")).toBe(false);
  });

  it("does not call the pricing link Pro, which read as being subscribed", async () => {
    const { PRO_LINK } = await import("./nav");
    expect(PRO_LINK.label).not.toMatch(/^pro$/i);
    expect(PRO_LINK.title).not.toMatch(/^pro$/i);
  });

  it("keeps the colours of the pages that left the menu (UX-13)", () => {
    expect(toolTone("/ai/book")).toBe("amber");
    expect(toolTone("/plan")).toBe("amber");
    expect(toolTone("/ai/resume")).toBe("emerald");
  });
});

describe("Pro has its own place (NV-7)", () => {
  it("keeps the pricing page out of every menu group", async () => {
    const { PRO_LINK } = await import("./nav");
    expect(MENU_ITEMS.some((i) => i.href === "/pricing")).toBe(false);
    expect(PRO_LINK.href).toBe("/pricing");
  });
});

describe("the phone tab bar (NV-11, APP-1)", () => {
  it("marks the tab a page belongs to", () => {
    expect(activeTab("/dashboard")).toBe("home");
    expect(activeTab("/settings")).toBe("home");
    expect(activeTab("/roadmap/ai-engineer")).toBe("learn");
    expect(activeTab("/plan")).toBe("learn");
    expect(activeTab("/interview/prep")).toBe("interview");
    expect(activeTab("/practice/rag")).toBe("practice");
    expect(activeTab("/playground")).toBe("practice");
    expect(activeTab("/ai/tutor")).toBe("practice");
    expect(activeTab("/jobs")).toBe("more"); // APP-11
    expect(activeTab("/explore")).toBe("more");
    expect(activeTab("/")).toBeNull();
  });

  it("stays out of the way where a page has its own bar at the bottom", () => {
    expect(tabBarHidden("/stop/rag-app")).toBe(true);
    expect(tabBarHidden("/stop/rag-app/ta")).toBe(true);
    expect(tabBarHidden("/interview/simulator")).toBe(true);
    expect(tabBarHidden("/interview")).toBe(false);
    expect(tabBarHidden("/stopwatch")).toBe(false);
  });
});

describe("the app rail (APP-1, APP-11)", () => {
  const pages = (id: string) => RAIL.find((r) => r.id === id)!.items.map((i) => i.href);
  it("has four places and More, and Learn and Interview list the website menu's pages", () => {
    expect(RAIL.map((r) => r.label)).toEqual(["Home", "Learn", "Practice", "Interview", "More"]);
    expect(pages("learn")).toEqual(NAV_GROUPS[0].items.map((i) => i.href));
    expect(pages("interview")).toEqual(NAV_GROUPS[1].items.map((i) => i.href));
    // NV-17: Practice holds practice only; the question bank is in Interview, once.
    expect(pages("practice")).toEqual(["/practice", "/playground", "/ai/tutor", "/ai/book"]);
    expect(pages("more")).toEqual(["/sprint", "/jobs", "/certifications", "/ai"]);
  });
  it("lists every page once across the rail", () => {
    const all = RAIL.flatMap((r) => r.items.map((i) => i.href));
    expect(new Set(all).size).toBe(all.length);
  });
  it("marks the place a page belongs to", () => {
    expect(activeRail("/dashboard")).toBe("home");
    expect(activeRail("/stop/rag-app")).toBe("learn");
    expect(activeRail("/practice")).toBe("practice");
    expect(activeRail("/playground")).toBe("practice");
    expect(activeRail("/ai/book")).toBe("practice");
    expect(activeRail("/interview/simulator")).toBe("interview");
    expect(activeRail("/ai/resume")).toBe("interview"); // PS-1
    expect(activeRail("/jobs")).toBe("more");
    expect(activeRail("/certifications")).toBe("more");
  });
});
