import { describe, expect, it } from "vitest";
import { LAUNCH_MINIMUMS, coverage, validateBundle } from "./validate";
import { isHumanName } from "./review";
import { TODAY, book, check, deepBody, deepExtras, explainerBody, goal, guidedProject, interview, placement, resource, stop, validBundle } from "./testing";
import type { Bundle } from "./types";

const run = (bundle: Bundle, launch = false) => validateBundle(bundle, { today: TODAY, launch });
const errorsOf = (bundle: Bundle, launch = false) => run(bundle, launch).filter((i) => i.severity === "error");
const entry = <T>(file: string, data: T) => ({ file, data });

describe("testimonial excerpts (SO-1)", () => {
  it("accept a short version made of the person's own words with an ellipsis", () => {
    const b = validBundle();
    b.testimonials = [entry("testimonials/testimonials.yaml", { name: "A", role: "B", quote: "I love this platform. It helps a lot.", excerpt: "I love this platform … It helps a lot." })];
    expect(errorsOf(b)).toEqual([]);
  });
  it("accept an outcome with the date the learner confirmed it (OS-1)", () => {
    const b = validBundle();
    b.testimonials = [entry("testimonials/testimonials.yaml", { name: "A", role: "B", quote: "It helped.", outcome: "Placed as an AI engineer", outcome_on: "2026-11-14" })];
    expect(errorsOf(b)).toEqual([]);
  });
});

describe("a valid bundle", () => {
  it("has no errors in development mode", () => {
    expect(errorsOf(validBundle())).toEqual([]);
  });
});

// Each case breaks exactly one thing and must be caught (ED-8: "a deliberately
// broken fixture fails the command").
describe("broken bundles fail", () => {
  const cases: [string, (b: Bundle) => void, RegExp][] = [
    ["a stop points to a resource that does not exist", (b) => (b.stops[0].data.primary_resource = "nope"), /resource "nope" does not exist/],
    ["a stop lists its primary resource as an alternate", (b) => (b.stops[0].data.alternates = ["res-one"]), /must all be different/],
    ["a stop's MCQ points to a question that does not exist", (b) => (b.stops[0].data.check = { type: "mcq", question_ids: ["chk-1", "chk-2", "missing"] }), /"missing" does not exist/],
    ["a stop uses another stop's check question", (b) => (b.checks[0].data.stop_id = "other"), /does not exist|belongs to stop/],
    ["two stops share an id", (b) => b.stops.push(entry("stops/B1/dup.mdx", stop())), /duplicate stop id/],
    ["a path lists a lesson that does not exist", (b) => b.goals[0].data.stages[0].lessons.push("ghost"), /lesson "ghost" does not exist/],
    ["a path lists a lesson twice", (b) => b.goals[0].data.stages[1].lessons.push("stop-one"), /listed twice/],
    ["a level-laid path lists a lesson at the wrong level (RM-1)", (b) => (b.goals[0].data.stages = b.goals[0].data.stages.map((st) => ({ ...st, lessons: st.id === "B2" ? ["stop-one"] : [] }))), /B1 lesson, listed at B2/],
    ["a testimonial excerpt is not word for word (SO-1)", (b) => (b.testimonials = [entry("testimonials/testimonials.yaml", { name: "A", role: "B", quote: "I love this platform. It helps a lot.", excerpt: "I really love this platform … It helps a lot." })]), /not word for word/],
    ["a job page's line is not word for word a learner's (ADS-1)", (b) => {
      b.testimonials = [entry("testimonials/testimonials.yaml", { name: "A", role: "B", quote: "It helped me." })];
      b.switches = [entry("switch/x.yaml", { id: "x", voice: { name: "A", words: "It got me a job." }, roles: [], known_lessons: [], sprint_projects: [] }) as never];
    }, /not word for word in their testimonial/],
    ["a testimonial outcome has no confirmation date (OS-1)", (b) => (b.testimonials = [entry("testimonials/testimonials.yaml", { name: "A", role: "B", quote: "It helped.", outcome: "Placed as an AI engineer" })]), /needs outcome_on/],
    ["a translation's lesson does not exist (LT-1)", (b) => b.translations.push(entry("translations/ta/ghost.mdx", { id: "ghost", lang: "ta", title: "T", outcome: "O", answer: "A", why_it_matters: "W", flashcards: [], ask: [], translated_on: "2026-11-14", body: "" })), /lesson "ghost" does not exist/],
    ["a translation lacks the interview explanation its lesson has (LS-4)", (b) => {
      b.stops[0].data.explain_in_interview = { answer: "A", follow_up: "Q?", follow_up_answer: "A" };
      b.translations.push(entry("translations/ta/stop-one.mdx", { id: "stop-one", lang: "ta", title: "T", outcome: "O", answer: "A", why_it_matters: "W", flashcards: b.stops[0].data.flashcards, exercise: b.stops[0].data.exercise, ask: [], translated_on: "2026-11-14", body: b.stops[0].data.body }));
    }, /has no explain_in_interview/],
    ["a translation has a different number of flashcards (LT-1)", (b) => b.translations.push(entry("translations/ta/stop-one.mdx", { id: "stop-one", lang: "ta", title: "T", outcome: "O", answer: "A", why_it_matters: "W", flashcards: [{ q: "Q", a: "A" }, { q: "Q2", a: "A2" }, { q: "Q3", a: "A3" }, { q: "Q4", a: "A4" }, { q: "Q5", a: "A5" }, { q: "Q6", a: "A6" }, { q: "Q7", a: "A7" }, { q: "Q8", a: "A8" }, { q: "Q9", a: "A9" }, { q: "Q10", a: "A10" }], exercise: b.stops[0].data.exercise, ask: [], translated_on: "2026-11-14", body: b.stops[0].data.body })), /flashcards; the English lesson has/],
    ["a stop's more list repeats its primary resource", (b) => (b.stops[0].data.more = ["res-one"]), /must all be different/],
    ["a stop picks a book that does not exist (BK-5)", (b) => (b.stops[0].data.books = ["nope"]), /book "nope" does not exist/],
    ["a stop picks the same book twice (BK-5)", (b) => (b.stops[0].data.books = ["book-1", "book-1"]), /books must all be different/],
    ["a certification's prep resource does not exist", (b) => (b.certifications[0].data.prep = ["nope"]), /prep resource "nope" does not exist/],
    ["a certification names a path that does not exist", (b) => (b.certifications[0].data.paths = ["nope"]), /path "nope" does not exist/],
    ["a blog post links a lesson that does not exist", (b) => (b.blog[0].data.related_lessons = ["nope"]), /related lesson "nope" does not exist/],
    ["a blog post has a brace outside code (MDX)", (b) => (b.blog[0].data.body = "Plain { text"), /no \{ or </],
    ["a blog post is updated before it was published", (b) => (b.blog[0].data.updated_on = "2025-01-01"), /updated_on is before published_on/],
    ["a level-laid path is missing a level", (b) => b.goals[0].data.stages.pop(), /needs stages B1/],
    ["a staged path has a stage with no title", (b) => b.goals.push(entry("goals/fde.yaml", goal({ id: "fde", layout: "stages", stages: [{ id: "one", lessons: ["stop-one"], planned: [] }] }))), /needs a title and a summary/],
    ["a stage has nothing in it", (b) => b.goals.push(entry("goals/fde.yaml", goal({ id: "fde", layout: "stages", stages: [{ id: "one", title: "One", summary: "S.", lessons: [], planned: [] }] }))), /no lessons and nothing planned/],
    ["two resources share a link", (b) => b.resources.push(entry("resources/r2.yaml", resource({ id: "res-two" }))), /same url/],
    ["two resources share an id", (b) => b.resources.push(entry("resources/r3.yaml", resource({ url: "https://example.org/other" }))), /duplicate resource id/],
    ["an interview question points to a missing stop", (b) => (b.interview[0].data.stop_id = "ghost"), /stop "ghost" does not exist/],
    ["a topic sits on two levels (RM-1)", (b) => b.levels[1].data.topics.push({ id: "tag-one", title: "Again", summary: "Twice.", optional: false }), /listed at B1 and B2/],
    ["a stop's gap tag is not a topic (RM-1)", (b) => (b.stops[0].data.gap_tags = ["not-a-topic"]), /gap tag "not-a-topic" is not a topic/],
    ["a stop's gap tag is a topic from a higher level (RM-1)", (b) => (b.stops[0].data.gap_tags = ["b2-a"]), /is a B2 topic, above this B1 stop/],
    ["a placement tag is not a topic at the question's level (RM-1)", (b) => (b.placement[0].data.topic_tags = ["b3-a"]), /is a B3 topic, not B1/],
    ["a verified date is in the future", (b) => (b.resources[0].data.last_verified = "2026-12-01"), /in the future/],
    ["a review date is in the future", (b) => (b.stops[0].data.reviewed_on = "2027-01-01"), /in the future/],
    ["the levels are out of order", (b) => b.levels.reverse(), /exactly B1, B2/],
    ["a level is missing", (b) => b.levels.pop(), /exactly B1, B2/],
    ["there is no goal", (b) => (b.goals = []), /at least one goal/],
    ["a key term is not in the glossary", (b) => (b.stops[0].data.key_terms = ["ghost-term"]), /key term "ghost-term" is not in the glossary/],
    ["a glossary term relates to a missing term", (b) => (b.glossary[0].data.related = ["nope"]), /related term "nope"/],
    ["an explainer misses a section", (b) => Object.assign(b.stops[0].data, { format: "explainer", body: explainerBody().replace("## Common mistakes", "## Pitfalls") }), /missing Common mistakes/],
    ["an explainer has its sections out of order", (b) => Object.assign(b.stops[0].data, { format: "explainer", body: explainerBody().replace("## What it is", "## Tmp").replace("## How it works", "## What it is").replace("## Tmp", "## How it works") }), /must come in the order/],
    ["an explainer is too short", (b) => Object.assign(b.stops[0].data, { format: "explainer", body: explainerBody(100) }), /500 to 1500 words/],
    ["a deep lesson is too short", (b) => Object.assign(b.stops[0].data, { format: "deep", ...deepExtras, body: deepBody(500) }), /1000 to 3000 words/],
    ["a deep lesson has no diagram", (b) => Object.assign(b.stops[0].data, { format: "deep", ...deepExtras, body: deepBody().replace("```text", "```python") }), /diagram/],
    ["a deep lesson has no table", (b) => Object.assign(b.stops[0].data, { format: "deep", ...deepExtras, body: deepBody().replace("| --- | --- |", "") }), /table/],
  ];

  it.each(cases)("%s", (_name, mutate, pattern) => {
    const bundle = validBundle();
    mutate(bundle);
    const messages = errorsOf(bundle).map((i) => i.message);
    expect(messages.some((m) => pattern.test(m))).toBe(true);
  });
});

describe("human sign-off (IQ-6, ED-9)", () => {
  const aiReviewed = () => {
    const b = validBundle();
    b.stops[0].data.reviewed_by = "Claude";
    b.checks[0].data.reviewed_by = "UNREVIEWED: drafted by Claude";
    b.placement[0].data.reviewed_by = "gpt-draft";
    b.interview[0].data.reviewed_by = "TBD";
    b.resources[0].data.verified_by = "UNVERIFIED";
    return b;
  };

  it("is a warning while building and an error at launch", () => {
    expect(errorsOf(aiReviewed(), false)).toEqual([]);
    const atLaunch = errorsOf(aiReviewed(), true).filter((i) => /not a person/.test(i.message));
    expect(atLaunch).toHaveLength(5);
  });

  it("recognises people and placeholders", () => {
    expect(isHumanName("Shyam Prabahar")).toBe(true);
    expect(isHumanName("Asha Rao")).toBe(true);
    expect(isHumanName("Claude")).toBe(false);
    expect(isHumanName("claude-code (needs human re-check)")).toBe(false);
    expect(isHumanName("UNVERIFIED: drafted by Claude")).toBe(false);
    expect(isHumanName("AI")).toBe(false);
    expect(isHumanName("   ")).toBe(false);
  });
});

describe("launch coverage (PL-1, RM-2, IQ-2)", () => {
  it("lists gaps as warnings in development and errors at launch", () => {
    const dev = run(validBundle(), false).filter((i) => i.file.startsWith("coverage/"));
    expect(dev.length).toBeGreaterThan(0);
    expect(dev.every((i) => i.severity === "warning")).toBe(true);
    const launch = run(validBundle(), true).filter((i) => i.file.startsWith("coverage/"));
    expect(launch.every((i) => i.severity === "error")).toBe(true);
  });

  it("passes a level that has enough questions and stops", () => {
    const b = validBundle();
    for (let n = 2; n <= LAUNCH_MINIMUMS.placementPerLevel; n++) {
      b.placement.push(entry(`questions/placement/p${n}.yaml`, placement({ id: `pq-${n}` })));
    }
    for (let n = 2; n <= LAUNCH_MINIMUMS.stopsPerLevel; n++) {
      b.stops.push(entry(`stops/B1/s${n}.mdx`, stop({ id: `stop-${n}`, check: { type: "project", brief: "Do it." } })));
    }
    const b1Gaps = run(b, true).filter((i) => i.file === "coverage/B1");
    expect(b1Gaps).toEqual([]);
  });

  it("accepts a complete explainer and lists a brief as a launch gap", () => {
    const b = validBundle();
    expect(run(b, true).some((i) => /still a brief/.test(i.message))).toBe(true);
    Object.assign(b.stops[0].data, { format: "explainer", body: explainerBody(), key_terms: ["term-one", "term-two"] });
    expect(errorsOf(b)).toEqual([]);
    expect(run(b, true).some((i) => /still a brief/.test(i.message))).toBe(false);
  });

  it("accepts a complete deep lesson, and lists a short explainer as a launch gap", () => {
    const b = validBundle();
    Object.assign(b.stops[0].data, { format: "explainer", body: explainerBody(), key_terms: ["term-one", "term-two"] });
    expect(run(b, true).some((i) => /rewrite it as a deep lesson/.test(i.message))).toBe(true);
    Object.assign(b.stops[0].data, { format: "deep", body: deepBody(), ...deepExtras });
    expect(errorsOf(b)).toEqual([]);
    expect(run(b, true).some((i) => /deep lesson/.test(i.message))).toBe(false);
  });

  it("does not count a code block's Try it lines towards a deep lesson's length (PG-8)", () => {
    const b = validBundle();
    const tryIt = `\`\`\`python\ndef f():\n    return 1\n\n# Try it\n${"print(f())\n".repeat(400)}\`\`\`\n`;
    Object.assign(b.stops[0].data, { format: "deep", body: `${deepBody(2900)}\n\n${tryIt}`, ...deepExtras });
    expect(errorsOf(b).map((i) => i.message).filter((m) => /1000 to 3000 words/.test(m))).toEqual([]);
  });

  it("lists a core topic with no stop, but not an optional one (RM-2)", () => {
    const messages = run(validBundle(), true).map((i) => i.message);
    expect(messages).toContain('core topic "b2-a" has no stop at B2 yet');
    expect(messages.some((m) => m.includes('"b2-b"'))).toBe(false);
  });

  it("flags an interview topic with fewer than 5 questions", () => {
    const gaps = run(validBundle(), true).filter((i) => i.file === "coverage/interview/rag");
    expect(gaps).toHaveLength(1);
  });

  it("counts per level for the report", () => {
    const rows = coverage(validBundle());
    expect(rows).toHaveLength(9);
    expect(rows[0]).toMatchObject({ level: "B1", stops: 1, stopHours: 2, placement: 1, checks: 3, resources: 1 });
    expect(rows[1]).toMatchObject({ level: "B2", stops: 0 });
  });
});

describe("gap tags map to a review stop (PL-4)", () => {
  it("reports a topic tag with no stop at that level or below", () => {
    const b = validBundle();
    b.placement.push(entry("questions/placement/p9.yaml", placement({ id: "pq-9", topic_tags: ["orphan-tag"] })));
    const issues = run(b).filter((i) => i.rule === "PL-4");
    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("orphan-tag");
  });

  it("accepts a tag covered by an easier stop, but not by a harder one", () => {
    const b = validBundle();
    b.placement.push(entry("questions/placement/p8.yaml", placement({ id: "pq-8", level: "B3", topic_tags: ["tag-one"] })));
    expect(run(b).filter((i) => i.rule === "PL-4")).toEqual([]);
    const b2 = validBundle();
    b2.stops[0].data.level = "I1";
    expect(run(b2).filter((i) => i.rule === "PL-4")).toHaveLength(1);
  });
});

describe("warnings", () => {
  it("flags a resource no stop uses", () => {
    const b = validBundle();
    b.resources.push(entry("resources/unused.yaml", resource({ id: "unused", url: "https://example.org/unused" })));
    expect(run(b).some((i) => i.severity === "warning" && /not used by any stop/.test(i.message))).toBe(true);
  });

  it("flags a stale verification date and a stale price (RM-6)", () => {
    const b = validBundle();
    b.resources[0].data = resource({ last_verified: "2026-01-01", cost: "paid", price_inr: 400, price_checked_on: "2026-08-01" });
    const messages = run(b).filter((i) => i.severity === "warning").map((i) => i.message);
    expect(messages.some((m) => /last_verified .* days old/.test(m))).toBe(true);
    expect(messages.some((m) => /price may have changed/.test(m))).toBe(true);
  });

  it("flags an unused check question", () => {
    const b = validBundle();
    b.checks.push(entry("questions/checks/extra.yaml", check({ id: "extra" })));
    expect(run(b).some((i) => /not used by its stop/.test(i.message))).toBe(true);
  });
});

describe("a book and an interview question in the bundle", () => {
  it("do not break a valid bundle", () => {
    const b = validBundle();
    b.books.push(entry("books/b2.yaml", book({ id: "book-2" })));
    b.interview.push(entry("questions/interview/iq-2.yaml", interview({ id: "iq-2" })));
    expect(errorsOf(b)).toEqual([]);
  });
});

describe("guided projects (GP-1, GP-4)", () => {
  const withGuide = (stageGuide: string | undefined, projects = [guidedProject()]) => {
    const b = validBundle();
    const g = b.goals[0].data;
    b.goals[0] = { ...b.goals[0], data: { ...g, stages: g.stages.map((st) => (st.id === "B1" ? { ...st, guide: stageGuide } : st)) } };
    b.projects = projects.map((data) => ({ file: `projects/${data.id}.yaml`, data }));
    return b;
  };

  it("accepts a guide linked from a stage", () => {
    expect(errorsOf(withGuide("project-one"))).toEqual([]);
  });

  it("rejects a missing guide, an unlinked guide and unknown lessons", () => {
    expect(errorsOf(withGuide("nope", [])).map((e) => e.rule)).toContain("GP-4");
    expect(errorsOf(withGuide(undefined)).map((e) => e.message)).toContain('guided project "project-one" is not linked from any path stage');
    expect(errorsOf(withGuide("project-one", [guidedProject({ lessons: ["ghost"] })])).map((e) => e.message)).toContain('lesson "ghost" does not exist');
  });

  it("keeps raw links out of steps", () => {
    const p = guidedProject({ steps: guidedProject().steps.map((st, i) => (i === 0 ? { ...st, body: "See https://example.com" } : st)) });
    expect(errorsOf(withGuide("project-one", [p])).map((e) => e.rule)).toContain("GP-1");
  });
});

describe("the expert tier (EX-1 to EX-3)", () => {
  const drill = (o: Record<string, unknown> = {}) => ({
    id: "drill-one",
    title: "A broken thing",
    summary: "Fix it.",
    paths: ["genai-engineer"],
    minutes: 15,
    lessons: ["stop-one"],
    hints: ["Look closer."],
    debrief: "What an expert does.",
    brief: "It broke.",
    artefacts: ["log", "trace", "config"].map((kind) => ({ id: kind, kind: kind as "log", title: kind, body: "x" })),
    causes: [
      { id: "c1", text: "One", correct: true, why: "Because." },
      { id: "c2", text: "Two", correct: false, why: "No." },
      { id: "c3", text: "Three", correct: false, why: "No." },
    ],
    fixes: [
      { id: "f1", text: "Fix", needed: true, harmful: false, effect: "Works." },
      { id: "f2", text: "Noop", needed: false, harmful: false, effect: "Nothing." },
      { id: "f3", text: "Bad", needed: false, harmful: true, effect: "Worse." },
    ],
    result: { metric: "Score", before: "1", fixed: "3", partial: "2", worse: "0" },
    drafted_with_ai: true,
    reviewed_by: "Asha Rao",
    reviewed_on: TODAY,
    ...o,
  });
  const withExpert = (lessons: string[], drills = [drill()], stops = validBundle().stops) => {
    const b = validBundle();
    b.stops = stops;
    b.goals[0] = { ...b.goals[0], data: { ...b.goals[0].data, expert: [{ id: "m1", title: "Module", summary: "S.", lessons, drills: drills.map((d) => d.id), labs: [], papers: [], missions: [] }] } };
    b.drills = drills.map((data) => ({ file: `drills/${data.id}.yaml`, data: data as never }));
    return b;
  };

  it("accepts a module with an unwritten lesson and a valid drill", () => {
    expect(errorsOf(withExpert(["not-written-yet"]))).toEqual([]);
  });

  it("refuses a core lesson in an expert module, and an expert lesson below P3", () => {
    expect(errorsOf(withExpert(["stop-one"])).map((e) => e.message)).toContain('expert module "m1" lists "stop-one", which is not an expert lesson');
    const low = stop({ id: "deep-one", level: "P1", tier: "expert", format: "deep", body: deepBody(), ...deepExtras });
    expect(errorsOf(withExpert(["deep-one"], [drill()], [...validBundle().stops, { file: "stops/P1/deep-one.mdx", data: low }])).map((e) => e.message)).toContain("an expert lesson is a deep lesson at level P3");
  });

  it("refuses a drill with two right causes, no needed fix, or that no track lists", () => {
    const two = drill({ causes: drill().causes.map((c) => ({ ...c, correct: true })) });
    expect(errorsOf(withExpert(["x"], [two])).map((e) => e.message)).toContain("a drill has exactly one correct cause");
    const none = drill({ fixes: drill().fixes.map((f) => ({ ...f, needed: false })) });
    expect(errorsOf(withExpert(["x"], [none])).map((e) => e.message)).toContain("a drill needs at least one needed fix");
    const b = withExpert(["x"]);
    b.goals[0] = { ...b.goals[0], data: { ...b.goals[0].data, expert: [] } };
    expect(errorsOf(b).map((e) => e.message)).toContain('"drill-one" is in no roadmap\'s expert track');
  });
});

describe("papers and builder missions (EX-7, EX-8)", () => {
  const option = (id: string, quality: number, o: Record<string, unknown> = {}) => ({ id, label: id, note: "n", quality, latency_ms: 100, cost: 1, needs: [], boosts: [], ...o });
  const mission = (o: Record<string, unknown> = {}) => ({
    id: "m-one",
    title: "Build it",
    summary: "S.",
    paths: ["genai-engineer"],
    minutes: 10,
    lessons: ["stop-one"],
    hints: ["H."],
    debrief: "D.",
    brief: "B.",
    base: { quality: 50, latency_ms: 0, cost: 0 },
    limits: { quality: 60, latency_ms: 1000, cost: 5 },
    better: { quality: 70, cost: 4 },
    slots: ["a", "b", "c"].map((s) => ({ id: s, title: s, help: "h", options: [option(`${s}-0`, 0), option(`${s}-1`, 8)] })),
    drafted_with_ai: true,
    reviewed_by: "Asha Rao",
    reviewed_on: TODAY,
    ...o,
  });
  const withMission = (m: ReturnType<typeof mission>) => {
    const b = validBundle();
    b.goals[0] = { ...b.goals[0], data: { ...b.goals[0].data, expert: [{ id: "m1", title: "Module", summary: "S.", lessons: ["x"], drills: [], labs: [], papers: [], missions: [m.id] }] } };
    b.missions = [{ file: `builder/${m.id}.yaml`, data: m as never }];
    return b;
  };

  it("accepts a mission that starts unsolved and can win three stars", () => {
    expect(errorsOf(withMission(mission()))).toEqual([]);
  });

  it("refuses a mission nobody can win, one already won, and unknown option references", () => {
    expect(errorsOf(withMission(mission({ better: { quality: 99, cost: 4 } }))).map((e) => e.message)).toContain("no combination of blocks wins three stars");
    expect(errorsOf(withMission(mission({ base: { quality: 90, latency_ms: 0, cost: 0 } }))).map((e) => e.message)).toContain("the default blocks already win a star");
    const slots = mission().slots.map((s, i) => (i === 0 ? { ...s, options: [s.options[0], option("a-1", 8, { needs: ["ghost"] })] } : s));
    expect(errorsOf(withMission(mission({ slots }))).map((e) => e.message)).toContain('option "a-1" refers to "ghost", which is no option here');
  });

  it("refuses a case with the wrong number of useful questions or right changes (SA-2)", () => {
    const line = "L.";
    const arch = (useful: number, right: number) => ({
      client: "the client",
      questions: Array.from({ length: 9 }, (_, i) => ({ id: `q-${i}`, question: "Q?", answer: "A.", changes_design: i < useful, why: "W." })),
      twist: { title: "T", story: "S.", options: Array.from({ length: 3 }, (_, i) => ({ id: `o-${i}`, text: "T.", effect: "E.", right: i < right })) },
      expert: { what: line, why: line, rejected: line, risk: line, signal: line },
    });
    expect(errorsOf(withMission(mission({ case: arch(5, 1) })))).toEqual([]);
    const bad = errorsOf(withMission(mission({ case: arch(4, 2) }))).map((e) => e.message);
    expect(bad).toContain("exactly 5 of a case's questions must change the design");
    expect(bad).toContain("exactly one of a case's twist options must be right");
  });
});
