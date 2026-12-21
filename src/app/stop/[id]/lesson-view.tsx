import { ReadingProgress } from "@/components/reading-progress";
import Link from "next/link";
import { ContentGate } from "@/components/account/content-gate";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { CodeNote, RunnableCode } from "@/components/playground/runnable-code";
import { CodeTask } from "@/components/playground/code-task";
import remarkGfm from "remark-gfm";
import { muted, textLink } from "@/components/ui";
import { pad } from "@/components/notebook";
import { GENAI_PATH_ID, getContent, getExplainerVideo, getGlossary, getLevel, getStop, getStops, getTranslation, pathLessons, pathStages, pathsWithLesson, translationLangs } from "@/lib/content";
import { LESSON_LANGS, type LessonLang } from "@/lib/content/schema";
import { LessonLanguages } from "./lesson-languages";
import { Icon } from "@/components/art/icons";
import { type IconName, themeOf } from "@/lib/themes";
import { LessonNav, type SectionLink } from "./lesson-nav";
import { LessonPartsLine, PartDoneBar } from "@/components/lesson-parts";
import { LearnPanel } from "./learn-panel";
import { BookCard } from "@/components/book-card";
import { booksForTheme } from "@/lib/roadmap/books-order";
import { LessonVisit } from "@/components/continue-card";
import { JsonLd } from "@/components/json-ld";
import { lessonGraph } from "@/lib/content/structured";
import { StopResources } from "./stop-resources";
import { roadmapHref } from "@/lib/paths";
import { resourceCard } from "@/lib/content/cards";
import { getInterviewViews } from "@/lib/content/interview";
import type { CheckQuestionView } from "./stop-progress";
import { StopProgressPanel } from "./stop-progress";
import { LessonTutor } from "./lesson-tutor";
import { LessonAsk } from "./lesson-ask";
import { LessonVideo } from "@/components/lesson-video";
import { StickyFit } from "@/components/sticky-fit";
import { LessonExercise } from "./lesson-exercise";
import { FoldPart, PartsFold, PhoneFold } from "./phone-fold";
import { type LessonRoadmap, LessonBar, LessonRoadmapProvider, RoadmapCrumbs, RoadmapLessons, RoadmapPrevNext } from "./lesson-roadmap";
import { Flashcards } from "@/components/flashcards";
import { aiEnabled } from "@/lib/ai/settings";
import { levelWords } from "@/lib/levels";
import { CopyCode } from "@/components/copy-code";
import { FlowDiagram } from "@/components/flow-diagram";
import { LessonDiagram } from "@/components/lesson-diagram";
import { FigurePlayer } from "@/components/figure/figure-player";
import { parseFigure } from "@/lib/figure/figure";
import { xplorablesFor } from "@/lib/xplorables/catalog";
import type { BlockKind } from "@/lib/diagram/blocks";
import { runsInBrowser } from "@/lib/playground/runs-in-browser";
import { definedNames, lessonCodeKind } from "@/lib/playground/lesson-code";

/** PG-8: the tip for code that only sets things up. */
function silentHint(code: string): string {
  const name = definedNames(code)[0];
  return name
    ? `This code sets up ${name} and prints nothing by itself. Add a line such as print(${name}(...)) with your own values, then run it again.`
    : "This code sets up values and prints nothing by itself. Add a print(...) line with one of its names, then run it again.";
}

/** Lesson text: headings, lists, code and tables styled without a typography plugin. Code scrolls inside its box at 360px. */
const PROSE =
  "mt-2 text-lg leading-8 break-words [&_p]:max-w-[68ch] [&_ul]:max-w-[68ch] [&_ol]:max-w-[68ch] [&_blockquote]:max-w-[68ch] [&_h2]:max-w-[68ch] [&_h3]:max-w-[68ch] [&_table]:text-base [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-6 [&_h3]:font-semibold [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6 [&_strong]:font-semibold [&_blockquote]:mt-3 [&_blockquote]:border-l-4 [&_blockquote]:border-zinc-300 [&_blockquote]:pl-4 [&_blockquote]:text-zinc-700 dark:[&_blockquote]:border-zinc-700 dark:[&_blockquote]:text-zinc-300 [&_pre]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-zinc-100 [&_pre]:p-3 [&_pre]:text-sm dark:[&_pre]:bg-zinc-900 [&_:not(pre)>code]:rounded [&_:not(pre)>code]:bg-zinc-100 [&_:not(pre)>code]:px-1 dark:[&_:not(pre)>code]:bg-zinc-900 [&_table]:mt-3 [&_table]:block [&_table]:overflow-x-auto [&_td]:border [&_td]:border-zinc-300 [&_td]:p-2 [&_th]:border [&_th]:border-zinc-300 [&_th]:p-2 [&_th]:text-left dark:[&_td]:border-zinc-700 dark:[&_th]:border-zinc-700 [&_table]:w-full [&_table]:border-collapse [&_th]:bg-zinc-100 dark:[&_th]:bg-zinc-900 [&_pre:has(>code.language-text)]:border [&_pre:has(>code.language-text)]:border-zinc-200 [&_pre:has(>code.language-text)]:bg-zinc-50 [&_pre:has(>code.language-text)]:p-4 [&_pre:has(>code.language-text)]:leading-6 [&_pre:has(>code.language-text)]:text-zinc-800 dark:[&_pre:has(>code.language-text)]:border-zinc-800 dark:[&_pre:has(>code.language-text)]:bg-zinc-950 dark:[&_pre:has(>code.language-text)]:text-zinc-200";

/** Code blocks and tables scroll sideways on phones, so keyboard users must be able to focus them (WCAG 2.1.1). */
/** PG-4: Python examples in lessons get a "Run this code" button; other code stays as it is. */
function LessonPre(props: React.ComponentProps<"pre">) {
  const child = props.children as React.ReactElement<{ className?: string; children?: unknown }> | undefined;
  const lang = child?.props?.className ?? "";
  const text = typeof child?.props?.children === "string" ? child.props.children : null;
  // RM-14: a ```flow block is a diagram, drawn as SVG.
  if (/\blanguage-flow\b/.test(lang) && text) return <FlowDiagram source={text} />;
  // FG-1: an animated figure that builds up step by step. content:validate stops a broken one before release.
  if (/\blanguage-figure\b/.test(lang) && text) {
    let figure;
    try {
      figure = parseFigure(text);
    } catch {
      return null;
    }
    return <FigurePlayer figure={figure} />;
  }
  // DG-1: the other diagram kinds, drawn as HTML that restacks on phones.
  const diagram = lang.match(/\blanguage-(compare|layers|stat|beforeafter|cycle)\b/)?.[1] as BlockKind | undefined;
  if (diagram && text) return <LessonDiagram kind={diagram} source={text} />;
  // Text blocks (language-text) are program output and logs: no Copy button on those.
  const pre = /\blanguage-text\b/.test(lang) ? <pre tabIndex={0} {...props} /> : <CopyCode><pre tabIndex={0} {...props} className={`${props.className ?? ""} pr-16`} /></CopyCode>;
  // PG-6: only code whose imports Pyodide can load gets the button; the rest stays copyable.
  if (!text || !/\blanguage-(python|py)\b/.test(lang) || !runsInBrowser(text)) return pre;
  // PG-8: say what to do with code that prints nothing, and do not offer Run on an excerpt that cannot run alone.
  const kind = lessonCodeKind(text);
  if (kind === "excerpt")
    return (
      <div className="my-5">
        {pre}
        <CodeNote>Part of a larger program, so it does not run on its own. Read it to follow the idea, or copy it into your own project.</CodeNote>
      </div>
    );
  return (
    <RunnableCode code={text.replace(/\n$/, "")} aiOn={aiEnabled()} hint={kind === "silent" ? silentHint(text) : undefined}>
      {pre}
    </RunnableCode>
  );
}

const MDX_COMPONENTS = {
  pre: LessonPre,
  table: (props: React.ComponentProps<"table">) => <table tabIndex={0} {...props} />,
};
const MDX_OPTIONS = { mdxOptions: { remarkPlugins: [remarkGfm] } };

const SECTION_ICON: Record<string, IconName> = {
  "What it is": "compass",
  "How it works": "flow",
  "A worked example": "play",
  "Common mistakes": "shield",
  Practice: "target",
};
/** 2026-11-06, owner request: every lesson section is the same plain white card with a soft shadow. */
// RS-3: one reading column, sections divided by a thin line, not boxed cards inside a boxed page.
const CARD = "border-t border-zinc-200 pt-8 dark:border-zinc-800";

/** AQ-10: the right rail's cards. */
const RAIL_CARD = "rounded-2xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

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

/** LS-7: marks a block the learner can skip; the lesson is its parts and the quick check. */
const OptionalChip = () => (
  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">Optional</span>
);

/** LT-1: words around the lesson that change with its language. */
const LABELS = {
  en: { answer: "Quick answer", why: "Why it matters", cards: "Test your understanding", part: (i: number, n: number) => `Part ${i} of ${n}` },
  ta: { answer: "சுருக்கமா சொன்னா", why: "இது ஏன் முக்கியம்", cards: "உங்க understanding-ஐ test பண்ணுங்க", part: (i: number, n: number) => `Part ${i} / ${n}` },
  hi: { answer: "सीधा जवाब", why: "ये क्यों ज़रूरी है", cards: "अपनी समझ test करो", part: (i: number, n: number) => `Part ${i} / ${n}` },
  tanglish: { answer: "Short-aa sonna", why: "Idhu yen mukkiyam", cards: "Unga understanding-a test pannunga", part: (i: number, n: number) => `Part ${i} / ${n}` },
  hinglish: { answer: "Seedha jawab", why: "Ye kyun zaroori hai", cards: "Apni samajh test karo", part: (i: number, n: number) => `Part ${i} / ${n}` },
} as const;

/** The lesson page, in English or (LT-1) one of its translations. */
export async function LessonView({ id, lang = "en" }: { id: string; lang?: "en" | LessonLang }) {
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
  const langs = translationLangs(id);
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
  const titles = Object.fromEntries(getStops().filter((s) => roadmaps.some((r) => r.lessons.includes(s.id))).map((s) => [s.id, s.title]));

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

  const explainEl = (
    <>
          {/* LS-4: interviewers say "explain X", so every lesson ends with how to say it out loud. Interviews are
              in English, so this stays in English on translated pages too. */}
          {english.explain_in_interview && (() => {
            const en = english.explain_in_interview;
            // LT-1: a translated page explains it in its language, and keeps the English to say in the interview.
            const here = tr?.explain_in_interview ?? en;
            const translated = here !== en;
            return (
              <section id="explain" aria-labelledby="explain-h" className={`mt-6 scroll-mt-24 ${CARD}`}>
                <h2 id="explain-h" className="flex items-center gap-3 text-xl font-semibold">
                  <span className="grid size-9 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                    <Icon name="mic" size={18} />
                  </span>
                  How to explain this in an interview
                  <OptionalChip />
                </h2>
                <p className={`mt-2 text-sm ${muted}`}>
                  Asked to &ldquo;explain {english.title.replace(/[.?]$/, "")}&rdquo;, say it in about 30 to 45 seconds:
                </p>
                <blockquote className="mt-3 border-l-4 border-brand-600 pl-4 text-lg leading-8 text-zinc-900 dark:text-zinc-100" lang={translated ? undefined : "en"}>
                  {here.answer}
                </blockquote>
                <div className="mt-5 rounded-2xl bg-zinc-50 p-4 dark:bg-zinc-950" lang={translated ? undefined : "en"}>
                  <p className="text-sm font-semibold">Likely follow-up: {here.follow_up}</p>
                  <p className="mt-1 leading-7">{here.follow_up_answer}</p>
                </div>
                {translated && (
                  <details className="mt-4 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800" lang="en">
                    <summary className="cursor-pointer font-semibold">In English, as you would say it in the interview</summary>
                    <p className="mt-2 leading-7">{en.answer}</p>
                    <p className="mt-3 text-sm font-semibold">Likely follow-up: {en.follow_up}</p>
                    <p className="mt-1 leading-7">{en.follow_up_answer}</p>
                  </details>
                )}
                <p className="mt-4 text-sm">
                  <Link href="/interview/simulator" className={textLink}>
                    Say this answer out loud and get it scored
                  </Link>
                </p>
              </section>
            );
          })()}
    </>
  );

  const xploreEl = (
    <>
          {/* XP-1: the Xplorables that show this lesson's idea moving. */}
          {xplorablesFor(english.id).length > 0 && (
            <section aria-labelledby="xplore-h" className={`mt-6 ${CARD}`}>
              <h2 id="xplore-h" className="flex items-center gap-3 text-xl font-semibold">
                <span className="grid size-9 place-items-center rounded-2xl bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  <Icon name="bolt" size={18} />
                </span>
                Play with the idea
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {xplorablesFor(english.id).map((x) => (
                  <li key={x.id}>
                    <Link href={`/xplorables/${x.id}`} className="block h-full rounded-2xl border border-zinc-200 p-4 hover:border-brand-700 dark:border-zinc-800 dark:hover:border-brand-300">
                      <span className="text-xs font-medium text-brand-800 dark:text-brand-300">Xplorable · {x.minutes} min</span>
                      <span className="mt-1 block font-semibold">{x.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
    </>
  );

  const tryItEl = (
    <>
          {stop.exercise && (
            <section id="try-it" aria-labelledby="try-it-h" className={`mt-6 scroll-mt-24 ${CARD}`}>
              <h2 id="try-it-h" className="flex items-center gap-3 text-xl font-semibold">
                <span className="grid size-9 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  <Icon name="bolt" size={18} />
                </span>
                {stop.exercise.title}
              </h2>
              <LessonExercise setup={stop.exercise.setup} questions={stop.exercise.questions} />
            </section>
          )}
    </>
  );

  const writeCodeEl = (
    <>
          {english.code_task && (
            <section id="write-code" aria-labelledby="write-code-h" className={`mt-6 scroll-mt-24 ${CARD}`}>
              <h2 id="write-code-h" className="flex items-center gap-3 text-xl font-semibold">
                <span className="grid size-9 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  <Icon name="play" size={18} />
                </span>
                Write the code
              </h2>
              <CodeTask id={english.id} aiOn={aiEnabled()} {...english.code_task} />
            </section>
          )}
    </>
  );

  const flashEl = (
    <>
          {stop.flashcards.length > 0 && (
            <div id="flashcards" className="mt-6 scroll-mt-24">
              <Flashcards cards={stop.flashcards} storageKey={`xplaind.cards.${stop.id}${lang === "en" ? "" : `.${lang}`}`} />
            </div>
          )}
    </>
  );

  const termsEl = (
    <>
          {terms.length > 0 && (
            <section aria-labelledby="terms-heading" className={`mt-6 ${CARD}`}>
              <h2 id="terms-heading" className="text-xl font-semibold">
                Key terms
              </h2>
              <p className={`mt-1 text-sm ${muted}`}>Tap a term to see what it means.</p>
              <div className="mt-3 flex flex-col gap-2">
                {terms.map((t) => (
                  <details key={t.id} className="group rounded-2xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 font-medium [&::-webkit-details-marker]:hidden">
                      {t.term}
                      <span aria-hidden="true" className="transition group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-2 leading-7">{t.definition}</p>
                    <Link href={`/glossary#${t.id}`} className={`mt-1 inline-block text-sm ${textLink}`}>
                      More in the glossary
                    </Link>
                  </details>
                ))}
              </div>
            </section>
          )}
    </>
  );

  const coursesEl = (
    <>
{courses.length > 0 && (
            <section id="courses" aria-labelledby="courses-h" className="mt-8 scroll-mt-24">
              <h2 id="courses-h" className="flex flex-wrap items-center gap-3 text-xl font-semibold">
                {explainer ? "Go deeper: the best course" : "Learn it"}
                {explainer && <OptionalChip />}
              </h2>
              <StopResources stopId={stop.id} cards={courses} />
            </section>
          )}
    </>
  );

  const booksEl = (
    <>
          {books.length > 0 && (
            <section id="books" aria-labelledby="books-h" className="mt-8 scroll-mt-24">
              <h2 id="books-h" className="flex flex-wrap items-center gap-3 text-xl font-semibold">
                Books on this topic
                <OptionalChip />
              </h2>
              <ul className="mt-3 flex flex-col gap-3">
                {books.map((b) => (
                  <li key={b.id}>
                    <BookCard book={b} compact />
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm">
                <Link href="/books" className={textLink}>
                  All recommended books
                </Link>
              </p>
            </section>
          )}
    </>
  );

  const checkEl = (
    <>
          <section id="check" aria-labelledby="check-h" className={`mt-8 scroll-mt-24 ${CARD}`}>
            <h2 id="check-h" className="flex flex-wrap items-center gap-3 text-xl font-semibold">
              <Icon name="check" size={22} className="text-emerald-700 dark:text-emerald-400" /> Check
            </h2>
            <StopProgressPanel stopId={stop.id} title={stop.title} check={check} interviewQuestion={interview[0]?.id} />
          </section>
    </>
  );

  const tutorEl = (
    <>
          <section id="tutor" aria-labelledby="tutor-h" className={`mt-8 scroll-mt-24 ${CARD}`}>
            <h2 id="tutor-h" className="flex items-center gap-2 text-xl font-semibold">
              <Icon name="chat" size={20} className="text-zinc-500 dark:text-zinc-400" /> Stuck? Ask the AI tutor
              <OptionalChip />
            </h2>
            <p className={`mt-1 text-sm ${muted}`}>It has read this lesson and answers questions about it, with new examples.</p>
            <div className="mt-4">
              <LessonTutor enabled={aiEnabled()} lessonId={stop.id} title={stop.title} starters={stop.ask} />
            </div>
          </section>
    </>
  );

  const interviewEl = (
    <>
          {interview.length > 0 && (
            <section id="interview" aria-labelledby="interview-h" className="mt-10 scroll-mt-24">
              <h2 id="interview-h" className="text-xl font-semibold">
                Interview questions on this
              </h2>
              <ul className="mt-3 flex flex-col gap-2">
                {interview.map((q) => (
                  <li key={q.id} className="flex flex-wrap items-baseline gap-x-3">
                    <Link href={`/interview/${q.id}`} className={textLink}>
                      {q.question}
                    </Link>
                    <Link href={`/interview/simulator?question=${q.id}`} className="text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400">
                      Answer it out loud
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
    </>
  );

  return (
    <LessonRoadmapProvider roadmaps={roadmaps} titles={titles} current={stop.id}>
    <main lang={lang === "en" ? undefined : LESSON_LANGS.find((l) => l.id === lang)?.htmlLang}>
      {/* MO-2: a reading-progress bar under the top bar. */}
      <ReadingProgress />
      <LessonVisit stopId={stop.id} />
      {lang === "en" && <JsonLd data={lessonGraph(stop, paths, explainerVideo)} />}
      {/* RM-15: "On this page" on the left, the lesson in the middle, videos and the path's lessons on the right. */}
      <div className="lesson-grid mx-auto grid max-w-7xl gap-8 px-4 pb-16 md:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_260px] min-[1440px]:max-w-[88rem] min-[1440px]:grid-cols-[16rem_minmax(0,1fr)_288px]">
        <div className="focus-hide min-w-0">
          <LessonNav stopId={stop.id} sections={navSections} course={<RoadmapLessons />} />
        </div>
        <div className="lesson-main min-w-0 pt-6 lg:pt-10 xl:order-2">
          {/* UX-28 (audit row 4): a light lesson header in the reading column, in place of the dark band and the
              particle sculpture: crumbs, the title, one line of facts and how much has been read. */}
          <header className="mb-6">
            <div className="flex items-center justify-between gap-4">
              {/* HD-7: the notebook's page head: the margin's teal rule and lowercase mono crumbs. */}
              <nav aria-label="Breadcrumb" className="focus-hide flex flex-wrap items-center gap-x-1 font-mono text-xs text-brand-800 lowercase dark:text-brand-300 [&_a]:decoration-brand-300 [&_a]:underline-offset-4 [&_a]:hover:text-brand-950 dark:[&_a]:hover:text-white">
                <span aria-hidden="true" className="nb-rule mr-2" />
                <RoadmapCrumbs />
                <span> / </span>
                <Link href={`/topics/${theme.id}`} className="underline underline-offset-2">
                  {theme.label}
                </Link>
              </nav>
            </div>
            <h1 className="mt-3 text-h2 leading-9 font-semibold tracking-[-0.03em] text-balance md:text-[2.375rem] md:leading-[2.75rem]">{stop.title}</h1>
            <p className="mt-2 max-w-2xl text-base leading-7 text-zinc-700 md:text-lg dark:text-zinc-300">{stop.outcome}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
              {langs.length > 0 && <LessonLanguages id={stop.id} current={lang} available={langs} />}
              <p className="flex flex-wrap items-center gap-x-1 font-mono text-xs text-zinc-600 lowercase dark:text-zinc-400">
                {stop.tier === "expert" ? "Expert" : levelWords(stop.level)} · About {minutes} minutes
                {sections.length > 0 && (
                  <>
                    {" · "}
                    <LessonPartsLine stopId={stop.id} of={sections.length} />
                    {" · extras optional"}
                  </>
                )}
              </p>
            </div>
          </header>
          {/* VID-1: the lesson's own animated explainer, first, once it is on YouTube. */}
          {explainerVideo && (
            // VID-1: the lesson's explainer in our own player: no YouTube frame, ads or "more videos" at the end.
            <section aria-labelledby="explainer-h" className="mb-8">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Watch first{explainerVideo.seconds ? ` · ${Math.round(explainerVideo.seconds / 60)} minutes` : " · about 4 minutes"}
              </p>
              <h2 id="explainer-h" className="mt-1 mb-3 text-lg font-semibold">
                {explainerVideo.title}
              </h2>
              {/* AQ-10: a branded start screen; the player loads on the first tap. */}
              <LessonVideo url={explainerVideo.url} poster={explainerVideo.poster} title={explainerVideo.title} minutes={explainerVideo.seconds ? Math.max(1, Math.round(explainerVideo.seconds / 60)) : 4} />
            </section>
          )}

          {/* SE-4: the answer first, in plain words, for readers in a hurry and for search and AI results. */}
          <section aria-labelledby="answer-h" className={CARD}>
            <h2 id="answer-h" className="font-mono text-sm text-brand-800 lowercase dark:text-brand-300">
              {L.answer}
            </h2>
            <p className="mt-1 text-lg leading-8 text-zinc-900 dark:text-zinc-100">{stop.answer}</p>
          </section>

          <section id="why" aria-labelledby="why-h" className={`mt-6 scroll-mt-24 ${CARD}`}>
            <h2 id="why-h" className="flex items-center gap-2 text-lg font-semibold">
              {L.why}
            </h2>
            <p className="mt-2 max-w-[68ch] text-lg leading-8">{stop.why_it_matters}</p>
          </section>

          {/* CG-1: the quick answer and why it matters are open to everyone; the rest needs a free account. */}
          <ContentGate reason="lesson" title="Read the rest with a free account" text={`The rest of this lesson: ${sections.length || 1} ${sections.length === 1 ? "part" : "parts"}, video lessons, the best course, practice and a quick check. Your account also opens every roadmap and one 2-question mock interview with a full report.`}>
          {explainer ? (
            fold ? (
              <PartsFold stopId={stop.id} ids={sections.map((sec, i) => slug(sectionKey(i, sec.title)))}>
                {sections.map((sec, i) => {
                  const id = slug(sectionKey(i, sec.title));
                  return (
                    <Fragment key={id}>
                      <FoldPart
                        index={i}
                        id={id}
                        minutes={Math.max(1, Math.ceil(sec.body.split(/\s+/).length / 200))}
                        className={`mt-6 scroll-mt-24 ${CARD}`}
                        heading={
                          <>
                            <PartNumber n={i + 1} />
                            <span>
                              <span className="block font-mono text-xs font-normal text-zinc-600 lowercase dark:text-zinc-400">{L.part(i + 1, sections.length)}</span>
                              {sec.title}
                            </span>
                          </>
                        }
                      >
                        <div className={PROSE}>
                          <MDXRemote source={sec.body} components={MDX_COMPONENTS} options={MDX_OPTIONS} />
                        </div>
                        <PartDoneBar stopId={stop.id} index={i} of={sections.length} nextId={i + 1 < sections.length ? slug(sectionKey(i + 1, sections[i + 1].title)) : "check"} />
                      </FoldPart>
                      {i === 0 && learn.length > 0 && (
                        <PhoneFold id="watch" label="Watch & learn" note={`${watchNote}, optional`} className="mt-6 xl:hidden">
                          <LearnPanel stopId={stop.id} items={learn} headingId="learn-top" />
                        </PhoneFold>
                      )}
                    </Fragment>
                  );
                })}
              </PartsFold>
            ) : (
              sections.map((sec, i) => (
                <Fragment key={sectionKey(i, sec.title)}>
                <section
                  id={slug(sectionKey(i, sec.title))}
                  aria-labelledby={`${slug(sectionKey(i, sec.title))}-h`}
                  className={`mt-6 scroll-mt-24 ${CARD}`}
                >
                  <h2 id={`${slug(sectionKey(i, sec.title))}-h`} className="flex items-center gap-3 text-xl font-semibold">
                    <PartNumber n={i + 1} />
                    <span>
                      <span className="block font-mono text-xs font-normal text-zinc-600 lowercase dark:text-zinc-400">
                        {L.part(i + 1, sections.length)}
                      </span>
                      {sec.title}
                    </span>
                  </h2>
                  <div className={PROSE}>
                    <MDXRemote source={sec.body} components={MDX_COMPONENTS} options={MDX_OPTIONS} />
                  </div>
                  <PartDoneBar stopId={stop.id} index={i} of={sections.length} nextId={i + 1 < sections.length ? slug(sectionKey(i + 1, sections[i + 1].title)) : "check"} />
                </section>
                {/* On phones the videos come once the learner has the idea, after the first part. */}
                {i === 0 && (
                  <div className="mt-6 xl:hidden">
                    <LearnPanel stopId={stop.id} items={learn} headingId="learn-top" />
                  </div>
                )}
                </Fragment>
              ))
            )
          ) : (
            <section className="mt-6">
              <h2 className="text-xl font-semibold">Do it</h2>
              <div className={PROSE}>
                <MDXRemote source={stop.body} components={MDX_COMPONENTS} options={MDX_OPTIONS} />
              </div>
            </section>
          )}
          {!explainer && (
            <div className="mt-6 xl:hidden">
              <LearnPanel stopId={stop.id} items={learn} headingId="learn-top" />
            </div>
          )}

          {fold ? (
            <>
              {/* MF-1: the lesson's own work comes first, then the extras in one group that
                  phones see folded. */}
              {tryItEl}
              {writeCodeEl}
              {checkEl}
              <PhoneFold id="more" label="More for this lesson" note={`Optional: ${moreNames.join(" · ")}`} className="mt-8">
                {explainEl}
                {xploreEl}
                {flashEl}
                {termsEl}
                {coursesEl}
                {booksEl}
                {tutorEl}
                {interviewEl}
              </PhoneFold>
            </>
          ) : (
            <>
              {explainEl}
              {xploreEl}
              {tryItEl}
              {writeCodeEl}
              {flashEl}
              {termsEl}
              {coursesEl}
              {booksEl}
              {checkEl}
              {tutorEl}
              {interviewEl}
            </>
          )}

          </ContentGate>

          <div className="lg:hidden">
            <RoadmapLessons />
          </div>

          <RoadmapPrevNext />

          {/* RM-10: where this lesson sits, and tags that open the Library filtered the same way. */}
          <section aria-labelledby="related-h" className="mt-10 border-t border-zinc-200 pt-6 dark:border-zinc-800">
            <h2 id="related-h" className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Related
            </h2>
            {paths.length > 0 && (
              <p className={`mt-2 text-sm ${muted}`}>
                On {paths.length === 1 ? "the roadmap" : "these roadmaps"}:{" "}
                {paths.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 && ", "}
                    <Link href={roadmapHref(p.id)} className={textLink}>
                      {p.name}
                    </Link>
                  </span>
                ))}
              </p>
            )}
            <p className="mt-3 flex flex-wrap items-center gap-2 text-sm" aria-label="Tags">
              <Link href={`/library/lessons?topic=${stop.theme}`} className="inline-flex min-h-11 items-center rounded-full bg-brand-50 px-3 font-medium text-brand-900 ring-1 ring-brand-200 hover:bg-brand-100 dark:hover:bg-brand-900 dark:bg-brand-950 dark:text-brand-200 dark:ring-brand-900">
                {theme.label}
              </Link>
              <Link href={`/library/lessons?level=${stop.level}`} className="inline-flex min-h-11 items-center rounded-full bg-brand-50 px-3 font-medium text-brand-900 ring-1 ring-brand-200 hover:bg-brand-100 dark:hover:bg-brand-900 dark:bg-brand-950 dark:text-brand-200 dark:ring-brand-900">
                {levelWords(stop.level)}: {level?.name}
              </Link>
              {stop.videos.length > 0 && (
                <Link href={`/library?topic=${stop.theme}`} className="inline-flex min-h-11 items-center rounded-full bg-brand-50 px-3 font-medium text-brand-900 ring-1 ring-brand-200 hover:bg-brand-100 dark:hover:bg-brand-900 dark:bg-brand-950 dark:text-brand-200 dark:ring-brand-900">
                  Video lessons
                </Link>
              )}
              {terms.map((t) => (
                <Link key={t.id} href={`/library/glossary#${t.id}`} className="inline-flex min-h-11 items-center rounded-full bg-zinc-100 px-3 text-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {t.term}
                </Link>
              ))}
            </p>
          </section>
        </div>
        {/* AQ-10: the rail is never empty: key terms and sample questions for everyone, the videos once signed in
            (CG-1). No scrollbar of its own; if it is taller than the window it scrolls with the page. */}
        <aside aria-label="About this lesson" className="focus-hide hidden min-w-0 xl:order-3 xl:block xl:pt-10">
          <StickyFit top={80} className="top-20 flex flex-col gap-4 pb-4">
            {terms.length > 0 && (
              <section aria-labelledby="terms-rail-h" className={RAIL_CARD}>
                <h2 id="terms-rail-h" className="text-card font-semibold">
                  Key terms
                </h2>
                <ul className="mt-3 flex flex-col gap-3">
                  {terms.slice(0, 6).map((t) => (
                    <li key={t.id}>
                      <Link href={`/glossary#${t.id}`} className="text-card font-medium text-brand-800 underline-offset-2 hover:underline dark:text-brand-300">
                        {t.term}
                      </Link>
                      <p className="mt-0.5 line-clamp-2 text-sm leading-5 text-zinc-600 dark:text-zinc-400">{t.definition}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {stop.flashcards.length > 0 && <LessonAsk questions={stop.flashcards.slice(0, 2).map((c) => c.q)} className={RAIL_CARD} />}
            <ContentGate reason="lesson" title="" text="" fallback={null}>
              <LearnPanel stopId={stop.id} items={learn} headingId="learn-side" />
            </ContentGate>
          </StickyFit>
        </aside>
      </div>

      {/* RS-3: Previous, Learning / Done / Skip and Next in one floating bar, on every screen (RM-7 kept it to phones). */}
      <LessonBar stopId={stop.id} title={stop.title} />
    </main>
    </LessonRoadmapProvider>
  );
}

/** HD-7: a lesson part's number, set like the home page's margin numbers: mono teal over a short teal rule. */
function PartNumber({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="flex w-9 shrink-0 flex-col self-start pt-1 font-mono text-base font-medium text-brand-800 tabular-nums dark:text-brand-300">
      {pad(n)}
      <span className="mt-1 block h-0.5 w-6 bg-brand-700 dark:bg-brand-300" />
    </span>
  );
}
