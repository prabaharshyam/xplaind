import { describe, expect, it } from "vitest";
import { PAGE_ITEMS } from "./pages";
import { type SearchItem, search, whenNothingFound } from "./search";

const items: SearchItem[] = [
  { k: "lesson", t: "Build a RAG app", h: "/stop/rag-app", s: "retrieval augmented generation" },
  { k: "path", t: "RAG Expert", h: "/roadmap/rag-expert" },
  { k: "question", t: "What is RAG, and why would you use it?", h: "/interview/what-is-rag" },
  { k: "term", t: "Drag and drop", h: "/glossary#x" },
  { k: "course", t: "Python Basics", h: "/go/py", s: "Kaggle" },
];

describe("search", () => {
  it("ranks whole-word title matches first and roadmaps before lessons on ties", () => {
    expect(search(items, "rag").map((i) => i.k)).toEqual(["path", "lesson", "question", "term"]);
  });
  it("needs every word, and matches the subtitle too", () => {
    expect(search(items, "rag expert").map((i) => i.t)).toEqual(["RAG Expert"]);
    expect(search(items, "kaggle").map((i) => i.t)).toEqual(["Python Basics"]);
    expect(search(items, "   ")).toEqual([]);
  });
  it("finds the site's own pages by the words people use", () => {
    const top = (q: string) => search([...items, ...PAGE_ITEMS], q)[0]?.h;
    expect(top("pricing")).toBe("/pricing");
    expect(top("price")).toBe("/pricing");
    expect(top("refund")).toBe("/refunds");
    expect(top("contact")).toBe("/contact");
    expect(top("mock interview")).toBe("/interview/simulator");
    expect(top("resume review")).toBe("/ai/resume");
    expect(top("how to start with no coding")).toBe("/blog/learn-ai-without-coding");
  });
  it("puts Xplaind's own pages before other sites' courses, and never lets a word like learn or basics hide them (VC-2)", () => {
    const top = (q: string) => search([...items, ...PAGE_ITEMS], q)[0]?.h;
    for (const q of ["learn python", "python basics", "python for beginners", "python"]) expect(top(q), q).toBe("/stop/python-setup");
    expect(top("fresher")).toBe("/switch/student");
    expect(top("ai for students")).toBe("/switch/student");
    expect(search([...items, ...PAGE_ITEMS], "python basics").at(-1)?.k).toBe("course");
    // A search that asks for a course keeps courses in the running.
    expect(search(items, "python course").map((i) => i.k)).toEqual(["course"]);
  });
  it("offers a way on when nothing is found", () => {
    expect(search(PAGE_ITEMS, "zzzz")).toEqual([]);
    expect(whenNothingFound(PAGE_ITEMS).map((i) => i.h)).toEqual(["/paths", "/library", "/contact"]);
  });
});
