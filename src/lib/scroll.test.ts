import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// NV-4: pages open at the top. A component that calls scrollIntoView when it appears pulls the
// whole page to itself (the lesson tutor once opened every lesson at its own chat box), so only
// code that scrolls after the learner asks for it may use it. Chat boxes scroll their own list.
const ALLOWED: Record<string, string> = {
  "src/components/motion/site-motion.tsx": "in-page #section links and Back/Forward",
  "src/components/roadmap/roadmap-view.tsx": "the learner clicks a stage's Projects link",
  "src/app/ai/book/book-studio.tsx": "the learner moves to the next screen of the book test",
  "src/app/jobs/role-switch.tsx": "a link to /jobs#role lands on that role, once, on arrival (JB-5)",
  "src/components/lesson-parts.tsx": "the learner marks a lesson part done and the next part's heading comes into view (LS-6)",
  "src/app/stop/[id]/phone-fold.tsx": "the learner taps a folded lesson part or row on a phone and its heading comes back into view (MF-1)",
  "src/app/stop/[id]/lesson-ask.tsx": "the learner taps a sample question in the lesson's right rail and the tutor comes into view (AQ-10)",
  "src/components/ai/chat-page.tsx": "the full-page tutor follows the conversation after the learner sends a message; never on arrival (AT-1)",
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [p] : [];
  });
}

describe("nothing scrolls the page by itself (NV-4)", () => {
  it("calls scrollIntoView only where the learner asked to move", () => {
    const callers = files("src").filter((f) => readFileSync(f, "utf8").includes("scrollIntoView("));
    expect(callers.filter((f) => !(f in ALLOWED))).toEqual([]);
  });

  it("chat boxes scroll their own list, not the page", () => {
    for (const f of ["src/components/ai/ai-chat.tsx"]) {
      const src = readFileSync(f, "utf8");
      expect(src, f).toContain("scrollTop = ");
      expect(src, f).not.toContain("scrollIntoView(");
    }
  });
});
