// What the lesson page and its full text are built from. Node only. PAY-23: the page (lesson-view.tsx) is static and
// public; the full text (lesson-body.tsx) of a Pro lesson is sent only by the server action in full-lesson.tsx.
import { notFound } from "next/navigation";
import { GENAI_PATH_ID, getContent, getExplainerVideo, getGlossary, getLevel, getStop, getStops, getTranslation, pathLessons, pathStages, pathsWithLesson } from "@/lib/content";
import type { LessonLang } from "@/lib/content/schema";
import { type IconName, themeOf } from "@/lib/themes";
import { booksForTheme } from "@/lib/roadmap/books-order";
import { roadmapHref } from "@/lib/paths";
import { resourceCard } from "@/lib/content/cards";
import { getInterviewViews } from "@/lib/content/interview";
import { xplorablesFor } from "@/lib/xplorables/catalog";
import { levelWords } from "@/lib/levels";
import type { SectionLink } from "./lesson-nav";
import type { LessonRoadmap } from "./lesson-roadmap";
import type { CheckQuestionView } from "./stop-progress";

export type PageLang = "en" | LessonLang;

const SECTION_ICON: Record<string, IconName> = {
  "What it is": "compass",
  "How it works": "flow",
  "A worked example": "play",
  "Common mistakes": "shield",
  Practice: "target",
};

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** An explainer's body split at its level-2 headings, so each part gets its own card. */
function splitSections(body: string): { title: string; body: string }[] {
  return body
    .split(/^## /m)
    .slice(1)
    .map((chunk) => {
      const nl = chunk.indexOf("\n");
      return { title: chunk.slice(0, nl).trim(), body: chunk.slice(nl + 1).trim() };
    });
}

/**
 * LS-7: one honest time for the lesson itself: the quick answer, why it matters and its parts at about 200 words a
 * minute, plus the explainer video, rounded up to 5 minutes. Courses, books and the other extras are optional and
 * not counted (the old line said "about 2 hours", the content's estimate with the course included).
 */
function lessonMinutes(texts: string[], videoSeconds = 0): number {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(5, Math.ceil((words / 200 + videoSeconds / 60) / 5) * 5);
}

/** LT-1: words around the lesson that change with its language. */
const LABELS = {
  en: { answer: "Quick answer", why: "Why it matters", cards: "Test your understanding", part: (i: number, n: number) => `Part ${i} of ${n}` },
  ta: { answer: "சுருக்கமா சொன்னா", why: "இது ஏன் முக்கியம்", cards: "உங்க understanding-ஐ test பண்ணுங்க", part: (i: number, n: number) => `Part ${i} / ${n}` },
  hi: { answer: "सीधा जवाब", why: "ये क्यों ज़रूरी है", cards: "अपनी समझ test करो", part: (i: number, n: number) => `Part ${i} / ${n}` },
  tanglish: { answer: "Short-aa sonna", why: "Idhu yen mukkiyam", cards: "Unga understanding-a test pannunga", part: (i: number, n: number) => `Part ${i} / ${n}` },
  hinglish: { answer: "Seedha jawab", why: "Ye kyun zaroori hai", cards: "Apni samajh test karo", part: (i: number, n: number) => `Part ${i} / ${n}` },
} as const;

/** Everything one lesson page shows, in English or (LT-1) one of its translations. */
export function lessonData(id: string, lang: PageLang) {
  const english = getStop(id);
  if (!english) notFound();
  const explainerVideo = getExplainerVideo(id);
  const tr = lang === "en" ? undefined : getTranslation(id, lang);
  if (lang !== "en" && !tr) notFound();
  // A translation replaces the words; everything else (videos, courses, the quick check) is shared.
  const stop = tr
    ? { ...english, title: tr.title, outcome: tr.outcome, answer: tr.answer, why_it_matters: tr.why_it_matters, flashcards: tr.flashcards, exercise: tr.exercise, ask: tr.ask.length ? tr.ask : english.ask, body: tr.body }
    : english;
  const L = LABELS[lang];
  // Section ids and icons come from the English headings, so links and icons match in every language.
  const enSections = splitSections(english.body);
  const sectionKey = (i: number, title: string) => enSections[i]?.title ?? title;

  const level = getLevel(stop.level);
  const paths = pathsWithLesson(stop.id);
  const terms = stop.key_terms.map((id) => getGlossary().find((g) => g.id === id)!);
  const explainer = stop.format !== "brief";
  const interview = getInterviewViews().filter((q) => q.stop.id === stop.id);
  const cards = [stop.primary_resource, ...stop.alternates].map(resourceCard);
  const more = stop.more.map(resourceCard);
  // RM-4: the Watch & learn panel holds only videos and, after them, video courses (VD-2); other courses and articles get full cards after the text.
  const isVideo = (c: (typeof cards)[number]) => Boolean(c.embed) || /video/i.test(c.kindLabel);
  const learn = [...stop.videos.map(resourceCard), ...cards, ...more].filter(isVideo).sort((a, b) => Number(a.kindLabel === "Video course") - Number(b.kindLabel === "Video course"));
  const courses = [...cards, ...more].filter((c) => !isVideo(c));
  // BK-4: up to two books for the lesson's topic, best first (ED-2: never by commission).
  const books = booksForTheme(getContent().books.map((b) => b.data), stop.theme, 2);
  const checks = new Map(getContent().checks.map(({ data: q }) => [q.id, q]));
  const check =
    stop.check.type === "project"
      ? { type: "project" as const, brief: stop.check.brief }
      : {
          type: "mcq" as const,
          questions: stop.check.question_ids.map((id): CheckQuestionView => {
            const q = checks.get(id)!;
            return { id: q.id, stem: q.stem, options: q.options, correct: q.correct, explanation: q.explanation };
          }),
        };

  const theme = themeOf(stop.theme);
  const sections = explainer ? splitSections(stop.body) : [];
  const navSections: SectionLink[] = [
    { id: "why", title: L.why, icon: "star" },
    ...sections.map((sec, i) => ({ id: slug(sectionKey(i, sec.title)), title: sec.title, icon: SECTION_ICON[sectionKey(i, sec.title)] ?? ("book" as const), part: i })),
    ...(english.explain_in_interview ? [{ id: "explain", title: "Explain it in an interview", icon: "mic" as const, optional: true }] : []),
    ...(stop.exercise ? [{ id: "try-it", title: stop.exercise.title, icon: "bolt" as const }] : []),
    ...(english.code_task ? [{ id: "write-code", title: "Write the code", icon: "play" as const }] : []),
    { id: "check", title: "Quick check", icon: "check" },
    // LS-7: the extras are grouped under "Optional", so the lesson reads as its parts and a check.
    ...(stop.flashcards.length ? [{ id: "flashcards", title: L.cards, icon: "check" as const, optional: true }] : []),
    ...(courses.length ? [{ id: "courses", title: "Best course", icon: "book" as const, optional: true }] : []),
    ...(books.length ? [{ id: "books", title: "Books", icon: "book" as const, optional: true }] : []),
    { id: "tutor", title: "Ask the AI tutor", icon: "sparkles", optional: true },
  ];
  const minutes = lessonMinutes([stop.answer, stop.why_it_matters, ...(explainer ? sections.map((x) => x.body) : [stop.body])], explainerVideo?.seconds ?? (explainerVideo ? 240 : 0));
  // RM-16: every roadmap this lesson is on; the page follows the one the learner came from.
  const roadmaps: LessonRoadmap[] = paths.map((p) => ({
    id: p.id,
    name: p.name,
    href: roadmapHref(p.id),
    lessons: pathLessons(p.id).map((l) => l.id),
    // AQ-10: the outline shows the path stage by stage.
    stages: pathStages(p).map((st) => ({ title: st.title, lessons: st.lessons })),
    crumbs:
      p.id === GENAI_PATH_ID
        ? [
            { href: roadmapHref(GENAI_PATH_ID), label: "Roadmap" },
            { href: `/roadmap/genai-engineer/${stop.level.toLowerCase()}`, label: `${levelWords(stop.level)}: ${level?.name ?? ""}` },
          ]
        : undefined,
  }));
  const onRoadmaps = getStops().filter((s) => roadmaps.some((r) => r.lessons.includes(s.id)));
  const titles = Object.fromEntries(onRoadmaps.map((s) => [s.id, s.title]));
  const levels = Object.fromEntries(onRoadmaps.map((s) => [s.id, s.level]));

  // MF-1 (owner tried a sample of three, then "Roll out", 2026-12-18): phones see one part at a time on every lesson
  // with more than one part.
  const fold = sections.length > 1;
  // MF-1: the folded videos row counts lessons and courses apart, as the panel itself does.
  const watchCourses = learn.filter((c) => c.kindLabel === "Video course").length;
  const watchNote = [
    learn.length - watchCourses > 0 && `${learn.length - watchCourses} ${learn.length - watchCourses === 1 ? "video" : "videos"}`,
    watchCourses > 0 && `${watchCourses} ${watchCourses === 1 ? "course" : "courses"}`,
  ]
    .filter(Boolean)
    .join(" and ");
  const moreNames = [
    english.explain_in_interview && "Interview answer",
    xplorablesFor(english.id).length > 0 && "Xplorable",
    stop.flashcards.length > 0 && "Flashcards",
    terms.length > 0 && "Key terms",
    courses.length > 0 && "Course",
    books.length > 0 && "Books",
    "AI tutor",
    interview.length > 0 && "Interview questions",
  ].filter(Boolean);

  return { lang, english, tr, stop, L, sectionKey, level, paths, terms, explainer, explainerVideo, interview, learn, courses, books, check, theme, sections, navSections, minutes, roadmaps, titles, levels, fold, watchNote, moreNames };
}
