// CP-1, CP-2: every role has three capstones with acceptance lines, and each starter kit unpacks and really runs.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { acceptanceFor, getPaths, getProject, roleCapstones } from "@/lib/content";
import { isWritten, newRepoUrl, starterFiles } from "./starter";
import { zip } from "./zip";

const dir = mkdtempSync(join(tmpdir(), "starter-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("flagship capstones", () => {
  it("gives every role three, each with acceptance lines", () => {
    for (const p of getPaths()) {
      const three = roleCapstones(p.id);
      expect(three, p.id).toHaveLength(3);
      for (const c of three) expect(acceptanceFor(c.id).length, c.id).toBeGreaterThanOrEqual(4);
    }
  });
});

describe("starter kits", () => {
  it("unpacks with a normal zip tool, and its program and eval run", () => {
    const p = getProject("rag-app-with-test-set")!;
    writeFileSync(join(dir, "s.zip"), zip(starterFiles(p, acceptanceFor(p.id), "https://xplaind.app")));
    execFileSync("python3", ["-m", "zipfile", "-e", join(dir, "s.zip"), join(dir, "out")]);
    const cwd = join(dir, "out");
    expect(readFileSync(join(cwd, "CHECKLIST.md"), "utf8")).toContain(acceptanceFor(p.id)[0]);
    expect(JSON.parse(execFileSync("python3", ["-m", "app.main", "hi"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }))).toEqual({ answer: "Not built yet", sources: [] });
    expect(execFileSync("python3", ["-m", "evals.run"], { cwd, encoding: "utf8" })).toContain("2 of 2 passed");
  });
  it("is a document, not a program, for the written capstones", () => {
    const p = getProject("ai-feature-brief")!;
    expect(isWritten(p.id)).toBe(true);
    expect(starterFiles(p, acceptanceFor(p.id), "https://xplaind.app").map((f) => f.path)).toEqual(["README.md", "CHECKLIST.md", "INTERVIEW.md", "docs/document.md"]);
  });
  it("opens GitHub's new repository page with the name filled in", () => {
    const u = new URL(newRepoUrl(getProject("first-llm-app")!));
    expect(u.origin + u.pathname).toBe("https://github.com/new");
    expect(u.searchParams.get("name")).toBe("first-llm-app");
  });
});
