// Content schemas. The field names are the contract in the PRD data model
// (docs/PRD.md, "Data model"); add fields if needed but do not rename them.
// Every object is strict, so a misspelled field in a YAML file fails the build.
import { z } from "zod";
import type { VoiceReport } from "@/lib/ai/voice-interview";
import { INTERVIEW_TOPIC_IDS } from "@/lib/interview-topics";
import { LEVEL_IDS } from "@/lib/levels";
import { THEME_IDS } from "@/lib/themes";

/**
 * ED-1: hard cap for a paid resource, "about 10 US dollars". This is an
 * assumption about the exchange rate; recheck it and change it here.
 */
export const PRICE_CAP_INR = 900;

/** IQ-1 and RM-2 word limits. */
export const SHORT_ANSWER_MAX_WORDS = 60;
export const WHY_IT_MATTERS_MAX_WORDS = 60;

export const wordCount = (text: string): number => text.trim().split(/\s+/).filter(Boolean).length;

/** The sections an explainer lesson's body has, as level-2 headings, in this order. */
export const EXPLAINER_SECTIONS = ["What it is", "How it works", "A worked example", "Common mistakes", "Practice"] as const;
/** EX-1: the extra sections an expert lesson must have, anywhere between the explainer sections. */
export const EXPERT_SECTIONS = ["Under the hood", "How it fails in production", "Original sources"] as const;
export const EXPLAINER_MIN_WORDS = 500;
export const EXPLAINER_MAX_WORDS = 1500;
/** A deep lesson has the same sections, written at roadmap.sh-pack depth, with a diagram and a table. */
export const DEEP_MIN_WORDS = 1000;
export const DEEP_MAX_WORDS = 3000;
export const FLASHCARD_ANSWER_MAX_WORDS = 70;
export const GLOSSARY_DEFINITION_MAX_WORDS = 45;

const IsoDate = z.iso.date();
const Slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, numbers and single hyphens");
const Text = z.string().trim().min(1, "must not be empty");
const HttpsUrl = z.url().refine((u) => u.startsWith("https://"), "must be an https URL");

export const Level = z.enum(LEVEL_IDS);
export const Cost = z.enum(["free", "free_cert_paid", "paid"]);

// ---------------------------------------------------------------- review ---

/** ED-9 / IQ-6: AI-assisted drafts must be flagged and signed off by a person. */
const reviewShape = {
  drafted_with_ai: z.boolean(),
  reviewed_by: Text,
  reviewed_on: IsoDate,
};

// -------------------------------------------------------------- resources ---

/** VD-2: the tag that marks a resource as a video course: on the lesson's Watch & learn panel and the Video courses tab of /videos. */
export const VIDEO_COURSE_TAG = "video-course";

export const Resource = z
  .strictObject({
    id: Slug,
    title: Text,
    provider: Text,
    url: HttpsUrl,
    type: z.enum(["course", "video", "article", "book", "repo", "tool", "docs"]),
    level: Level,
    cost: Cost,
    price_inr: z.number().int().positive().optional(), // required when cost is "paid"
    price_checked_on: IsoDate.optional(), // required when price_inr is set
    exception_reason: Text.optional(), // required above the price cap
    hours: z.number().positive(),
    language: z.string().default("en"),
    certificate: z.boolean(),
    affiliate: z.boolean().default(false),
    affiliate_url: HttpsUrl.optional(), // RM-5: the tagged link /go uses; only when affiliate is true
    editor_score: z.number().min(0).max(5),
    why_picked: Text.max(280),
    /** A warning shown right under the link, such as an age limit on the provider's site. */
    notice: Text.max(240).optional(),
    last_verified: IsoDate,
    verified_by: Text,
    hosted_by: Text.optional(), // required when the link is a PDF (ED-8)
    tags: z.array(z.string()),
    /** VD-2: who teaches a video course, shown on its card and searchable on /videos. */
    instructors: z.array(Text).optional(),
    /** VD-2: a video course's topics on /videos, for courses that no lesson lists. */
    topics: z.array(z.enum(THEME_IDS)).optional(),
    /** VD-2: when the provider published the course, for "Newest first". */
    published_on: IsoDate.optional(),
    /** False when the owner turned off playing a YouTube video on other sites, so we link out instead. */
    embeddable: z.boolean().optional(),
  })
  .superRefine((r, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (r.tags.includes(VIDEO_COURSE_TAG) && (!r.topics?.length || !r.instructors?.length)) {
      issue("topics", "VD-2: a video course needs topics and instructors, so /videos can file and credit it");
    }
    if (r.affiliate && !r.affiliate_url) {
      issue("affiliate_url", "RM-5: an affiliate resource needs affiliate_url, the tagged link /go redirects to");
    }
    if (!r.affiliate && r.affiliate_url) {
      issue("affiliate_url", "RM-5: affiliate_url is only allowed when affiliate is true");
    }
    if (r.cost === "paid" && r.price_inr === undefined) {
      issue("price_inr", "RM-6: a paid resource needs price_inr");
    }
    if (r.cost === "free" && r.price_inr !== undefined) {
      issue("price_inr", "a free resource must not have price_inr; use cost free_cert_paid or paid");
    }
    if (r.price_inr !== undefined && r.price_checked_on === undefined) {
      issue("price_checked_on", "RM-6: a price is never shown without its check date");
    }
    if (r.price_inr !== undefined && r.price_inr > PRICE_CAP_INR && !r.exception_reason) {
      issue(
        "exception_reason",
        `ED-1: price ₹${r.price_inr} is above the cap of ₹${PRICE_CAP_INR}; add exception_reason`,
      );
    }
    if (/\.pdf($|[?#])/i.test(new URL(r.url).pathname + new URL(r.url).search) && !r.hosted_by) {
      issue("hosted_by", "ED-8: a link to a PDF must say who hosts it (hosted_by)");
    }
  });
export type Resource = z.infer<typeof Resource>;

// ------------------------------------------------------------------ stops ---

const McqCheck = z.strictObject({
  type: z.literal("mcq"),
  question_ids: z.array(Slug).min(3).max(5),
});
const ProjectCheck = z.strictObject({ type: z.literal("project"), brief: Text });

/** "Test your understanding": a question and a short answer, revealed on demand. */
export const Flashcard = z.strictObject({ q: Text.max(200), a: Text });
/** "Predict / try it": a short scenario, questions to answer first, then "Check your answers". */
/**
 * LS-4 (2026-11-19, owner: interviewers say "explain X", not "what is X"): how to explain the topic out
 * loud in an interview. `answer` is a spoken 30-to-45-second answer (definition, how it works, an example,
 * a trade-off); then the follow-up an interviewer is most likely to ask, and a short answer to it.
 */
export const InterviewExplain = z.strictObject({
  answer: Text.max(1000),
  follow_up: Text.max(160),
  follow_up_answer: Text.max(500),
});
export const INTERVIEW_ANSWER_WORDS = { min: 50, max: 130 } as const;
export const INTERVIEW_FOLLOW_UP_MAX_WORDS = 60;

export const Exercise = z.strictObject({
  title: Text.max(80),
  setup: Text,
  questions: z.array(z.strictObject({ q: Text, a: Text })).min(3).max(6),
});

/**
 * PG-7: "Write the code", a task checked in the browser. `check` is Python with assert statements whose
 * messages are hints; it runs after the learner's code. `solution` must pass the check and `starter` must not
 * (a unit test runs both with python3).
 */
export const CodeTask = z.strictObject({
  task: Text.max(600),
  starter: Text,
  check: Text,
  solution: Text,
});

/** Frontmatter of content/stops/<level>/<id>.mdx. The MDX body is the lesson text. */
export const StopFrontmatter = z
  .strictObject({
    id: Slug,
    /** Difficulty on the shared nine-level ladder; also the folder the file sits in. */
    level: Level,
    /** The lesson's visual theme: its icon and colours on maps, cards and covers. */
    theme: z.enum(THEME_IDS),
    title: Text,
    outcome: Text,
    /**
     * SE-4: the plain answer to "what is this?", in one or two sentences. Shown first on the
     * page and used as the search description, so search and AI results can quote it.
     */
    answer: Text.max(200),
    why_it_matters: Text.max(360),
    hours: z.number().min(1).max(6),
    gap_tags: z.array(Slug),
    primary_resource: Slug,
    alternates: z.array(Slug).max(2),
    /** More free courses on the same topic, from other providers, shown under the main picks. */
    more: z.array(Slug).max(6).default([]),
    /** YouTube video lessons on this topic, shown first in the Watch & learn panel. */
    videos: z.array(Slug).max(3).default([]),
    /** BK-5: the books that fit this lesson best, best first. Left out, the lesson shows its theme's best books (BK-4). */
    books: z.array(Slug).max(2).default([]),
    check: z.discriminatedUnion("type", [McqCheck, ProjectCheck]),
    /**
     * "explainer": our own lesson text with the EXPLAINER_SECTIONS. "brief": a short
     * task that leans on the linked course; release 1 lessons, to be rewritten.
     */
    format: z.enum(["brief", "explainer", "deep"]).default("brief"),
    /**
     * EX-1: "expert" lessons sit above the ladder's top (level P3) in a role's expert track. They need the
     * expert sections (EXPERT_SECTIONS) on top of the deep lesson rules.
     */
    tier: z.enum(["core", "expert"]).default("core"),
    /** Glossary ids this lesson teaches or relies on. */
    key_terms: z.array(Slug).default([]),
    /** Deep lessons: 6 to 10 cards for "Test your understanding". */
    flashcards: z.array(Flashcard).max(10).default([]),
    /** Deep lessons: a "predict" or "try it" exercise with answers. */
    exercise: Exercise.optional(),
    /** PG-7: an optional Python task checked in the browser. English only; translations keep it. */
    code_task: CodeTask.optional(),
    /** Deep lessons: questions the AI tutor suggests for this lesson. */
    ask: z.array(Text.max(90)).max(4).default([]),
    /** LS-4: how to explain this in an interview; every deep lesson has one. */
    explain_in_interview: InterviewExplain.optional(),
    ...reviewShape,
  })
  .superRefine((s, ctx) => {
    if (s.format === "deep") {
      if (s.flashcards.length < 6) ctx.addIssue({ code: "custom", path: ["flashcards"], message: "a deep lesson has 6 to 10 flashcards" });
      if (!s.exercise) ctx.addIssue({ code: "custom", path: ["exercise"], message: "a deep lesson has an exercise" });
      if (s.ask.length < 3) ctx.addIssue({ code: "custom", path: ["ask"], message: "a deep lesson suggests 3 or 4 questions for the AI tutor" });
      if (!s.explain_in_interview) ctx.addIssue({ code: "custom", path: ["explain_in_interview"], message: "LS-4: a deep lesson says how to explain it in an interview" });
    }
    if (s.explain_in_interview) {
      const n = wordCount(s.explain_in_interview.answer);
      if (n < INTERVIEW_ANSWER_WORDS.min || n > INTERVIEW_ANSWER_WORDS.max)
        ctx.addIssue({ code: "custom", path: ["explain_in_interview", "answer"], message: `LS-4: the interview answer is ${INTERVIEW_ANSWER_WORDS.min} to ${INTERVIEW_ANSWER_WORDS.max} words (it has ${n})` });
      if (wordCount(s.explain_in_interview.follow_up_answer) > INTERVIEW_FOLLOW_UP_MAX_WORDS)
        ctx.addIssue({ code: "custom", path: ["explain_in_interview", "follow_up_answer"], message: `LS-4: the follow-up answer is ${INTERVIEW_FOLLOW_UP_MAX_WORDS} words or fewer` });
    }
    for (const [i, c] of s.flashcards.entries()) {
      if (wordCount(c.a) > FLASHCARD_ANSWER_MAX_WORDS) {
        ctx.addIssue({ code: "custom", path: ["flashcards", i, "a"], message: `a flashcard answer is ${FLASHCARD_ANSWER_MAX_WORDS} words or fewer` });
      }
    }
    if (s.format !== "brief" && s.key_terms.length < 2) {
      ctx.addIssue({ code: "custom", path: ["key_terms"], message: "an explainer lesson lists at least 2 key terms" });
    }
    if (wordCount(s.why_it_matters) > WHY_IT_MATTERS_MAX_WORDS) {
      ctx.addIssue({
        code: "custom",
        path: ["why_it_matters"],
        message: `RM-2: why it matters must be ${WHY_IT_MATTERS_MAX_WORDS} words or fewer`,
      });
    }
  });
export type StopFrontmatter = z.infer<typeof StopFrontmatter>;

export type Stop = StopFrontmatter & { body: string };

// --------------------------------------------------------------- translations ---

/** LT-1: the languages a lesson can be read in besides English. */
export const LESSON_LANGS = [
  { id: "ta", label: "தமிழ்", name: "Tamil", htmlLang: "ta" },
  { id: "hi", label: "हिन्दी", name: "Hindi", htmlLang: "hi" },
  { id: "tanglish", label: "Tanglish", name: "Tamil in English letters", htmlLang: "ta-Latn" },
  { id: "hinglish", label: "Hinglish", name: "Hindi in English letters", htmlLang: "hi-Latn" },
] as const;
export type LessonLang = (typeof LESSON_LANGS)[number]["id"];

/**
 * LT-1: a lesson translated into an everyday spoken style (casual Tamil with English tech words,
 * casual Hindi), at content/translations/<lang>/<id>.mdx. The MDX body keeps the English lesson's
 * level-2 sections in the same order; code, numbers and technical terms stay as they are.
 */
export const StopTranslation = z.strictObject({
  id: Slug,
  lang: z.enum(LESSON_LANGS.map((l) => l.id) as [LessonLang, ...LessonLang[]]),
  title: Text.max(120),
  outcome: Text.max(300),
  answer: Text.max(500),
  why_it_matters: Text.max(500),
  flashcards: z.array(Flashcard).max(10).default([]),
  exercise: Exercise.optional(),
  ask: z.array(Text.max(120)).max(6).default([]),
  /** LS-4: "How to explain this in an interview", in this language, so the learner understands it; the page also shows the English to say. */
  explain_in_interview: InterviewExplain.optional(),
  /** Who translated it and when; a native speaker's review is recorded in reviewed_by. */
  translated_on: IsoDate,
  reviewed_by: Text.optional(),
});
export type StopTranslation = z.infer<typeof StopTranslation> & { body: string };


// -------------------------------------------------------------- questions ---

const Option = z.strictObject({ id: Slug, text: Text });

const mcqShape = {
  stem: Text,
  options: z.array(Option).length(4),
  correct: Slug,
  explanation: Text,
  ...reviewShape,
};

function checkMcq(q: { options: { id: string }[]; correct: string }, ctx: z.RefinementCtx) {
  const ids = q.options.map((o) => o.id);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["options"], message: "option ids must be unique" });
  }
  if (!ids.includes(q.correct)) {
    ctx.addIssue({
      code: "custom",
      path: ["correct"],
      message: `correct answer "${q.correct}" is not one of the option ids (${ids.join(", ")})`,
    });
  }
}

/** PL-1. The "I don't know" choice is added by the UI, not stored in the file. */
export const PlacementQuestion = z
  .strictObject({ id: Slug, level: Level, topic_tags: z.array(Slug).min(1), ...mcqShape })
  .superRefine(checkMcq);
export type PlacementQuestion = z.infer<typeof PlacementQuestion>;

/** IQ-5: the MCQs behind a stop's check. */
export const CheckQuestion = z
  .strictObject({ id: Slug, stop_id: Slug, ...mcqShape })
  .superRefine(checkMcq);
export type CheckQuestion = z.infer<typeof CheckQuestion>;

/** IQ-1. */
/**
 * One key point of a strong answer. The simulator marks it covered when the answer
 * uses any of its keywords (lower case; a keyword may be a short phrase).
 */
export const RubricPoint = z.strictObject({
  point: Text.max(140),
  keywords: z.array(z.string().trim().toLowerCase().min(2)).min(1),
});
export type RubricPoint = z.infer<typeof RubricPoint>;

/** IQ-8: what an interviewer is testing with the question. */
export const INTERVIEW_KINDS = ["concept", "scenario", "use-case", "real-life"] as const;
export type InterviewKind = (typeof INTERVIEW_KINDS)[number];

export const InterviewQuestion = z
  .strictObject({
    id: Slug,
    question: Text,
    kind: z.enum(INTERVIEW_KINDS).default("concept"),
    short_answer: Text,
    deeper_answer: Text,
    follow_ups: z.array(Text).min(2).max(3),
    common_mistakes: z.array(Text),
    level: Level,
    topic: z.enum(INTERVIEW_TOPIC_IDS),
    stop_id: Slug,
    /** VS-1: the key points a strong answer contains. The simulator checks a spoken answer against them. */
    rubric: z.array(RubricPoint).min(3).max(6),
    /** How long a spoken answer should take at most, as in a real interview. */
    answer_seconds: z.number().int().min(60).max(180),
    /** PREP-2: asked in every role's interview ("Tell me about yourself"), so it belongs to every roadmap, not only its lesson's. */
    all_roles: z.literal(true).optional(),
    /** PREP-2: asked in almost every interview, whatever the company. A prep plan puts these behavioural questions first. */
    asked_often: z.literal(true).optional(),
    /** IQ-8: a concrete example to tell in the interview, in the candidate's own voice. Required for a Top 25 question. */
    example: Text.max(1200).optional(),
    ...reviewShape,
  })
  .superRefine((q, ctx) => {
    if (wordCount(q.short_answer) > SHORT_ANSWER_MAX_WORDS) {
      ctx.addIssue({
        code: "custom",
        path: ["short_answer"],
        message: `IQ-1: short answer must be ${SHORT_ANSWER_MAX_WORDS} words or fewer`,
      });
    }
  });
export type InterviewQuestion = z.infer<typeof InterviewQuestion>;

// ------------------------------------------------------------------ books ---

/** BK-1 to BK-3. Every book link is an affiliate link and is always labelled. */
export const Book = z
  .strictObject({
    id: Slug,
    title: Text,
    author: Text,
    year: z.number().int().min(1950).max(2100),
    level: Level,
    /** BK-4: the topics the book helps with; lesson and topic pages show matching books. */
    themes: z.array(z.enum(THEME_IDS)).min(1),
    /** ED-2: the editor's score from 0 to 5. Order comes from this, never from commission. */
    score: z.number().min(0).max(5),
    why: Text.max(280),
    /** A plain Amazon India link with no tag; /go/book adds the affiliate tag (BK-2). */
    amazon_in_url: HttpsUrl.refine((u) => new URL(u).hostname === "www.amazon.in", "BK-1: the buy link must be on www.amazon.in"),
    affiliate: z.literal(true),
    hosted_pdf_url: HttpsUrl.optional(),
    hosted_by: Text.optional(),
  })
  .superRefine((b, ctx) => {
    if (b.why.split(/\s+/).length > 40) {
      ctx.addIssue({ code: "custom", path: ["why"], message: "BK-1: the why line must be 40 words or fewer" });
    }
    if (new URL(b.amazon_in_url).searchParams.has("tag")) {
      ctx.addIssue({ code: "custom", path: ["amazon_in_url"], message: "BK-2: keep the tag out of the file; /go/book adds it" });
    }
    if (b.hosted_pdf_url && !b.hosted_by) {
      ctx.addIssue({
        code: "custom",
        path: ["hosted_by"],
        message: "ED-8: a link to a PDF must say who hosts it (hosted_by)",
      });
    }
  });
export type Book = z.infer<typeof Book>;

// --------------------------------------------------------------- glossary ---

/** One glossary entry (content/glossary/<id>.yaml). Plain words first, jargon second. */
export const GlossaryTerm = z
  .strictObject({
    id: Slug,
    term: Text,
    /** Other names and spellings people search for. */
    also: z.array(Text).default([]),
    definition: Text,
    /** A fuller plain-language explanation, with an everyday example. */
    explanation: Text.max(900).optional(),
    related: z.array(Slug).default([]),
    ...reviewShape,
  })
  .superRefine((g, ctx) => {
    if (wordCount(g.definition) > GLOSSARY_DEFINITION_MAX_WORDS) {
      ctx.addIssue({
        code: "custom",
        path: ["definition"],
        message: `a definition is ${GLOSSARY_DEFINITION_MAX_WORDS} words or fewer; put the rest in explanation`,
      });
    }
  });
export type GlossaryTerm = z.infer<typeof GlossaryTerm>;

// ---------------------------------------------------------- goal & levels ---

/**
 * One topic on a level's map. The id is the shared topic tag: placement questions
 * tag it, and the stop that teaches it lists it in gap_tags. A topic with no stop
 * yet stays here and is hidden from visitors (AQ-7) until its lesson exists.
 */
export const Topic = z.strictObject({
  id: Slug,
  title: Text,
  summary: Text.max(140),
  optional: z.boolean().default(false),
});
export type Topic = z.infer<typeof Topic>;

export const LevelDefinition = z.strictObject({
  id: Level,
  name: Text,
  can_do: Text,
  draft_hours: z.number().positive(),
  exit_check: Text,
  topics: z.array(Topic).min(3, "a level needs at least 3 topics"),
});
export type LevelDefinition = z.infer<typeof LevelDefinition>;

export const LevelsFile = z.strictObject({ levels: z.array(LevelDefinition) });

/** A stage's closing project: the proof a learner shows an employer. */
export const StageProject = z.strictObject({
  title: Text,
  brief: Text,
  deliverables: z.array(Text).min(1),
});
export type StageProject = z.infer<typeof StageProject>;

/**
 * GP-1: a guided project, content/projects/<id>.yaml. Steps take the learner from an
 * empty folder to the deliverables; the rubric is what a reviewer would check.
 */
export const ProjectStep = z.strictObject({
  title: Text,
  body: Text,
  hint: Text.optional(),
  /** How the learner knows the step is finished. */
  done_when: Text,
});
export const RubricItem = z.strictObject({
  criterion: Text,
  /** What a strong submission does. */
  strong: Text,
  /** What a weak one does. */
  weak: Text,
});
export const GuidedProject = z.strictObject({
  id: Slug,
  title: Text,
  summary: Text.max(400),
  difficulty: z.enum(["starter", "intermediate", "advanced"]),
  hours: z.number().int().min(1).max(80),
  /** Lessons the project puts to use, in the order they come up. */
  lessons: z.array(Slug).min(2),
  you_will_need: z.array(Text).min(1),
  steps: z.array(ProjectStep).min(4, "GP-1: a guided project needs 4 to 8 steps").max(8, "GP-1: a guided project needs 4 to 8 steps"),
  rubric: z.array(RubricItem).min(4, "GP-1: a rubric needs 4 to 6 criteria").max(6, "GP-1: a rubric needs 4 to 6 criteria"),
  deliverables: z.array(Text).min(1),
  stretch: z.array(Text).default([]),
  /** SA-4: the project ends in a spoken design review with Zarina, from the learner's own summary. */
  design_review: z.boolean().default(false),
  ...reviewShape,
});
export type GuidedProject = z.infer<typeof GuidedProject>;

// ------------------------------------------------------------ practice ---
// EX-2 to EX-4 (2026-12-21, owner: "our app should create experts"): hands-on practice for the expert
// tier. Each piece runs in the browser and gives 1 to 3 stars against its targets. Plan: docs/plans/expert-tier.md.

/** Who a practice piece is for, and where it sits. */
const practiceShape = {
  id: Slug,
  title: Text.max(90),
  /** One line for lists and the roadmap. */
  summary: Text.max(200),
  /** Roadmaps whose expert track lists it. */
  paths: z.array(Slug).min(1),
  minutes: z.number().int().min(5).max(120),
  /** Lessons that teach what it practises. */
  lessons: z.array(Slug).min(1),
  /** Up to three nudges; each one used costs the third star. */
  hints: z.array(Text).min(1).max(3),
  /** What an expert would take away, shown after the attempt. Markdown. */
  debrief: Text,
  ...reviewShape,
};

/** EX-2: evidence the learner reads in a drill: a log, a trace, a config, metrics, code or a document. */
export const DrillArtefact = z.strictObject({
  id: Slug,
  kind: z.enum(["log", "trace", "config", "metrics", "code", "doc"]),
  title: Text.max(80),
  /** Shown as it is, in a monospace block for every kind but doc. */
  body: Text,
});

/**
 * EX-2: a broken system to investigate. The learner reads the evidence, names the root cause, picks the
 * fixes and sees the system run again. One cause is correct; at least one fix is needed; a fix may be
 * harmful (it makes things worse or costs a lot for nothing).
 */
export const Drill = z.strictObject({
  ...practiceShape,
  /** What was reported, as the on-call engineer hears it. Markdown. */
  brief: Text,
  artefacts: z.array(DrillArtefact).min(3).max(8),
  causes: z
    .array(z.strictObject({ id: Slug, text: Text.max(200), correct: z.boolean().default(false), why: Text }))
    .min(3)
    .max(6),
  fixes: z
    .array(z.strictObject({ id: Slug, text: Text.max(200), needed: z.boolean().default(false), harmful: z.boolean().default(false), effect: Text }))
    .min(3)
    .max(8),
  /** The number the team watches, before and after each kind of fix. */
  result: z.strictObject({ metric: Text.max(80), before: Text.max(40), fixed: Text.max(40), partial: Text.max(40), worse: Text.max(40) }),
});
export type Drill = z.infer<typeof Drill>;

/**
 * EX-3: a lab: Python in the browser that must move a measured number past a target. `setup` runs first
 * (data and helpers), then the learner's code, then `metric`, an expression that must give a number. The
 * stars are the three targets, in the direction `higher_is_better` says.
 */
export const Lab = z.strictObject({
  ...practiceShape,
  /** The task, in Markdown. */
  brief: Text,
  setup: Text,
  starter: Text,
  metric: z.strictObject({
    name: Text.max(60),
    /** A Python expression run after the learner's code; its value is the score. */
    expression: Text.max(400),
    higher_is_better: z.boolean().default(true),
    /** The starter code's score, measured with `npm run labs:check`. */
    baseline: z.number(),
    /** One, two and three stars. */
    targets: z.tuple([z.number(), z.number(), z.number()]),
  }),
  /** A solution that reaches three stars; `npm run labs:check` proves it. */
  solution: Text,
});
export type Lab = z.infer<typeof Lab>;

/** EX-7: a multiple-choice question about one section of a paper. */
const PaperQuestion = z.strictObject({
  stem: Text.max(300),
  options: z.array(z.strictObject({ id: z.enum(["a", "b", "c", "d"]), text: Text.max(200) })).min(3).max(4),
  correct: z.enum(["a", "b", "c", "d"]),
  explanation: Text.max(400),
});

/**
 * EX-7: a guided reading of one original paper: what to read in each section and the claim it makes, a
 * question or two per section, then the idea explained in the learner's own words, marked by key points.
 */
export const GuidedPaper = z.strictObject({
  ...practiceShape,
  paper: z.strictObject({
    title: Text,
    authors: Text.max(160),
    /** Where and when it appeared: "SIGIR 2009". */
    venue: Text.max(60),
    /** A copy the authors or publishers host (BK-3). */
    url: z.string().url().startsWith("https://"),
    hosted_by: Text.max(80),
  }),
  /** Why an expert in this role reads it. Markdown. */
  why: Text,
  sections: z
    .array(z.strictObject({ id: Slug, title: Text.max(80), read: Text, claim: Text.max(300), questions: z.array(PaperQuestion).min(1).max(3) }))
    .min(2)
    .max(6),
  explain: z.strictObject({
    prompt: Text.max(300),
    points: z.array(z.strictObject({ point: Text.max(140), keywords: z.array(Text).min(1) })).min(3).max(6),
  }),
});
export type GuidedPaper = z.infer<typeof GuidedPaper>;

/** EX-8: one choice for a builder slot, and what it does to quality, speed and cost. */
const BuilderOption = z.strictObject({
  id: Slug,
  label: Text.max(60),
  note: Text.max(200),
  /** Points of quality (share of test questions answered right) it adds or takes away. */
  quality: z.number().min(-50).max(50),
  latency_ms: z.number().min(-5000).max(10000),
  /** US dollars per 1,000 requests it adds or saves. */
  cost: z.number().min(-50).max(100),
  /** Option ids this one only works with; without them its quality effect is lost. */
  needs: z.array(Slug).default([]),
  /** Extra quality when another option is also chosen. */
  boosts: z.array(z.strictObject({ with: Slug, quality: z.number().min(0).max(30) })).default([]),
});

const Metrics = z.strictObject({ quality: z.number().min(0).max(100), latency_ms: z.number().min(0), cost: z.number().min(0) });

/**
 * SA-2: what an architecture case adds around the builder. Ask: pick 5 of 9 questions, and see which ones change the
 * design. Twist: something goes wrong after launch, and one change is right. Defend: five lines, then the expert's.
 */
const ArchitectureCase = z.strictObject({
  /** Who the learner may question: "the head of customer service". */
  client: Text.max(80),
  questions: z.array(z.strictObject({ id: Slug, question: Text.max(160), answer: Text.max(300), changes_design: z.boolean(), why: Text.max(240) })).length(9),
  twist: z.strictObject({
    title: Text.max(90),
    story: Text,
    options: z.array(z.strictObject({ id: Slug, text: Text.max(160), effect: Text.max(300), right: z.boolean().default(false) })).min(3).max(4),
  }),
  expert: z.strictObject({ what: Text.max(400), why: Text.max(400), rejected: Text.max(400), risk: Text.max(400), signal: Text.max(400) }),
});
export type ArchitectureCase = z.infer<typeof ArchitectureCase>;

/**
 * EX-8: a builder mission: the learner picks one block per slot (the first option is the default) and the
 * system's quality, latency and cost are simulated from the options' effects. One star for meeting every
 * limit, two for also reaching better.quality, three for also staying under better.cost. The numbers are
 * typical, not measured, and the page says so.
 */
export const BuilderMission = z.strictObject({
  ...practiceShape,
  brief: Text,
  base: Metrics,
  limits: z.strictObject({ quality: z.number().min(0).max(100), latency_ms: z.number().positive(), cost: z.number().positive() }),
  better: z.strictObject({ quality: z.number().min(0).max(100), cost: z.number().positive() }),
  slots: z
    .array(z.strictObject({ id: Slug, title: Text.max(40), help: Text.max(200), options: z.array(BuilderOption).min(2).max(5) }))
    .min(3)
    .max(8),
  /** What one request is, for the cost and the build plan: "questions", "pages", "refunds". */
  unit: Text.max(20).default("questions"),
  /** SA-2: the steps that turn a mission into an architecture case. A mission without them is the builder alone. */
  case: ArchitectureCase.optional(),
});
export type BuilderMission = z.infer<typeof BuilderMission>;

/**
 * EX-1: a module of a role's expert track: 4 to 8 lessons on one subject, then practice. Lessons may be
 * listed before they are written (they appear when they exist, as on the roadmap).
 */
export const ExpertModule = z.strictObject({
  id: Slug,
  title: Text.max(60),
  summary: Text.max(200),
  lessons: z.array(Slug).min(1).max(8),
  drills: z.array(Slug).default([]),
  labs: z.array(Slug).default([]),
  /** EX-7, EX-8: guided papers and builder missions. */
  papers: z.array(Slug).default([]),
  missions: z.array(Slug).default([]),
});
export type ExpertModule = z.infer<typeof ExpertModule>;

/** A topic on a path that has no lesson yet. Shows on the map as "being written". */
export const PlannedTopic = z.strictObject({ title: Text, summary: Text.max(140) });

/**
 * One stage of a path: lessons in the order the learner takes them. On a path laid
 * out by level, the stage id is the level id and its name comes from levels.yaml.
 */
export const PathStage = z.strictObject({
  id: z.union([Level, Slug]),
  title: Text.optional(),
  summary: Text.max(200).optional(),
  lessons: z.array(Slug),
  planned: z.array(PlannedTopic).default([]),
  project: StageProject.optional(),
  /** GP-4: the guided project for this stage, an id in content/projects. */
  guide: Slug.optional(),
});
export type PathStage = z.infer<typeof PathStage>;

/** HD-14: one decision from the role's working day, shown on its page. The right answer finishes the role's drawing. */
export const JobTry = z
  .strictObject({
    question: Text.max(170),
    options: z.array(z.strictObject({ label: Text.max(70), reply: Text.max(170), right: z.boolean().default(false) })).length(3),
    /** The lesson on this path that teaches it. */
    lesson: Slug,
  })
  .refine((t) => t.options.filter((o) => o.right).length === 1, "exactly one option must be right");
export type JobTry = z.infer<typeof JobTry>;

/**
 * SE-22 (2026-12-31, owner: "I want our app to show up on top of the search engines and answer engines"): what someone who
 * searched for the role asks first, answered on its roadmap in text a search or AI answer can quote. Facts name their source.
 */
export const RoleAnswers = z.strictObject({
  /** The roadmap in two or three sentences: what the role is, the order to learn it in. */
  short: Text.max(460),
  faq: z.array(z.strictObject({ q: Text.max(110), a: Text.max(640) })).min(2).max(6),
  sources: z.array(z.strictObject({ name: Text, url: HttpsUrl })).default([]),
  /** The day the facts and sources were read. */
  checked: IsoDate,
});
export type RoleAnswers = z.infer<typeof RoleAnswers>;

/**
 * A path (the PRD calls it a goal): an ordered route through the shared lesson
 * library. placement "ladder" means the level test can skip lessons below the
 * learner's level; "none" means everyone starts at the first stage.
 */
export const Goal = z.strictObject({
  id: Slug,
  name: Text,
  /** One line for the path chooser. */
  tagline: Text.max(120),
  description: Text,
  who_for: Text,
  /** VC-2: what the role asks for before it starts, in one line shown on its card and roadmap; only where someone new would get stuck. */
  needs: Text.max(80).optional(),
  /** The path's visual theme on cards and its roadmap. */
  theme: z.enum(THEME_IDS),
  rank: z.number().int().positive(),
  coding: z.enum(["none", "some", "yes"]),
  layout: z.enum(["levels", "stages"]),
  placement: z.enum(["ladder", "none"]),
  /** SA-1: the path this one follows on from. Each links to the other; nobody is stopped from starting here. */
  after: Slug.optional(),
  /** HD-14: "Try the job" on the role's page. */
  try: JobTry.optional(),
  /** SE-22: the role's questions from search, answered on its roadmap. */
  answers: RoleAnswers.optional(),
  stages: z.array(PathStage).min(1),
  /** IQ-8: the role's Top 25 interview questions, in the order to study them. */
  top_interview: z.array(Slug).default([]),
  /** EX-1: the expert track after the stages, module by module. */
  expert: z.array(ExpertModule).default([]),
});
export type Goal = z.infer<typeof Goal>;

// ---------------------------------------------------------- career switch ---

/**
 * SW-1 (2026-12-01, owner: "position for working professionals"): moving into AI from a current field,
 * for example infrastructure or testing. Editorial, reviewed by a person; every role and lesson id is
 * checked against the roadmaps.
 */
export const CareerSwitch = z.strictObject({
  id: Slug,
  /** The field, as the person would name it: "Infrastructure and cloud operations". */
  field: Text.max(60),
  /** Job titles people in this field have, for the chooser and search. */
  titles: z.array(Text.max(60)).min(2).max(10),
  /** The question they ask, in their words. */
  question: Text.max(160),
  /** CR-2: the page's title in search results, in the words people search with; shown in full (60 characters). */
  seo_title: Text.max(60),
  /** ADS-1: the answer an ad visitor reads first, in one or two short sentences. */
  short_answer: Text.max(150),
  /** ADS-1: one line from a testimonial, in the person's own words; checked against the quote. */
  voice: z.strictObject({ name: Text.max(60), words: Text.max(120) }),
  /** The full, honest answer. */
  answer: Text.max(500),
  /** What they already know that carries over. */
  carry_over: z.array(Text.max(200)).min(3).max(6),
  /** The AI roles that fit best from this field, best first, each with why. */
  roles: z.array(z.strictObject({ path: Slug, why: Text.max(400) })).min(1).max(3),
  /** Lessons people in this field usually know already, so their plan can skip them. */
  known_lessons: z.array(Slug).default([]),
  /** Python and coding, said plainly for someone who may never have coded. */
  coding_note: Text.max(500),
  /** The first four weeks, one focus each. */
  first_month: z.array(Text.max(200)).length(4),
  faqs: z.array(z.strictObject({ q: Text.max(160), a: Text.max(700) })).min(2).max(6),
  /** SP-2: three guided projects that suit this field for a Proof Sprint, easiest first. */
  sprint_projects: z.array(Slug).length(3),
});
export type CareerSwitch = z.infer<typeof CareerSwitch>;

// ---------------------------------------------------------- certifications ---

/**
 * A paid certification exam from a large provider, with the free courses that
 * prepare for it. RM-6: a fee always carries the date it was checked.
 */
export const Certification = z
  .strictObject({
    id: Slug,
    name: Text,
    provider: Text,
    exam_code: Text.optional(),
    level: Level,
    /** Who it suits, in one or two sentences. */
    audience: Text.max(300),
    covers: Text.max(400),
    format: Text.max(120),
    fee_usd: z.number().positive().optional(),
    /** Where the fee is not one number, say how it is set. */
    fee_note: Text.max(160).optional(),
    fee_checked_on: IsoDate.optional(),
    official_url: HttpsUrl,
    /** Free resources that prepare for it, best first. */
    prep: z.array(Slug).min(1),
    paths: z.array(Slug).min(1),
    last_verified: IsoDate,
    verified_by: Text,
  })
  .superRefine((c, ctx) => {
    if (c.fee_usd !== undefined && !c.fee_checked_on) {
      ctx.addIssue({ code: "custom", path: ["fee_checked_on"], message: "RM-6: a fee is never shown without its check date" });
    }
    if (c.fee_usd === undefined && !c.fee_note) {
      ctx.addIssue({ code: "custom", path: ["fee_note"], message: "give fee_usd with its check date, or a fee_note" });
    }
  });
export type Certification = z.infer<typeof Certification>;

// ------------------------------------------------------------------- blog ---

export const BLOG_DESCRIPTION_MAX = 170;

/** Frontmatter of content/blog/<id>.mdx. The MDX body is the article. */
export const BlogFrontmatter = z.strictObject({
  id: Slug,
  title: Text.max(90),
  /** SE-8: a shorter title for search results, at most 60 characters, led by the words people search for. */
  seo_title: Text.max(60).optional(),
  /** The search snippet: one or two sentences. */
  description: Text.max(BLOG_DESCRIPTION_MAX),
  published_on: IsoDate,
  updated_on: IsoDate,
  author: Text,
  tags: z.array(Slug).min(1),
  related_paths: z.array(Slug).default([]),
  related_lessons: z.array(Slug).default([]),
  /** Short questions and answers shown at the end and given to search engines. */
  faq: z.array(z.strictObject({ q: Text, a: Text.max(600) })).default([]),
  /** BL-1: the guide's cover picture in public/blog/covers, with alt text. */
  cover: z
    .strictObject({ src: z.string().regex(/^\/blog\/covers\/[a-z0-9-]+\.webp$/, "a cover lives at /blog/covers/<name>.webp"), alt: Text.max(160) })
    .optional(),
  ...reviewShape,
});
export type BlogFrontmatter = z.infer<typeof BlogFrontmatter>;
export type BlogPost = BlogFrontmatter & { body: string };

// --------------------------------------------------------------- channels ---

/** A video on a featured channel's page: plays on Xplaind through the privacy-enhanced player. */
const ChannelVideo = z.strictObject({
  youtube_id: z.string().regex(/^[\w-]{11}$/, "a YouTube video id is 11 characters"),
  title: Text,
  minutes: z.number().int().positive(),
});

/** RM-4: a YouTube channel we recommend for learning AI, with its best videos. */
export const Channel = z.strictObject({
  id: Slug,
  name: Text,
  url: HttpsUrl.refine((u) => /^https:\/\/www\.youtube\.com\/@/.test(u), "use the channel's https://www.youtube.com/@handle link"),
  /** One or two sentences: who teaches and what they are good for. */
  about: Text.max(280),
  /** Order on the page; lower comes first. */
  rank: z.number().int().min(1),
  language: z.string().default("en"),
  topics: z.array(z.enum(THEME_IDS)).min(1),
  videos: z.array(ChannelVideo).min(3).max(8),
  last_verified: IsoDate,
  verified_by: Text,
});
export type Channel = z.infer<typeof Channel>;

// -------------------------------------------------------------- community ---

/** CM-1: where learners meet. Empty links mean the community has not opened yet. */
export const Community = z.strictObject({
  discord_url: HttpsUrl.nullable().default(null),
  whatsapp_url: HttpsUrl.nullable().default(null),
  rules: z.array(Text.max(160)).min(3).max(10),
  age_note: Text.max(240),
});
export type Community = z.infer<typeof Community>;

// ---------------------------------------------------------------- library ---

/**
 * LB-1: a research paper or a free book. We never host the file: the link goes to the copy the
 * authors or publisher share (arXiv, their own site), and `hosted_by` says who that is (BK-3).
 */
export const LibraryItem = z.strictObject({
  id: Slug,
  kind: z.enum(["paper", "book"]),
  title: Text,
  authors: Text,
  year: z.number().int().min(1950).max(2100),
  theme: z.enum(THEME_IDS),
  level: Level,
  why: Text.max(280).refine((w) => w.split(/\s+/).length <= 40, "LB-1: the why line must be 40 words or fewer"),
  url: z.url().refine((u) => /^https?:\/\//.test(u), "must be a web link"),
  hosted_by: Text,
});
export type LibraryItem = z.infer<typeof LibraryItem>;
export const Library = z
  .strictObject({ items: z.array(LibraryItem).min(1) })
  .refine((l) => new Set(l.items.map((i) => i.id)).size === l.items.length, "LB-1: every item needs its own id");

// ------------------------------------------------------------------ jobs ---

/** JB-1: one salary band, in lakh rupees a year (LPA). */
const SalaryBand = z
  .strictObject({ years: Text, min: z.number().positive(), max: z.number().positive() })
  .refine((b) => b.min <= b.max, "JB-1: a band's min must not be above its max");

/** JB-1: AI jobs and salaries in India, one entry per role roadmap, with the date they were checked. */
export const JobsFile = z
  .strictObject({
    checked: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), IsoDate),
    sources: z.array(z.strictObject({ name: Text, url: HttpsUrl })).min(1),
    roles: z
      .array(
        z.strictObject({
          path: Slug,
          /** The words to search for on job sites. */
          search: Text,
          bands: z.array(SalaryBand).min(2),
          /** SA-6: when this role's India bands were checked, if not with the rest of the file (RM-6). */
          checked: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), IsoDate).optional(),
          /** GL-1: base salary in the United States (thousand US$) and United Kingdom (thousand GBP) a year; left out when no source supports a band. */
          us: z.array(SalaryBand).min(2).optional(),
          uk: z.array(SalaryBand).min(2).optional(),
          skills: z.array(Text).min(4).max(10),
        }),
      )
      .min(1),
    /** GL-1: when the US and UK bands were checked, and their sources. */
    global: z.strictObject({
      checked: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), IsoDate),
      us: z.strictObject({ sources: z.array(z.strictObject({ name: Text, url: HttpsUrl })).min(1) }),
      uk: z.strictObject({ sources: z.array(z.strictObject({ name: Text, url: HttpsUrl })).min(1) }),
    }),
    /** JB-4: the AI job market in a few dated, sourced figures. */
    market: z.strictObject({
      checked: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), IsoDate),
      stats: z.array(z.strictObject({ value: Text.max(12), label: Text.max(80), source: Text, url: HttpsUrl })).min(2).max(4),
    }),
  })
  .refine((j) => new Set(j.roles.map((r) => r.path)).size === j.roles.length, "JB-1: one entry per role");
export type JobsFile = z.infer<typeof JobsFile>;
export type JobRole = JobsFile["roles"][number];

// ------------------------------------------------------------- cheatsheets ---

/** CS-1: one line of a cheatsheet: a term, what it means, and an optional snippet or formula. */
const CheatItem = z.strictObject({
  term: Text.max(80),
  detail: Text.max(260),
  code: z.string().max(400).optional(),
});

/** CS-1: a one-page cheatsheet for a topic, grouped into short sections. */
export const Cheatsheet = z.strictObject({
  id: Slug,
  title: Text.max(80),
  theme: z.enum(THEME_IDS),
  summary: Text.max(200),
  /** Lessons that teach what the sheet sums up. */
  lessons: z.array(Slug).default([]),
  sections: z
    .array(
      z.strictObject({
        title: Text.max(60),
        /** "steps" draws the items as a numbered timeline, for a sequence; "tiles" (the default) as a grid. */
        layout: z.enum(["tiles", "steps"]).default("tiles"),
        items: z.array(CheatItem).min(2).max(10),
      }),
    )
    .min(2)
    .max(8),
  reviewed_by: Text,
  reviewed_on: IsoDate,
});
export type Cheatsheet = z.infer<typeof Cheatsheet>;

// ------------------------------------------------------------ testimonials ---

/** SO-1: real words from real users, shared with their permission. Never invented. */
export const TestimonialsFile = z.strictObject({
  testimonials: z
    .array(
      z.strictObject({
        name: Text.max(60),
        role: Text.max(60),
        quote: Text.max(600),
        excerpt: Text.max(300).optional(),
        /** OS-1: what changed for the learner, in a line they agreed to, such as "Placed as an AI engineer at a Chennai start-up". */
        outcome: Text.max(140).optional(),
        /** OS-1: the date the learner confirmed the outcome and said it may be shared. */
        outcome_on: IsoDate.optional(),
        /**
         * OS-2 (2026-12-28, site audit): the proof behind an outcome, each part only if the learner gave it and agreed to
         * share it. Never filled in by us from memory or a guess.
         */
        proof: z
          .strictObject({
            linkedin: z.url().startsWith("https://www.linkedin.com/in/").optional(),
            before_role: Text.max(80),
            after_role: Text.max(80),
            months: z.number().positive().max(60),
            hours_per_week: z.number().positive().max(80),
            project_url: z.url().startsWith("https://").optional(),
            /** The hardest part of the interview, in their words. */
            hurdle: Text.max(300).optional(),
          })
          .optional(),
      }),
    )
    .max(30),
});
export type Testimonial = z.infer<typeof TestimonialsFile>["testimonials"][number];

// --------------------------------------------------------------- interview ---

export const PATTERN_CATEGORIES = ["retrieval", "agents", "evals", "serving", "safety"] as const;

/** IP-1: a named AI interview pattern: when to use it, how it works, its trade-offs and how to say it. */
export const InterviewPattern = z.strictObject({
  id: Slug,
  name: Text.max(60),
  category: z.enum(PATTERN_CATEGORIES),
  summary: Text.max(220),
  when_to_use: z.array(Text.max(200)).min(2).max(6),
  /** A ```flow diagram source (RM-14) of how the pattern works. */
  flow: Text,
  trade_offs: z.array(Text.max(240)).min(2).max(6),
  pitfalls: z.array(Text.max(240)).min(2).max(6),
  /** How to name and explain it in an interview, in two or three sentences. */
  say_it: Text.max(600),
  questions: z.array(Slug).default([]),
  lessons: z.array(Slug).min(1),
  reviewed_by: Text,
  reviewed_on: IsoDate,
});
export type InterviewPattern = z.infer<typeof InterviewPattern>;

/** IP-2: a worked LLM system design answer, in the shape of a 35-minute interview. */
export const SystemDesign = z.strictObject({
  id: Slug,
  title: Text.max(90),
  prompt: Text.max(240),
  summary: Text.max(240),
  clarify: z.array(Text.max(200)).min(3).max(8),
  requirements: z.strictObject({ functional: z.array(Text.max(200)).min(2).max(8), non_functional: z.array(Text.max(200)).min(2).max(8) }),
  estimates: z.array(z.strictObject({ label: Text.max(80), value: Text.max(160) })).min(2).max(8),
  /** A ```flow diagram source (RM-14) of the high-level design. */
  architecture: Text,
  deep_dives: z.array(z.strictObject({ title: Text.max(80), body: Text.max(1200) })).min(2).max(5),
  failures: z.array(z.strictObject({ risk: Text.max(160), mitigation: Text.max(280) })).min(3).max(8),
  evals: z.array(Text.max(240)).min(2).max(6),
  trade_offs: z.array(Text.max(260)).min(2).max(6),
  follow_ups: z.array(Text.max(200)).min(2).max(6),
  patterns: z.array(Slug).min(1),
  questions: z.array(Slug).default([]),
  lessons: z.array(Slug).min(1),
  reviewed_by: Text,
  reviewed_on: IsoDate,
});
export type SystemDesign = z.infer<typeof SystemDesign>;

// ------------------------------------------------------------ video views ---
// VD-1: public YouTube view counts by video id, and the day they were read.

export const VideoViewsFile = z.strictObject({
  checked_on: IsoDate,
  views: z.record(z.string().regex(/^[\w-]{6,64}$/), z.number().int().nonnegative()),
});
export type VideoViews = z.infer<typeof VideoViewsFile>;

// ---------------------------------------------------------------- explainers --
// VID-1 (2026-12-09, owner: "explainer videos attached to every lesson ... 3-4 mins animated videos with voice over").
// One file per lesson in content/explainers/<lesson-id>.yaml: the narration, scene by scene, and what each scene shows.
// The video is rendered from this file (video/), so a lesson change is a script change and a re-render.

const Say = Text.max(900);
/** Stage position in grid units: the screen is 16 wide and 9 tall; x and y are the centre of the thing. */
const X = z.number().min(-2).max(18);
const Y = z.number().min(-1).max(10);
const Tone = z.enum(["sea", "brass", "mist", "red", "dim"]);
const Id = z.string().regex(/^[a-z][a-z0-9_]*$/).max(24);
/** The line-art set the video draws (video/src/icons.tsx). */
export const ICONS = ["doc", "search", "chat", "model", "database", "user", "ticket", "code", "chart", "globe", "warning", "check", "scissors", "card", "play", "sparkle", "layers", "mail"] as const;
const Icon = z.enum(ICONS);
const P3 = z.tuple([z.number().min(-1.2).max(1.2), z.number().min(-1.2).max(1.2), z.number().min(-1.2).max(1.2)]);
/** Something put on the stage. It stays until hidden, so the picture builds up instead of cutting to a new slide. */
const StageThing = z.discriminatedUnion("type", [
  /** A big line of display type. */
  z.strictObject({ type: z.literal("title"), id: Id, x: X, y: Y, text: Text.max(48), tone: Tone.optional(), size: z.number().min(40).max(140).optional() }),
  /** A small mono label. */
  z.strictObject({ type: z.literal("label"), id: Id, x: X, y: Y, text: Text.max(60), tone: Tone.optional() }),
  /** A box with text (a message, a document, a step), optionally a small line under it. */
  z.strictObject({ type: z.literal("card"), id: Id, x: X, y: Y, text: Text.max(60), sub: Text.max(60).optional(), tone: Tone.optional(), w: z.number().min(2).max(14).optional(), icon: Icon.optional() }),
  /** A large line-art illustration that draws itself, with an optional caption. */
  z.strictObject({ type: z.literal("icon"), id: Id, x: X, y: Y, name: Icon, label: Text.max(32).optional(), tone: Tone.optional(), size: z.number().min(0.8).max(4).optional() }),
  /** A character animation from video/lottie-sources.json (recoloured to the brand teal), looping while shown. */
  z.strictObject({ type: z.literal("lottie"), id: Id, x: X, y: Y, name: z.string().regex(/^[a-z][a-z0-9-]*$/), size: z.number().min(1).max(8).optional() }),
  /** A full-screen statement: big words revealed one by one; wrap a word in *stars* to colour it. Hide it to move on. */
  z.strictObject({ type: z.literal("statement"), id: Id, text: Text.max(60) }),
  /** A 3D point cloud that slowly orbits: points are [x, y, z] from -1 to 1 (real embeddings, reduced to 3D). */
  z.strictObject({ type: z.literal("space"), id: Id, x: X, y: Y, w: z.number().min(4).max(15), h: z.number().min(3).max(8), points: z.array(P3).min(3).max(80) }),
  /** A labelled point in a space, with its vector drawn from the origin. */
  z.strictObject({ type: z.literal("mark"), id: Id, on: Id, p: P3, label: Text.max(32), tone: Tone.optional(), place: z.enum(["above", "below"]).optional() }),
  /** A product-style window: a search with typed query and results, an inbox of messages, or a chat. */
  z.strictObject({
    type: z.literal("ui"),
    id: Id,
    x: X,
    y: Y,
    kind: z.enum(["search", "inbox", "chat"]),
    title: Text.max(40).optional(),
    query: Text.max(60).optional(),
    rows: z.array(z.strictObject({ text: Text.max(60), meta: Text.max(16).optional(), tone: Tone.optional() })).max(6),
    w: z.number().min(5).max(15).optional(),
  }),
  /** A hexagon node: a model, a system, a part of the pipeline. */
  z.strictObject({ type: z.literal("node"), id: Id, x: X, y: Y, text: Text.max(32), tone: Tone.optional(), icon: Icon.optional() }),
  /** A short pill, such as a token. */
  z.strictObject({ type: z.literal("chip"), id: Id, x: X, y: Y, text: Text.max(32), tone: Tone.optional(), sub: Text.max(12).optional() }),
  /** A row of numbers that tick into place, such as a vector. */
  z.strictObject({ type: z.literal("numbers"), id: Id, x: X, y: Y, values: z.array(z.number()).min(2).max(10), tone: Tone.optional() }),
  /** An arrow drawn from one thing to another. */
  z.strictObject({ type: z.literal("arrow"), id: Id, from: Id, to: Id, label: Text.max(32).optional(), tone: Tone.optional(), dashed: z.boolean().optional() }),
  /** A 2D plane for vectors and points. */
  z.strictObject({ type: z.literal("axes"), id: Id, x: X, y: Y, w: z.number().min(3).max(14), h: z.number().min(3).max(8) }),
  /** An arrow from the plane's origin: angle in degrees (0 is right, 90 is up), length in grid units. */
  z.strictObject({ type: z.literal("vector"), id: Id, on: Id, angle: z.number(), length: z.number().min(0.2).max(7), label: Text.max(32).optional(), tone: Tone.optional() }),
  /** The arc between two angles on a plane. */
  z.strictObject({ type: z.literal("angle"), id: Id, on: Id, from: z.number(), to: z.number(), label: Text.max(24).optional() }),
  /** Code, typed in. */
  z.strictObject({ type: z.literal("code"), id: Id, x: X, y: Y, code: Text.max(500), output: Text.max(200).optional() }),
  /** A labelled bar; it fills to its value (0 to 1) when shown or set. */
  z.strictObject({
    type: z.literal("bar"),
    id: Id,
    x: X,
    y: Y,
    label: Text.max(48),
    value: z.number().min(0).max(1),
    w: z.number().min(3).max(14).optional(),
    tone: Tone.optional(),
    /** How the number beside the bar reads: 0.42 (default; value × max when max is given), 42% ("percent"), or value × max with a unit ("count"). */
    format: z.enum(["decimal", "percent", "count"]).optional(),
    max: z.number().positive().optional(),
    unit: z.string().max(12).optional(),
  }),
  /**
   * A grid of dots, one per case (a question, a user, an answer), filled group by group in reading order, so a share is
   * something you can count. w is the grid's width; rows follow from cols and the total.
   */
  z.strictObject({
    type: z.literal("dots"),
    id: Id,
    x: X,
    y: Y,
    w: z.number().min(1).max(14),
    cols: z.number().int().min(2).max(50),
    groups: z.array(z.strictObject({ n: z.number().int().min(1).max(400), tone: Tone })).min(1).max(6),
  }),
  /**
   * A chart of computed values: bars or lines on a shared scale (0 to max, or the largest value). `hot` lights up bars
   * [from, to] (indexes, inclusive) when a `tone` op names the plot (in that tone), or a second after it lands; `ticks` label the x axis by index; `rule` is a dashed level line.
   */
  z.strictObject({
    type: z.literal("plot"),
    id: Id,
    x: X,
    y: Y,
    w: z.number().min(3).max(14),
    h: z.number().min(1).max(6),
    kind: z.enum(["bars", "line"]),
    series: z.array(z.strictObject({ values: z.array(z.number()).min(2).max(60), tone: Tone.optional(), label: Text.max(28).optional() })).min(1).max(3),
    min: z.number().optional(),
    max: z.number().optional(),
    hot: z.array(z.tuple([z.number().int().min(0), z.number().int().min(0)])).max(3).optional(),
    ticks: z.array(z.strictObject({ at: z.number().min(0), text: Text.max(16) })).max(12).optional(),
    rule: z.strictObject({ at: z.number(), text: Text.max(28), tone: Tone.optional() }).optional(),
  }),
  /** One numbered line of the closing summary: its number ticks to a check as it lands. w is the row width. */
  z.strictObject({ type: z.literal("point"), id: Id, x: X, y: Y, n: z.number().int().min(1).max(9), text: Text.max(64), w: z.number().min(4).max(15).optional() }),
  /** A ruler (0 to 1 unless min and max say otherwise) with one band marked. */
  z.strictObject({ type: z.literal("scale"), id: Id, x: X, y: Y, w: z.number().min(3).max(14), band: z.tuple([z.number(), z.number()]), min: z.number().optional(), max: z.number().optional(), label: Text.max(40).optional() }),
]);
/** One change to the stage. */
const StageOp = z.union([
  z.strictObject({ show: StageThing }),
  z.strictObject({ hide: z.union([Id, z.array(Id)]) }),
  /** Move a thing, resize a vector, or set a bar's value. */
  z.strictObject({ move: z.strictObject({ id: Id, x: X.optional(), y: Y.optional(), angle: z.number().optional(), length: z.number().optional(), value: z.number().min(0).max(1).optional() }) }),
  /** Recolour a thing. */
  z.strictObject({ tone: z.strictObject({ id: Id, tone: Tone }) }),
  /** Cross a thing out. */
  z.strictObject({ strike: Id }),
  /** Turn one thing into another: its letters fly apart and form the new thing (shown where it says). */
  z.strictObject({ become: z.strictObject({ id: Id, into: StageThing }) }),
  /** Glide the camera to the next empty screen; what came before stays where it was. */
  z.strictObject({ pan: z.enum(["right", "left", "down", "up"]) }),
]);
/** One narration part and what the stage does while it plays. */
export const ExplainerScene = z.strictObject({
  say: Say,
  chapter: Text.max(40).optional(),
  /** How to read this part, added to the narrator's instructions (pace, emphasis, pauses). */
  voice: Text.max(240).optional(),
  /** Each beat starts when its phrase ("at", words from this part's narration, in order) is spoken. */
  beats: z.array(z.strictObject({ at: Text.max(60), do: z.array(StageOp).min(1).max(8) })).min(1).max(14),
});
export type ExplainerScene = z.infer<typeof ExplainerScene>;

export const Explainer = z.strictObject({
  /** The lesson id; also the file name. */
  id: Slug,
  /** The video title, for the screen and YouTube. */
  title: Text.max(90),
  /** Two or three sentences for the YouTube description. */
  summary: Text.max(400),
  scenes: z.array(ExplainerScene).min(4).max(16),
  /** The public YouTube cut (ends with the Xplaind call to action). */
  youtube_id: z.string().regex(/^[A-Za-z0-9_-]{11}$/).optional(),
  /**
   * The platform cut (no call to action), hosted by us and played in the lesson's own player: no YouTube frame, ads
   * or "more videos" (owner, 9 Dec). `url` is the MP4, `poster` the still shown before play.
   */
  video: z
    .strictObject({
      url: z.url({ protocol: /^https$/ }).regex(/\.mp4$/, "the video must be an .mp4 file"),
      poster: z.url({ protocol: /^https$/ }).regex(/\.(jpg|png|webp)$/, "the poster must be an image").optional(),
      seconds: z.number().int().positive().optional(),
    })
    .optional(),
  ...reviewShape,
});
export type Explainer = z.infer<typeof Explainer>;

// ---------------------------------------------------------------- sample report --
// AQ-2 (owner, 2026-12-18): one full voice interview report, written by hand as a clearly labelled sample, for
// /interview/sample-report and the home page's product screenshots. The report keeps the exact shape of a real one
// (VoiceReport), so the page renders it with the same VoiceReportView; the answers in it are fictional.
const Score5 = z.number().int().min(0).max(5);
const Pct = z.number().int().min(0).max(100);
const SampleEvidence = z.strictObject({ text: Text, evidence: z.string() });
const SampleVoiceReport = z.strictObject({
  score: Pct,
  answered: z.number().int().min(0),
  summary: Text,
  questions: z
    .array(
      z.strictObject({
        questionId: Slug,
        question: Text,
        answered: z.boolean(),
        followUps: z.number().int().min(0),
        points: z.array(z.strictObject({ point: Text, covered: z.boolean(), evidence: z.string() })).min(1),
        coverage: Pct,
        depth: Score5,
        depthNote: z.string(),
        modelAnswer: Text,
        score: Score5,
        wentWell: z.array(Text).max(3),
        gaps: z.array(Text).max(3),
        followUpHandling: z.string(),
        delivery: z.strictObject({ words: z.number().int().min(0), wordsPerMinute: z.number().int().min(0).nullable(), fillers: z.number().int().min(0), hedges: z.array(Text) }),
        offTrack: z.strictObject({ language: z.number().int().min(0), topic: z.number().int().min(0) }),
      }),
    )
    .min(1),
  communication: z.strictObject({
    score: Pct,
    structure: Score5,
    clarity: Score5,
    note: z.string(),
    fillers: z.strictObject({ total: z.number().int().min(0), perMinute: z.number().min(0), top: z.array(z.strictObject({ word: Text, count: z.number().int().min(1) })) }),
    words: z.number().int().min(0),
    wordsPerMinute: z.number().int().min(0).nullable(),
  }),
  improvements: z.array(Text).max(3),
  verdict: z.strictObject({ key: z.enum(["strong_hire", "hire", "lean_hire", "lean_no", "no_hire"]), label: Text, reason: Text }),
  competencies: z.array(z.strictObject({ name: Text, score: Score5, evidence: z.array(Text), note: z.string() })).max(6),
  strengths: z.array(SampleEvidence).max(3),
  risks: z.array(SampleEvidence).max(3),
  plan: z.array(z.strictObject({ week: z.number().int().min(1).max(4), focus: Text, action: Text })).max(4),
}) satisfies z.ZodType<VoiceReport>;

export const SampleReport = z.strictObject({
  /** The role the sample interview was for, as the report's heading shows it. */
  role: Text,
  /** The roadmap it belongs to (goals/<path>.yaml). */
  path: Slug,
  /** The date shown on the report. */
  date: IsoDate,
  /** The lesson each question links to under "Fix next", by question id (stops/<id>). */
  lessons: z.record(Slug, Slug),
  report: SampleVoiceReport,
});
export type SampleReport = z.infer<typeof SampleReport>;
