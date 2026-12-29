import path from "node:path";
import { describe, expect, it } from "vitest";
import { getContent, getPaths } from "./index";
import { getInterviewViews } from "./interview";
import { loadContent } from "./load";
import { isHumanName } from "./review";
import { EXPERIENCE, interviewArc, pickForSetup } from "@/lib/interview/setup";
import { LEVEL_IDS } from "@/lib/levels";
import { EMPTY_SEEN, markSeen } from "@/lib/interview/seen";

describe("the interview bank as the site sees it", () => {
  it("IQ-6: holds no question until a person has signed it off", () => {
    expect(getContent().interview.every((q) => isHumanName(q.data.reviewed_by))).toBe(true);
    const onDisk = loadContent(path.join(process.cwd(), "content")).bundle.interview;
    const drafts = onDisk.filter((q) => !isHumanName(q.data.reviewed_by)).length;
    expect(getContent().interview).toHaveLength(onDisk.length - drafts);
  }, 90_000); // reads the whole content folder twice: about 20 s alone, over 30 s on a busy runner

  it("PREP-2: a question asked in every role's interview belongs to every roadmap", () => {
    const everyRole = new Set(getContent().interview.filter((q) => q.data.all_roles).map((q) => q.data.id));
    for (const q of getInterviewViews().filter((v) => everyRole.has(v.id))) expect(q.paths, q.id).toHaveLength(getPaths().length);
  });
});

describe("the AI interviewer does not repeat itself (VI-34)", () => {
  it("up to ten interviews in a row for the same role and experience never ask a question twice while fresh ones near the level are left", () => {
    const bank = getInterviewViews();
    for (const path of getPaths()) {
      for (const { id: experience, levels } of EXPERIENCE) {
        let seen = EMPTY_SEEN;
        const asked: string[] = [];
        const idx = levels.map((l) => LEVEL_IDS.indexOf(l));
        const near = new Set(LEVEL_IDS.slice(Math.max(0, Math.min(...idx) - 1), Math.max(...idx) + 2));
        const pool = bank.filter((v) => v.paths.includes(path.id) && near.has(v.level)).length;
        const interviews = Math.min(10, Math.floor(pool / 5));
        expect(interviews, `${path.id} ${experience}`).toBeGreaterThanOrEqual(3);
        for (let i = 0; i < interviews; i++) {
          const draw = pickForSetup(bank, { pathId: path.id, experience, style: "mixed", count: 10, seed: 1, seen: seen.ids });
          const ids = interviewArc(draw, 5, { experience, style: "mixed", seen: seen.ids }).map((v) => v.id);
          asked.push(...ids);
          seen = markSeen(seen, ids, i + 1);
        }
        expect(new Set(asked).size, `${path.id} ${experience}`).toBe(asked.length);
      }
    }
  });
});
