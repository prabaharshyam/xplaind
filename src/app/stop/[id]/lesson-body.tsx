import Link from "next/link";
import { Fragment } from "react";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { CodeNote, RunnableCode } from "@/components/playground/runnable-code";
import { CodeTask } from "@/components/playground/code-task";
import { muted, textLink } from "@/components/ui";
import { pad } from "@/components/notebook";
import { Icon } from "@/components/art/icons";
import { PartDoneBar } from "@/components/lesson-parts";
import { BookCard } from "@/components/book-card";
import { Flashcards } from "@/components/flashcards";
import { aiEnabled } from "@/lib/ai/settings";
import { CopyCode } from "@/components/copy-code";
import { FlowDiagram } from "@/components/flow-diagram";
import { LessonDiagram } from "@/components/lesson-diagram";
import { FigurePlayer } from "@/components/figure/figure-player";
import { parseFigure } from "@/lib/figure/figure";
import { xplorablesFor } from "@/lib/xplorables/catalog";
import type { BlockKind } from "@/lib/diagram/blocks";
import { runsInBrowser } from "@/lib/playground/runs-in-browser";
import { definedNames, lessonCodeKind } from "@/lib/playground/lesson-code";
import { LearnPanel } from "./learn-panel";
import { StopResources } from "./stop-resources";
import { StopProgressPanel } from "./stop-progress";
import { LessonTutor } from "./lesson-tutor";
import { LessonExercise } from "./lesson-exercise";
import { FoldPart, PartsFold, PhoneFold } from "./phone-fold";
import { lessonData, type PageLang, slug } from "./lesson-data";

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

/** 2026-11-06, owner request: every lesson section is the same plain white card with a soft shadow. */
// RS-3: one reading column, sections divided by a thin line, not boxed cards inside a boxed page.
export const CARD = "border-t border-zinc-200 pt-8 dark:border-zinc-800";

/** LS-7: marks a block the learner can skip; the lesson is its parts and the quick check. */
const OptionalChip = () => (
  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">Optional</span>
);

/**
 * The lesson after its open preview (the quick answer and why it matters): the parts, the practice, the check and the
 * extras. A basics lesson has it in the page behind the free sign-up (CG-1). PAY-23: a Pro lesson never does: only
 * full-lesson.tsx renders this for it, after checking the learner's pass on the server.
 */
export function LessonBody({ id, lang }: { id: string; lang: PageLang }) {
  const { english, tr, stop, L, sectionKey, terms, explainer, interview, learn, courses, books, check, sections, fold, watchNote, moreNames } = lessonData(id, lang);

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
    <>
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
    </>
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
