// Cross-file content checks (ED-8). Pure: takes a loaded bundle, returns issues.
// Per-file checks live in schema.ts; this file checks how the files fit together.
import { SITE_FILES } from "./site-schema";
import { daysBetween } from "@/lib/dates";
import { INTERVIEW_TOPICS } from "@/lib/interview-topics";
import { PRICE_STALE_DAYS } from "@/lib/roadmap/cost";
import { LEVEL_IDS, type LevelId, levelIndex } from "@/lib/levels";
import { parseFlow } from "@/lib/diagram/flow";
import { diagramBlocks, parseBlock } from "@/lib/diagram/blocks";
import { figureBlocks, parseFigure } from "@/lib/figure/figure";
import { isHumanName } from "./review";
import { ASK_PICKS, bestStars, defaultChoices, missionStars, simulate } from "@/lib/practice/builder";
import { cueIndexes } from "@/lib/video/align";
import { DEEP_MAX_WORDS, DEEP_MIN_WORDS, EXPLAINER_MAX_WORDS, EXPLAINER_MIN_WORDS, EXPERT_SECTIONS, EXPLAINER_SECTIONS, VIDEO_COURSE_TAG, wordCount } from "./schema";
import type { Bundle, Entry, Issue } from "./types";
import { VERDICT_LABEL, verdictFor } from "@/lib/ai/voice-interview";

/** Launch minimums from the PRD. They fail the build only in launch mode. */
export const LAUNCH_MINIMUMS = {
  placementPerLevel: 5, // PL-1 (launch target is 6)
  stopsPerLevel: 5, // Roadmap engine: at least 5 stops per level
  interviewPerTopic: 5, // IQ-2
} as const;

/** Re-verify a resource whose last_verified is older than this many days. */
export const STALE_VERIFICATION_DAYS = 180;
/** IQ-8: a role's Top 25, of which at least 12 test judgement rather than definitions. */
export const TOP_INTERVIEW = 25;
export const TOP_PRACTICAL = 12;

export type ValidateOptions = {
  /** Today as YYYY-MM-DD in India. Passed in so tests are stable. */
  today: string;
  /** Launch mode turns coverage gaps and missing human sign-off into errors. */
  launch?: boolean;
};

export function validateBundle(bundle: Bundle, opts: ValidateOptions): Issue[] {
  const issues: Issue[] = [];
  const launchSeverity = opts.launch ? "error" : "warning";
  const add = (severity: Issue["severity"], file: string, message: string, rule?: string) =>
    issues.push({ severity, file, message, rule });
  const error = (file: string, message: string, rule?: string) => add("error", file, message, rule);
  const gap = (file: string, message: string, rule?: string) => add(launchSeverity, file, message, rule);

  // ---- goal and levels ---------------------------------------------------
  if (bundle.goals.length === 0) error("goals", "at least one goal is needed (goals/genai-engineer.yaml)");

  const levelIds = bundle.levels.map((l) => l.data.id);
  if (bundle.levels.length > 0 && levelIds.join() !== LEVEL_IDS.join()) {
    error(
      "levels/levels.yaml",
      `levels must be exactly ${LEVEL_IDS.join(", ")} in that order; found ${levelIds.join(", ") || "none"}`,
      "PL-1",
    );
  }

  // ---- topics (the roadmap outline) ---------------------------------------
  /** Topic id to the level it sits on. */
  const topicLevel = new Map<string, LevelId>();
  for (const { file, data: l } of bundle.levels) {
    for (const t of l.topics) {
      const first = topicLevel.get(t.id);
      if (first) error(file, `topic "${t.id}" is listed at ${first} and ${l.id}; a topic sits on one level`, "RM-1");
      else topicLevel.set(t.id, l.id);
    }
  }
  const hasTopics = topicLevel.size > 0;

  // ---- unique ids ---------------------------------------------------------
  const uniqueIds = (label: string, entries: Entry<{ id: string }>[]) => {
    const seen = new Map<string, string>();
    for (const e of entries) {
      const first = seen.get(e.data.id);
      if (first) error(e.file, `duplicate ${label} id "${e.data.id}" (also in ${first})`);
      else seen.set(e.data.id, e.file);
    }
  };
  uniqueIds("goal", bundle.goals);
  uniqueIds("stop", bundle.stops);
  uniqueIds("resource", bundle.resources);
  uniqueIds("placement question", bundle.placement);
  uniqueIds("check question", bundle.checks);
  uniqueIds("interview question", bundle.interview);
  uniqueIds("book", bundle.books);
  uniqueIds("glossary term", bundle.glossary);
  uniqueIds("guided project", bundle.projects);
  uniqueIds("drill", bundle.drills);
  uniqueIds("lab", bundle.labs);
  uniqueIds("guided paper", bundle.papers);
  uniqueIds("builder mission", bundle.missions);

  const resourceById = new Map(bundle.resources.map((r) => [r.data.id, r]));
  const stopById = new Map(bundle.stops.map((s) => [s.data.id, s]));
  const checkById = new Map(bundle.checks.map((c) => [c.data.id, c]));
  const bookIds = new Set(bundle.books.map((b) => b.data.id));

  // ---- resources ----------------------------------------------------------
  const urlOwner = new Map<string, string>();
  for (const { file, data: r } of bundle.resources) {
    const first = urlOwner.get(r.url);
    if (first) error(file, `same url as ${first}; one resource per link`);
    else urlOwner.set(r.url, file);

    for (const [field, date] of [
      ["last_verified", r.last_verified],
      ["price_checked_on", r.price_checked_on],
    ] as const) {
      if (date && daysBetween(opts.today, date) > 0) error(file, `${field} ${date} is in the future`, "ED-4");
    }
    if (daysBetween(r.last_verified, opts.today) > STALE_VERIFICATION_DAYS) {
      add("warning", file, `last_verified ${r.last_verified} is over ${STALE_VERIFICATION_DAYS} days old; open the page again`, "ED-1");
    }
    if (r.price_checked_on && daysBetween(r.price_checked_on, opts.today) > PRICE_STALE_DAYS) {
      add("warning", file, `price checked on ${r.price_checked_on} is over ${PRICE_STALE_DAYS} days old; the site will say "price may have changed"`, "RM-6");
    }
    if (!isHumanName(r.verified_by)) {
      gap(file, `verified_by "${r.verified_by}" is not a person; a human must open the page and confirm access and price`, "ED-4");
    }
  }

  // ---- stops --------------------------------------------------------------
  const referenced = new Set<string>();
  for (const { file, data: s } of bundle.stops) {
    const refs = [s.primary_resource, ...s.alternates, ...s.more, ...s.videos];
    if (new Set(refs).size !== refs.length) error(file, "primary_resource, alternates, more and videos must all be different");
    for (const id of s.videos) {
      const r = resourceById.get(id);
      if (r && (r.data.type !== "video" || !/youtu/.test(r.data.url))) error(file, `videos lists "${id}", which is not a YouTube video`, "RM-4");
    }
    if (new Set(s.books).size !== s.books.length) error(file, "books must all be different", "BK-5");
    for (const id of s.books) if (!bookIds.has(id)) error(file, `book "${id}" does not exist`, "BK-5");
    for (const id of refs) {
      referenced.add(id);
      if (!resourceById.has(id)) error(file, `resource "${id}" does not exist`, "RM-2");
    }

    if (s.check.type === "mcq") {
      const ids = s.check.question_ids;
      if (new Set(ids).size !== ids.length) error(file, "check.question_ids repeats a question");
      for (const qid of ids) {
        const q = checkById.get(qid);
        if (!q) error(file, `check question "${qid}" does not exist`, "IQ-5");
        else if (q.data.stop_id !== s.id) error(file, `check question "${qid}" belongs to stop "${q.data.stop_id}", not "${s.id}"`, "IQ-5");
      }
    }

    for (const tag of s.gap_tags) {
      const at = topicLevel.get(tag);
      if (hasTopics && !at) error(file, `gap tag "${tag}" is not a topic in levels/levels.yaml`, "RM-1");
      else if (at && levelIndex(at) > levelIndex(s.level)) {
        error(file, `gap tag "${tag}" is a ${at} topic, above this ${s.level} stop`, "RM-1");
      }
    }

    if (!isHumanName(s.reviewed_by)) {
      gap(file, `reviewed_by "${s.reviewed_by}" is not a person; a human must review this stop before launch`, "ED-9");
    }
    if (daysBetween(opts.today, s.reviewed_on) > 0) error(file, `reviewed_on ${s.reviewed_on} is in the future`, "ED-9");
  }

  // ---- lesson format and glossary -----------------------------------------
  const termIds = new Set(bundle.glossary.map((g) => g.data.id));
  for (const { file, data: s } of bundle.stops) {
    // RM-14: every ```flow diagram must parse, so a broken one never reaches a lesson.
    for (const m of s.body.matchAll(/^```flow\n([\s\S]*?)^```/gm)) {
      try {
        parseFlow(m[1]);
      } catch (e) {
        error(file, `diagram: ${e instanceof Error ? e.message : String(e)}`, "RM-14");
      }
    }
    // DG-1: so must the other diagram kinds.
    for (const d of diagramBlocks(s.body)) {
      try {
        parseBlock(d.kind, d.src);
      } catch (e) {
        error(file, `${d.kind} diagram: ${e instanceof Error ? e.message : String(e)}`, "DG-1");
      }
    }
    // FG-1: and every animated figure, so a step never points at something that is not there.
    for (const src of figureBlocks(s.body)) {
      try {
        parseFigure(src);
      } catch (e) {
        error(file, `figure: ${e instanceof Error ? e.message : String(e)}`, "FG-1");
      }
    }
    for (const t of s.key_terms) if (!termIds.has(t)) error(file, `key term "${t}" is not in the glossary`);
    if (s.format === "brief") {
      gap(file, `lesson "${s.id}" is still a brief; write it as an explainer`, "RM-2");
      continue;
    }
    const headings = [...s.body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
    const missing = EXPLAINER_SECTIONS.filter((h) => !headings.includes(h));
    if (missing.length) error(file, `an explainer needs the sections ${EXPLAINER_SECTIONS.join(", ")}; missing ${missing.join(", ")}`);
    else if (EXPLAINER_SECTIONS.map((h) => headings.indexOf(h)).some((at, i, all) => i > 0 && at < all[i - 1])) {
      error(file, `explainer sections must come in the order ${EXPLAINER_SECTIONS.join(", ")}`);
    }
    // EX-1: an expert lesson is a deep lesson at the ladder's top, with the mechanism, its production failures
    // and its primary sources.
    if (s.tier === "expert") {
      if (s.format !== "deep" || s.level !== "P3") error(file, "an expert lesson is a deep lesson at level P3", "EX-1");
      const lacking = EXPERT_SECTIONS.filter((h) => !headings.includes(h));
      if (lacking.length) error(file, `an expert lesson needs the sections ${EXPERT_SECTIONS.join(", ")}; missing ${lacking.join(", ")}`, "EX-1");
    }
    // DG-1: the newer diagram blocks are drawings, not prose, so they do not count towards a lesson's length,
    // and neither does a flowchart's takeaway line.
    // PG-8 follow-up (17 Dec): a code block's "# Try it" lines only call what the block defines, so they are not
    // prose either.
    const words = wordCount(
      s.body
        .replace(/^```(compare|layers|stat|beforeafter|cycle|figure)[^\S\n]*\n[\s\S]*?^```/gm, "")
        .replace(/^# Try it\n[\s\S]*?(?=^```)/gm, "")
        .replace(/^takeaway:.*$/gm, ""),
    );
    if (s.format === "explainer") {
      if (words < EXPLAINER_MIN_WORDS || words > EXPLAINER_MAX_WORDS) {
        error(file, `an explainer is ${EXPLAINER_MIN_WORDS} to ${EXPLAINER_MAX_WORDS} words; this one is ${words}`);
      }
      gap(file, `lesson "${s.id}" is a short explainer; rewrite it as a deep lesson`, "RM-2");
      continue;
    }
    // Deep lessons: longer, with a text diagram and a table, like a roadmap.sh pack lesson.
    if (words < DEEP_MIN_WORDS || words > DEEP_MAX_WORDS) {
      error(file, `a deep lesson is ${DEEP_MIN_WORDS} to ${DEEP_MAX_WORDS} words; this one is ${words}`);
    }
    if (!/^```(text|flow|compare|layers|stat|beforeafter|cycle)\n/m.test(s.body)) error(file, "a deep lesson has at least one diagram, in a ```flow block (RM-14)");
    if (!/^\|.+\|\s*\n\|[\s:|-]+\|/m.test(s.body)) error(file, "a deep lesson has at least one table");
    if (/^# /m.test(s.body.replace(/^```[\s\S]*?^```/gm, ""))) error(file, "lesson text starts its headings at ##");
  }
  // IP-1, IP-2: patterns and designs link only to things that exist, and their diagrams parse.
  {
    const qIds = new Set(bundle.interview.map((x) => x.data.id));
    const lessonIds = new Set(bundle.stops.map((x) => x.data.id));
    const patternIds = new Set(bundle.patterns.map((x) => x.data.id));
    const check = (file: string, kind: string, ids: string[], known: Set<string>) => {
      for (const id of ids) if (!known.has(id)) error(file, `${kind} "${id}" does not exist`, "IP-1");
    };
    const flow = (file: string, src: string) => {
      try {
        parseFlow(src);
      } catch (e) {
        error(file, `diagram: ${e instanceof Error ? e.message : String(e)}`, "IP-1");
      }
    };
    for (const { file, data: p } of bundle.patterns) {
      check(file, "question", p.questions, qIds);
      check(file, "lesson", p.lessons, lessonIds);
      flow(file, p.flow);
    }
    for (const { file, data: d } of bundle.designs) {
      check(file, "question", d.questions, qIds);
      check(file, "lesson", d.lessons, lessonIds);
      check(file, "pattern", d.patterns, patternIds);
      flow(file, d.architecture);
    }
  }
  // VID-1: an explainer script belongs to a lesson, its stage cues line up, and its narration runs about 3 to 4 minutes
  // (380 to 650 words at a teacher's pace of about 150 words a minute). Until a person signs it off, it is a gap.
  {
    const lessons = new Set(bundle.stops.map((x) => x.data.id));
    for (const { file, data: e } of bundle.explainers) {
      if (!lessons.has(e.id)) error(file, `lesson "${e.id}" does not exist`, "VID-1");
      const words = e.scenes.reduce((n, sc) => n + wordCount(sc.say), 0);
      if (words < 380 || words > 650) error(file, `the narration is ${words} words; keep it to 380 to 650 (about 3 to 4 minutes)`, "VID-1");
      // Every cue phrase is in its part's narration, in order; every arrow, vector and change names a thing shown before.
      const shown = new Set<string>();
      e.scenes.forEach((sc, i) => {
        const cues = cueIndexes(sc.say, sc.beats.map((b) => b.at));
        cues.forEach((at, k) => {
          if (at < 0) error(file, `part ${i + 1}: cue "${sc.beats[k].at}" is not in the narration after the cue before it`, "VID-1");
        });
        // Owner, 9 Dec: never a blank screen under the voice. The video opens on its first words, and a pan lands on something.
        if (i === 0 && cues[0] > 2) error(file, `part 1: the first beat must start within the first three words, not at "${sc.beats[0].at}"`, "VID-1");
        sc.beats.forEach((b) => {
          if (b.do.some((op) => "pan" in op) && !b.do.some((op) => "show" in op || "become" in op)) error(file, `part ${i + 1}: the beat at "${b.at}" pans to an empty screen; show something in the same beat`, "VID-1");
        });
        for (const op of sc.beats.flatMap((b) => b.do)) {
          const refs: string[] = [];
          if ("show" in op || "become" in op) {
            const t = "show" in op ? op.show : op.become.into;
            if ("become" in op) refs.push(op.become.id);
            if (t.type === "arrow") refs.push(t.from, t.to);
            if (t.type === "vector" || t.type === "angle" || t.type === "mark") refs.push(t.on);
            if (shown.has(t.id)) error(file, `part ${i + 1}: "${t.id}" is shown twice`, "VID-1");
            shown.add(t.id);
          } else if ("hide" in op) refs.push(...[op.hide].flat());
          else if ("move" in op) refs.push(op.move.id);
          else if ("tone" in op) refs.push(op.tone.id);
          else if ("strike" in op) refs.push(op.strike);
          for (const r of refs) if (!shown.has(r)) error(file, `part ${i + 1}: "${r}" is used before it is shown`, "VID-1");
        }
      });
      if (!isHumanName(e.reviewed_by)) gap(file, `explainer "${e.id}" is not reviewed by a person yet`, "VID-1");
    }
  }
  // CS-1: a cheatsheet points only at lessons that exist, and each id is used once.
  const stopIds = new Set(bundle.stops.map((x) => x.data.id));
  const sheetIds = new Set<string>();
  for (const { file, data: c } of bundle.cheatsheets) {
    if (sheetIds.has(c.id)) error(file, `cheatsheet id "${c.id}" is used twice`, "CS-1");
    sheetIds.add(c.id);
    for (const l of c.lessons) if (!stopIds.has(l)) error(file, `lesson "${l}" does not exist`, "CS-1");
  }
  // LT-1: a translation follows its English lesson part for part, so the page can line them up.
  const lessonById = new Map(bundle.stops.map((x) => [x.data.id, x.data]));
  const sectionCount = (body: string) => (body.match(/^## /gm) ?? []).length;
  const seenLang = new Set<string>();
  for (const { file, data: t } of bundle.translations) {
    const en = lessonById.get(t.id);
    if (!en) {
      error(file, `lesson "${t.id}" does not exist`, "LT-1");
      continue;
    }
    if (seenLang.has(`${t.lang}:${t.id}`)) error(file, `"${t.id}" has two ${t.lang} translations`, "LT-1");
    seenLang.add(`${t.lang}:${t.id}`);
    // DG-3: a translation's diagrams parse, and it carries the same newer diagrams as the English lesson.
    for (const m of t.body.matchAll(/^```flow\n([\s\S]*?)^```/gm)) {
      try {
        parseFlow(m[1]);
      } catch (e) {
        error(file, `diagram: ${e instanceof Error ? e.message : String(e)}`, "DG-3");
      }
    }
    const tBlocks = diagramBlocks(t.body);
    for (const d of tBlocks) {
      try {
        parseBlock(d.kind, d.src);
      } catch (e) {
        error(file, `${d.kind} diagram: ${e instanceof Error ? e.message : String(e)}`, "DG-3");
      }
    }
    // FG-1: a translation carries the English lesson's figures at the same places (in English until FG-4).
    const tFigures = figureBlocks(t.body);
    for (const src of tFigures) {
      try {
        parseFigure(src);
      } catch (e) {
        error(file, `figure: ${e instanceof Error ? e.message : String(e)}`, "FG-1");
      }
    }
    if (tFigures.length !== figureBlocks(en.body).length) error(file, `has ${tFigures.length} figures; the English lesson has ${figureBlocks(en.body).length}`, "FG-1");
    const kinds = (list: { kind: string }[]) => list.map((d) => d.kind).join(", ") || "none";
    if (kinds(tBlocks) !== kinds(diagramBlocks(en.body))) error(file, `has diagrams ${kinds(tBlocks)}; the English lesson has ${kinds(diagramBlocks(en.body))}`, "DG-3");
    if (t.flashcards.length !== en.flashcards.length) error(file, `has ${t.flashcards.length} flashcards; the English lesson has ${en.flashcards.length}`, "LT-1");
    if (Boolean(t.exercise) !== Boolean(en.exercise) || (t.exercise && en.exercise && t.exercise.questions.length !== en.exercise.questions.length))
      error(file, "its Try it exercise must have the same questions as the English lesson", "LT-1");
    if (en.explain_in_interview && !t.explain_in_interview) error(file, "has no explain_in_interview; the English lesson has one", "LS-4");
    if (sectionCount(t.body) !== sectionCount(en.body)) error(file, `has ${sectionCount(t.body)} parts (## headings); the English lesson has ${sectionCount(en.body)}`, "LT-1");
  }
  // SO-1: a testimonial's short version is only the person's own words: every piece between
  // the "…" marks must appear in the full quote.
  const squash = (t: string) => t.replace(/\s+/g, " ").trim();
  for (const { file, data: t } of bundle.testimonials) {
    // OS-1: an outcome is shown only with the date the learner confirmed it and agreed to share it.
    if (Boolean(t.outcome) !== Boolean(t.outcome_on)) error(file, `testimonial "${t.name}": an outcome needs outcome_on (the date the learner confirmed it), and outcome_on needs an outcome`, "OS-1");
    if (t.proof && !t.outcome) error(file, `testimonial "${t.name}": proof needs a confirmed outcome`, "OS-2");
    if (!t.excerpt) continue;
    for (const piece of t.excerpt.split("…").map(squash).filter(Boolean)) {
      if (!squash(t.quote).includes(piece)) error(file, `testimonial "${t.name}": the excerpt "${piece.slice(0, 40)}…" is not word for word in the quote`, "SO-1");
    }
  }
  // AQ-2: the sample report links only to real lessons, roadmaps and bank questions, and its verdict follows its score
  // the way a real report's does (verdictFor), so the sample never shows what a real report could not.
  if (bundle.sampleReport) {
    const file = "interview/sample-report.yaml";
    const s = bundle.sampleReport;
    const stopIds = new Set(bundle.stops.map((x) => x.data.id));
    const questionIds = new Set(bundle.interview.map((x) => x.data.id));
    if (!bundle.goals.some((g) => g.data.id === s.path)) error(file, `path "${s.path}" is not a roadmap in goals/`, "AQ-2");
    for (const q of s.report.questions) if (!questionIds.has(q.questionId)) error(file, `question "${q.questionId}" is not in questions/interview`, "AQ-2");
    for (const [q, stop] of Object.entries(s.lessons)) {
      if (!s.report.questions.some((x) => x.questionId === q)) error(file, `lessons: "${q}" is not one of the report's questions`, "AQ-2");
      if (!stopIds.has(stop)) error(file, `lessons: "${stop}" is not a lesson in stops/`, "AQ-2");
    }
    if (s.report.verdict.key !== verdictFor(s.report.score)) error(file, `a score of ${s.report.score} gives the verdict "${verdictFor(s.report.score)}", not "${s.report.verdict.key}"`, "AQ-2");
    if (s.report.verdict.label !== VERDICT_LABEL[s.report.verdict.key]) error(file, `the verdict label must be "${VERDICT_LABEL[s.report.verdict.key]}"`, "AQ-2");
  }
  for (const { file, data: g } of bundle.glossary) {
    for (const r of g.related) {
      if (r === g.id) error(file, "a term cannot be related to itself");
      else if (!termIds.has(r)) error(file, `related term "${r}" is not in the glossary`);
    }
    if (!isHumanName(g.reviewed_by)) gap(file, `reviewed_by "${g.reviewed_by}" is not a person; a human must review this term`, "ED-9");
  }

  for (const { file, data: r } of bundle.resources) {
    // VD-2: a video course is listed on /videos even when no lesson links it.
    if (!referenced.has(r.id) && !r.tags.includes(VIDEO_COURSE_TAG)) add("warning", file, `resource "${r.id}" is not used by any stop`);
  }

  // ---- paths --------------------------------------------------------------
  const onAPath = new Set<string>();
  for (const { file, data: g } of bundle.goals) {
    const seen = new Set<string>();
    const stageIds = g.stages.map((st) => st.id);
    if (new Set(stageIds).size !== stageIds.length) error(file, "stage ids must be unique");
    if (g.layout === "levels" && stageIds.join() !== LEVEL_IDS.join()) {
      error(file, `a path laid out by level needs stages ${LEVEL_IDS.join(", ")} in that order`, "RM-1");
    }
    if (g.try && !g.stages.some((st) => st.lessons.includes(g.try!.lesson))) error(file, `try: lesson "${g.try.lesson}" is not on this path`, "HD-14");
    for (const st of g.stages) {
      if (g.layout === "stages" && (!st.title || !st.summary)) error(file, `stage "${st.id}" needs a title and a summary`);
      if (g.layout === "stages" && LEVEL_IDS.includes(st.id as LevelId)) error(file, `stage "${st.id}" is a level id; use a name`);
      if (g.layout === "stages" && st.lessons.length === 0 && st.planned.length === 0) error(file, `stage "${st.id}" has no lessons and nothing planned`);
      for (const id of st.lessons) {
        const lesson = stopById.get(id);
        if (!lesson) error(file, `lesson "${id}" does not exist`, "RM-2");
        else if (g.layout === "levels" && lesson.data.level !== st.id) {
          error(file, `lesson "${id}" is a ${lesson.data.level} lesson, listed at ${st.id}`, "RM-1");
        }
        if (seen.has(id)) error(file, `lesson "${id}" is listed twice on this path`);
        seen.add(id);
        onAPath.add(id);
      }
      if (st.planned.length > 0) gap(file, `stage "${st.id}" has ${st.planned.length} planned topics with no lesson yet`, "RM-2");
    }
  }
  for (const { file, data: s } of bundle.stops) {
    if (bundle.goals.length > 0 && !onAPath.has(s.id)) add("warning", file, `lesson "${s.id}" is not on any path`);
  }

  // ---- questions ----------------------------------------------------------
  const usedChecks = new Set(
    bundle.stops.flatMap((s) => (s.data.check.type === "mcq" ? s.data.check.question_ids : [])),
  );
  for (const { file, data: q } of bundle.checks) {
    if (!stopById.has(q.stop_id)) error(file, `stop "${q.stop_id}" does not exist`, "IQ-5");
    else if (!usedChecks.has(q.id)) add("warning", file, `check question "${q.id}" is not used by its stop`);
  }
  for (const { file, data: q } of bundle.interview) {
    if (!stopById.has(q.stop_id)) error(file, `stop "${q.stop_id}" does not exist`, "IQ-2");
  }

  const reviewed = [...bundle.placement, ...bundle.checks, ...bundle.interview];
  for (const { file, data: q } of reviewed) {
    if (!isHumanName(q.reviewed_by)) {
      gap(file, `reviewed_by "${q.reviewed_by}" is not a person; a human must review this question before launch`, "IQ-6");
    }
    if (daysBetween(opts.today, q.reviewed_on) > 0) error(file, `reviewed_on ${q.reviewed_on} is in the future`, "IQ-6");
  }

  // ---- certifications -----------------------------------------------------
  const resourceIds = new Set(bundle.resources.map((r) => r.data.id));
  const goalIds = new Set(bundle.goals.map((g) => g.data.id));
  for (const { file, data: c } of bundle.certifications) {
    for (const id of c.prep) if (!resourceIds.has(id)) error(file, `prep resource "${id}" does not exist`, "RM-2");
    for (const id of c.paths) if (!goalIds.has(id)) error(file, `path "${id}" does not exist`);
    if (c.fee_checked_on && daysBetween(c.fee_checked_on, opts.today) > PRICE_STALE_DAYS) {
      gap(file, `fee checked on ${c.fee_checked_on}; check it again`, "RM-6");
    }
    if (!isHumanName(c.verified_by)) gap(file, `verified_by "${c.verified_by}" is not a person; a human must confirm the exam page`, "ED-4");
  }

  // ---- career switch (SW-1) -------------------------------------------------
  for (const { file, data: w } of bundle.switches) {
    for (const r of w.roles) if (!goalIds.has(r.path)) error(file, `role "${r.path}" is not a roadmap`, "SW-1");
    for (const id of w.known_lessons) if (!stopIds.has(id)) error(file, `known lesson "${id}" does not exist`, "SW-1");
    if (new Set(w.roles.map((r) => r.path)).size !== w.roles.length) error(file, "a role is listed twice", "SW-1");
    // ADS-1: the line on the first screen is a real learner's, word for word.
    if (!bundle.testimonials.some((t) => t.data.name === w.voice.name && squash(t.data.quote).includes(squash(w.voice.words)))) error(file, `the line from "${w.voice.name}" is not word for word in their testimonial`, "ADS-1");
    for (const id of w.sprint_projects) if (!bundle.projects.some((p) => p.data.id === id)) error(file, `sprint project "${id}" does not exist`, "SP-2");
    if (new Set(w.sprint_projects).size !== 3) error(file, "a sprint project is listed twice", "SP-2");
  }

  // ---- capstones and comparisons (CP-1, CP-3) ---------------------------------
  const { capstones, comparisons, resumeSample, answers } = bundle.site;
  if (capstones) {
    const file = SITE_FILES.capstones.file;
    const known = new Set(bundle.projects.map((p) => p.data.id));
    for (const id of goalIds) if (!capstones.roles[id]) error(file, `role "${id}" has no capstones`, "CP-1");
    for (const [role, ids] of Object.entries(capstones.roles)) {
      if (!goalIds.has(role)) error(file, `role "${role}" is not a roadmap`, "CP-1");
      if (new Set(ids).size !== 3) error(file, `role "${role}" lists a capstone twice`, "CP-1");
      for (const id of ids) {
        if (!known.has(id)) error(file, `project "${id}" does not exist`, "CP-1");
        if (!capstones.acceptance[id]) error(file, `project "${id}" has no acceptance lines`, "CP-1");
      }
    }
    for (const id of Object.keys(capstones.acceptance)) if (!known.has(id)) error(file, `project "${id}" does not exist`, "CP-1");
    if (!isHumanName(capstones.reviewed_by)) gap(file, "no person has reviewed the acceptance lines yet", "ED-4");
  }
  if (comparisons) {
    const file = SITE_FILES.comparisons.file;
    for (const p of comparisons.pages) if (daysBetween(p.checked_on, opts.today) > PRICE_STALE_DAYS) gap(file, `${p.id} was checked on ${p.checked_on}; check it again`, "CP-3");
    if (!isHumanName(comparisons.reviewed_by)) gap(file, "no person has reviewed the comparisons yet", "ED-4");
  }
  if (resumeSample && !isHumanName(resumeSample.reviewed_by)) gap(SITE_FILES.resumeSample.file, "no person has reviewed the sample resume yet", "ED-4");
  if (answers && !isHumanName(answers.reviewed_by)) gap(SITE_FILES.answers.file, "no person has reviewed the search answers yet", "ED-4");

  // ---- expert tier and its practice (EX-1 to EX-3) ---------------------------
  const drillIds = new Set(bundle.drills.map((d) => d.data.id));
  const labIds = new Set(bundle.labs.map((l) => l.data.id));
  const paperIds = new Set(bundle.papers.map((p) => p.data.id));
  const missionIds = new Set(bundle.missions.map((m) => m.data.id));
  const practiced = new Set<string>();
  for (const { file, data: g } of bundle.goals) {
    const moduleIds = g.expert.map((m) => m.id);
    if (new Set(moduleIds).size !== moduleIds.length) error(file, "an expert module id is used twice", "EX-1");
    for (const m of g.expert) {
      for (const id of m.lessons) {
        const st = stopById.get(id);
        // A module may name lessons still being written; a written one must be an expert lesson.
        if (st && st.data.tier !== "expert") error(file, `expert module "${m.id}" lists "${id}", which is not an expert lesson`, "EX-1");
      }
      if (!m.lessons.some((id) => stopById.has(id))) gap(file, `expert module "${m.id}" has no written lesson yet`, "EX-1");
      for (const id of m.drills) if (!drillIds.has(id)) error(file, `expert module "${m.id}" lists drill "${id}", which does not exist`, "EX-2");
      for (const id of m.labs) if (!labIds.has(id)) error(file, `expert module "${m.id}" lists lab "${id}", which does not exist`, "EX-3");
      for (const id of m.papers) if (!paperIds.has(id)) error(file, `expert module "${m.id}" lists paper "${id}", which does not exist`, "EX-7");
      for (const id of m.missions) if (!missionIds.has(id)) error(file, `expert module "${m.id}" lists builder mission "${id}", which does not exist`, "EX-8");
      for (const id of [...m.drills, ...m.labs, ...m.papers, ...m.missions]) practiced.add(id);
    }
  }
  const practiceChecks = (file: string, p: { id: string; paths: string[]; lessons: string[]; reviewed_by: string; reviewed_on: string }, rule: string) => {
    if (!practiced.has(p.id)) error(file, `"${p.id}" is in no roadmap's expert track`, rule);
    for (const id of p.paths) if (!goalIds.has(id)) error(file, `role "${id}" is not a roadmap`, rule);
    for (const id of p.lessons) if (!stopById.has(id)) error(file, `lesson "${id}" does not exist`, rule);
    if (!isHumanName(p.reviewed_by)) gap(file, `reviewed_by "${p.reviewed_by}" is not a person; a human must review this`, "ED-9");
    if (daysBetween(opts.today, p.reviewed_on) > 0) error(file, `reviewed_on ${p.reviewed_on} is in the future`, "ED-9");
  };
  for (const { file, data: d } of bundle.drills) {
    practiceChecks(file, d, "EX-2");
    if (d.causes.filter((c) => c.correct).length !== 1) error(file, "a drill has exactly one correct cause", "EX-2");
    if (!d.fixes.some((f) => f.needed)) error(file, "a drill needs at least one needed fix", "EX-2");
    if (d.fixes.some((f) => f.needed && f.harmful)) error(file, "a needed fix cannot also be harmful", "EX-2");
    for (const list of [d.artefacts, d.causes, d.fixes]) if (new Set(list.map((x) => x.id)).size !== list.length) error(file, "ids inside a drill must be unique", "EX-2");
  }
  for (const { file, data: l } of bundle.labs) {
    practiceChecks(file, l, "EX-3");
    const [one, two, three] = l.metric.targets;
    const up = l.metric.higher_is_better;
    if (!(up ? l.metric.baseline < one && one < two && two < three : l.metric.baseline > one && one > two && two > three)) {
      error(file, "a lab's baseline and its three targets must step in the direction higher_is_better says", "EX-3");
    }
  }

  for (const { file, data: p } of bundle.papers) {
    practiceChecks(file, p, "EX-7");
    if (new Set(p.sections.map((x) => x.id)).size !== p.sections.length) error(file, "section ids must be unique", "EX-7");
    for (const q of p.sections.flatMap((x) => x.questions)) {
      if (!q.options.some((o) => o.id === q.correct)) error(file, `question "${q.stem.slice(0, 40)}" has no option "${q.correct}"`, "EX-7");
      if (new Set(q.options.map((o) => o.id)).size !== q.options.length) error(file, "option ids must be unique in a question", "EX-7");
    }
  }
  for (const { file, data: m } of bundle.missions) {
    practiceChecks(file, m, "EX-8");
    const options = m.slots.flatMap((x) => x.options);
    const ids = new Set(options.map((o) => o.id));
    if (ids.size !== options.length) error(file, "option ids must be unique across a mission", "EX-8");
    for (const o of options) for (const ref of [...o.needs, ...o.boosts.map((b) => b.with)]) if (!ids.has(ref)) error(file, `option "${o.id}" refers to "${ref}", which is no option here`, "EX-8");
    if (m.better.quality < m.limits.quality || m.better.cost > m.limits.cost) error(file, "the better targets must be at least as hard as the limits", "EX-8");
    // SA-2: a learner who asks well can find every question that matters, and the twist has one right change.
    if (m.case) {
      if (m.case.questions.filter((q) => q.changes_design).length !== ASK_PICKS) error(file, `exactly ${ASK_PICKS} of a case's questions must change the design`, "SA-2");
      if (m.case.twist.options.filter((o) => o.right).length !== 1) error(file, "exactly one of a case's twist options must be right", "SA-2");
      for (const list of [m.case.questions, m.case.twist.options]) if (new Set(list.map((x) => x.id)).size !== list.length) error(file, "ids must be unique inside a case step", "SA-2");
    }
    // A mission starts unsolved and can be won.
    if (missionStars(m, simulate(m, defaultChoices(m))) > 0) error(file, "the default blocks already win a star", "EX-8");
    else if (bestStars(m) < 3) error(file, "no combination of blocks wins three stars", "EX-8");
  }

  // ---- guided projects (GP-1, GP-4) ---------------------------------------
  const projectById = new Map(bundle.projects.map((p) => [p.data.id, p]));
  const guided = new Set<string>();
  for (const { file, data: g } of bundle.goals) {
    for (const st of g.stages) {
      if (!st.guide) continue;
      const guide = projectById.get(st.guide);
      if (!guide) error(file, `stage "${st.id}" links guided project "${st.guide}", which does not exist`, "GP-4");
      else if (st.project && st.project.title !== guide.data.title) {
        error(file, `stage "${st.id}" project "${st.project.title}" and its guide "${guide.data.title}" must have the same title`, "GP-4");
      }
      guided.add(st.guide);
    }
  }
  for (const { file, data: p } of bundle.projects) {
    if (!guided.has(p.id)) error(file, `guided project "${p.id}" is not linked from any path stage`, "GP-4");
    for (const id of p.lessons) if (!stopById.has(id)) error(file, `lesson "${id}" does not exist`, "GP-1");
    if (new Set(p.lessons).size !== p.lessons.length) error(file, "a lesson is listed twice", "GP-1");
    const titles = p.steps.map((st) => st.title);
    if (new Set(titles).size !== titles.length) error(file, "step titles must be unique", "GP-1");
    if (/https?:\/\//.test(JSON.stringify([p.steps, p.rubric, p.summary]))) {
      error(file, "guided projects link to lessons and courses, not to raw web addresses", "GP-1");
    }
    if (!isHumanName(p.reviewed_by)) gap(file, `reviewed_by "${p.reviewed_by}" is not a person; a human must review this project`, "ED-9");
    if (daysBetween(opts.today, p.reviewed_on) > 0) error(file, `reviewed_on ${p.reviewed_on} is in the future`, "ED-9");
  }

  // ---- IQ-8: each role's Top 25 interview questions -------------------------
  const interviewById = new Map(bundle.interview.map((q) => [q.data.id, q.data]));
  for (const { file, data: g } of bundle.goals) {
    if (g.after && (g.after === g.id || !goalIds.has(g.after))) error(file, `after "${g.after}" is not another roadmap in goals/`, "SA-1");
    const top = g.top_interview;
    if (top.length === 0) {
      gap(file, `no Top ${TOP_INTERVIEW} interview questions yet`, "IQ-8");
      continue;
    }
    if (top.length !== TOP_INTERVIEW) {
      error(file, `top_interview lists ${top.length} questions; a role needs exactly ${TOP_INTERVIEW}`, "IQ-8");
      continue;
    }
    if (new Set(top).size !== top.length) error(file, "top_interview lists a question twice", "IQ-8");
    const lessons = new Set(g.stages.flatMap((st) => st.lessons));
    let practical = 0;
    for (const id of top) {
      const q = interviewById.get(id);
      if (!q) {
        error(file, `top_interview question "${id}" does not exist`, "IQ-8");
        continue;
      }
      if (!q.example) error(file, `top_interview question "${id}" needs an example to tell in the interview`, "IQ-8");
      if (!lessons.has(q.stop_id)) error(file, `top_interview question "${id}" links lesson "${q.stop_id}", which is not on this path`, "IQ-8");
      if (q.kind !== "concept") practical++;
    }
    if (practical < TOP_PRACTICAL) error(file, `top_interview has ${practical} scenario, use-case or real-life questions; it needs at least ${TOP_PRACTICAL}`, "IQ-8");
  }

  // ---- blog ---------------------------------------------------------------
  for (const { file, data: b } of bundle.blog) {
    if (b.updated_on < b.published_on) error(file, "updated_on is before published_on");
    if (daysBetween(opts.today, b.published_on) > 0) error(file, `published_on ${b.published_on} is in the future`);
    for (const id of b.related_paths) if (!goalIds.has(id)) error(file, `related path "${id}" does not exist`);
    for (const id of b.related_lessons) if (!stopById.has(id)) error(file, `related lesson "${id}" does not exist`);
    // SE-22: <RoleTable /> on a line of its own is the one component a guide may use.
    if (/[{<]/.test(b.body.replace(/^<RoleTable \/>$/m, "").replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, ""))) {
      error(file, "use no { or < outside code; MDX reads them as code");
    }
    if (!isHumanName(b.reviewed_by)) gap(file, `reviewed_by "${b.reviewed_by}" is not a person; a human must review this article`, "ED-9");
  }

  // ---- PL-4: every gap tag maps to a review stop ---------------------------
  for (const { file, data: q } of bundle.placement) {
    for (const tag of q.topic_tags) {
      const at = topicLevel.get(tag);
      if (hasTopics && at !== q.level) {
        error(file, at ? `topic tag "${tag}" is a ${at} topic, not ${q.level}` : `topic tag "${tag}" is not a topic in levels/levels.yaml`, "RM-1");
      }
      const covered = bundle.stops.some(
        (s) => levelIndex(s.data.level) <= levelIndex(q.level) && s.data.gap_tags.includes(tag),
      );
      if (!covered) gap(file, `topic tag "${tag}" has no review stop at ${q.level} or below`, "PL-4");
    }
  }

  // ---- coverage -----------------------------------------------------------
  for (const level of LEVEL_IDS) {
    const placement = bundle.placement.filter((q) => q.data.level === level).length;
    const stops = bundle.stops.filter((s) => s.data.level === level).length;
    if (placement < LAUNCH_MINIMUMS.placementPerLevel) {
      gap(`coverage/${level}`, `${placement} placement questions at ${level}; launch needs at least ${LAUNCH_MINIMUMS.placementPerLevel}`, "PL-1");
    }
    if (stops < LAUNCH_MINIMUMS.stopsPerLevel) {
      gap(`coverage/${level}`, `${stops} stops at ${level}; launch needs at least ${LAUNCH_MINIMUMS.stopsPerLevel}`, "RM-2");
    }
  }
  for (const { data: l } of bundle.levels) {
    for (const t of l.topics) {
      if (t.optional) continue;
      const taught = bundle.stops.some((s) => s.data.level === l.id && s.data.gap_tags.includes(t.id));
      if (!taught) gap(`coverage/${l.id}`, `core topic "${t.id}" has no stop at ${l.id} yet`, "RM-2");
    }
  }
  for (const { id: topic } of INTERVIEW_TOPICS) {
    const n = bundle.interview.filter((q) => q.data.topic === topic).length;
    if (n < LAUNCH_MINIMUMS.interviewPerTopic) {
      gap(`coverage/interview/${topic}`, `${n} interview questions on "${topic}"; launch needs at least ${LAUNCH_MINIMUMS.interviewPerTopic}`, "IQ-2");
    }
  }

  return issues;
}

export type LevelCoverage = {
  level: LevelId;
  stops: number;
  stopHours: number;
  draftHours: number | undefined;
  resources: number;
  placement: number;
  checks: number;
};

/** Counts per level, for the validate report. */
export function coverage(bundle: Bundle): LevelCoverage[] {
  const stopLevelById = new Map(bundle.stops.map((s) => [s.data.id, s.data.level]));
  return LEVEL_IDS.map((level) => {
    const stops = bundle.stops.filter((s) => s.data.level === level);
    return {
      level,
      stops: stops.length,
      stopHours: stops.reduce((sum, s) => sum + s.data.hours, 0),
      draftHours: bundle.levels.find((l) => l.data.id === level)?.data.draft_hours,
      resources: bundle.resources.filter((r) => r.data.level === level).length,
      placement: bundle.placement.filter((q) => q.data.level === level).length,
      checks: bundle.checks.filter((c) => stopLevelById.get(c.data.stop_id) === level).length,
    };
  });
}
