import { describe, expect, it } from "vitest";
import { certificateId, type DoneHow, eligibility, linkedInAddUrl, normaliseHandle } from "./certificates";

const lessons = ["a", "b", "c", "d", "e"];
const all = (how: DoneHow) => new Map(lessons.map((id) => [id, how]));

describe("CT-1 eligibility", () => {
  it("needs every lesson, the final exam passed and a project", () => {
    expect(eligibility(lessons, all("self_marked"), new Set(["p1"]), ["p1", "p2"], true).ok).toBe(true);
  });
  it("fails when a lesson is missing", () => {
    const done = all("check");
    done.delete("e");
    const e = eligibility(lessons, done, new Set(["p1"]), ["p1"], true);
    expect(e.ok).toBe(false);
    expect(e.lessonsDone).toBe(4);
  });
  it("fails until the final exam is passed (EX-1)", () => {
    const e = eligibility(lessons, all("check"), new Set(["p1"]), ["p1"], false);
    expect(e.ok).toBe(false);
    expect(e.examPassed).toBe(false);
  });
  it("needs a project of the role, or any project when the role has none", () => {
    expect(eligibility(lessons, all("check"), new Set(["other"]), ["p1"], true).ok).toBe(false);
    expect(eligibility(lessons, all("check"), new Set(["other"]), [], true).ok).toBe(true);
    expect(eligibility(lessons, all("check"), new Set(), [], true).ok).toBe(false);
  });
  it("never passes an empty roadmap", () => {
    expect(eligibility([], new Map(), new Set(["p1"]), [], true).ok).toBe(false);
  });
});

describe("certificate helpers", () => {
  it("makes a 10-character id without look-alikes", () => {
    const id = certificateId(new Uint8Array(16).map((_, i) => i * 37));
    expect(id).toMatch(/^[a-z0-9]{10}$/);
    expect(id).not.toMatch(/[ilo01]/);
  });
  it("normalises handles", () => {
    expect(normaliseHandle("  Shyam-K ")).toBe("shyam-k");
    expect(normaliseHandle("ab")).toBeNull();
    expect(normaliseHandle("-abc")).toBeNull();
    expect(normaliseHandle("a b c")).toBeNull();
    expect(normaliseHandle(42)).toBeNull();
  });
  it("fills in LinkedIn's add-certification link", () => {
    const url = new URL(linkedInAddUrl({ title: "AI Engineer", issuedAt: new Date("2026-11-14T00:00:00Z"), url: "https://xplaind.in/certificate/abc", id: "abc" }));
    expect(url.hostname).toBe("www.linkedin.com");
    expect(url.searchParams.get("name")).toBe("AI Engineer");
    expect(url.searchParams.get("issueMonth")).toBe("11");
    expect(url.searchParams.get("certUrl")).toBe("https://xplaind.in/certificate/abc");
  });
});
