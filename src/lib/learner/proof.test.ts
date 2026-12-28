// PF-4: a public profile shows only what the learner shared, and only once the site said it would be shown.
import { describe, expect, it } from "vitest";
import { interviewProofs, projectProofs } from "./proof";

const NEW = "2027-01-02T10:00:00Z";
const OLD = "2026-12-01T10:00:00Z";

describe("projectProofs", () => {
  const title = (id: string) => id.toUpperCase();
  it("shows the link, the date and the best passed score", () => {
    const [p] = projectProofs([{ project_id: "rag", url: "https://github.com/a/rag", submitted_at: NEW }], [{ project_id: "rag", score: 72, reviewed_at: NEW }, { project_id: "rag", score: 88, reviewed_at: NEW }], title);
    expect(p).toEqual({ id: "rag", title: "RAG", url: "https://github.com/a/rag", on: NEW, score: 88 });
  });
  it("keeps older projects as a title only, and drops an unsafe link", () => {
    expect(projectProofs([{ project_id: "a", url: "https://x.y/a", submitted_at: OLD }], [{ project_id: "a", score: 90, reviewed_at: OLD }], title)).toEqual([{ id: "a", title: "A", url: null, on: null, score: null }]);
    expect(projectProofs([{ project_id: "a", url: "javascript:alert(1)", submitted_at: NEW }], [], title)[0].url).toBeNull();
  });
});

describe("interviewProofs", () => {
  const report = { score: 74, verdict: { label: "Lean hire" }, answered: 5, competencies: [{ name: "Depth", score: 4 }], questions: [{ quote: "my own words" }] };
  it("lists shared interviews only, without anything the learner said", () => {
    const row = { id: "1", path_id: "ai-engineer", created_at: NEW, report, shared: true };
    const out = interviewProofs([row, { ...row, id: "2", shared: false }, { ...row, id: "3", created_at: OLD }]);
    expect(out.map((r) => r.id)).toEqual(["1"]);
    expect(out[0].card).toEqual({ score: 74, verdict: "Lean hire", answered: 5, skills: [{ name: "Depth", score: 4 }] });
    expect(JSON.stringify(out)).not.toContain("my own words");
  });
});
