import { describe, expect, it } from "vitest";
import { getStop } from "@/lib/content";
import { lessonForTutor } from "./catalog";

describe("what the tutor may read (PAY-23)", () => {
  it("gives the tutor the whole lesson with a pass and only the open preview without one", () => {
    const stop = getStop("rag-app")!;
    expect(lessonForTutor(stop.id)!.body).toBe(stop.body);
    const preview = lessonForTutor(stop.id, true)!;
    expect(preview.body).toBe(`${stop.answer}\n\n${stop.why_it_matters}`);
    expect(preview.body).not.toContain(stop.body.slice(0, 200));
    expect(lessonForTutor("no-such-lesson", true)).toBeNull();
  });
});
