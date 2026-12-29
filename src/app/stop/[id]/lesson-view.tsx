import Link from "next/link";
import type { ReactNode } from "react";
import { ReadingProgress } from "@/components/reading-progress";
import { ContentGate } from "@/components/account/content-gate";
import { textLink, muted } from "@/components/ui";
import { getStop, translationLangs } from "@/lib/content";
import { LESSON_LANGS } from "@/lib/content/schema";
import { LessonLanguages } from "./lesson-languages";
import { LessonNav } from "./lesson-nav";
import { LessonPartsLine } from "@/components/lesson-parts";
import { LearnPanel } from "./learn-panel";
import { LessonVisit } from "@/components/continue-card";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbGraph } from "@/lib/breadcrumbs";
import { lessonGraph } from "@/lib/content/structured";
import { roadmapHref } from "@/lib/paths";
import { LessonAsk } from "./lesson-ask";
import { LessonVideo } from "@/components/lesson-video";
import { StickyFit } from "@/components/sticky-fit";
import { LessonBar, LessonRoadmapProvider, RoadmapCrumbs, RoadmapLessons, RoadmapPrevNext } from "./lesson-roadmap";
import { levelWords } from "@/lib/levels";
import { studyTime } from "@/lib/text";
import { clip } from "@/lib/seo";
import { proOpen } from "@/lib/billing/config";
import { isFreeLesson, isOpenLesson } from "@/lib/lesson-access";
import { ProTag } from "@/components/pro-tag";
import { CARD, LessonBody } from "./lesson-body";
import { lessonData, type PageLang } from "./lesson-data";
import { fullLesson } from "./full-lesson";
import { PhoneFold } from "./phone-fold";
import { ProCard } from "./pro-card";
import { ProLessonBody, ProLessonNav, ProLessonProvider, WithFullLesson } from "./pro-lesson";

/** AQ-10: the right rail's cards. */
const RAIL_CARD = "rounded-2xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800";

/** The lesson page, in English or (LT-1) one of its translations. */
export async function LessonView({ id, lang = "en" }: { id: string; lang?: PageLang }) {
  const data = lessonData(id, lang);
  const { stop, L, level, paths, terms, explainerVideo, learn, theme, sections, navSections, minutes, roadmaps, titles, levels, watchNote } = data;
  const langs = translationLangs(id);
  // PAY-23: every lesson that is not free (lesson-access.ts) needs a pass, and only while passes can be bought. The locked part is not in
  // this page at all (see full-lesson.tsx), so what follows must never render LessonBody for a Pro lesson.
  const pro = proOpen() && !isFreeLesson(stop);
  const path = `/stop/${stop.id}${lang === "en" ? "" : `/${lang}`}`;
  const wrap = (page: ReactNode) =>
    pro ? (
      <ProLessonProvider id={stop.id} lang={lang} load={fullLesson}>
        {page}
      </ProLessonProvider>
    ) : (
      page
    );

  return wrap(
    <LessonRoadmapProvider roadmaps={roadmaps} titles={titles} levels={levels} current={stop.id}>
    <main lang={lang === "en" ? undefined : LESSON_LANGS.find((l) => l.id === lang)?.htmlLang}>
      {/* MO-2: a reading-progress bar under the top bar. */}
      <ReadingProgress />
      <LessonVisit stopId={stop.id} />
      {lang === "en" ? (
        <JsonLd data={lessonGraph(stop, paths, explainerVideo, pro)} />
      ) : (
        // CR-2: a translation sits under its English lesson.
        <JsonLd data={breadcrumbGraph([{ href: "/paths", label: "Roadmaps" }, { href: `/stop/${stop.id}`, label: getStop(id)?.title ?? stop.title }], stop.title)} />
      )}
      {/* RM-15: "On this page" on the left, the lesson in the middle, videos and the path's lessons on the right. */}
      <div className="lesson-grid mx-auto grid max-w-7xl gap-8 px-4 pb-16 md:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_260px] min-[1440px]:max-w-[88rem] min-[1440px]:grid-cols-[16rem_minmax(0,1fr)_288px]">
        <div className="focus-hide min-w-0">
          {pro ? (
            <ProLessonNav
              stopId={stop.id}
              sections={navSections}
              locked={[
                { id: "why", title: L.why, icon: "star" },
                { id: "full-lesson", title: "The full lesson", icon: "lock" },
              ]}
              course={<RoadmapLessons />}
            />
          ) : (
            <LessonNav stopId={stop.id} sections={navSections} course={<RoadmapLessons />} />
          )}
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
              <p className="font-mono text-xs leading-5 text-zinc-600 lowercase dark:text-zinc-400">
                {stop.tier === "expert" ? "Expert" : levelWords(stop.level)}
                <ProTag id={stop.id} level={stop.level} className="ml-1" /> · About {minutes} minutes, {studyTime(stop.hours).replace("about ", "")}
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
              <LessonVideo url={explainerVideo.url} poster={explainerVideo.poster} title={explainerVideo.title} level={stop.tier === "expert" ? "expert" : levelWords(stop.level)} minutes={explainerVideo.seconds ? Math.max(1, Math.round(explainerVideo.seconds / 60)) : 4} />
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

          {pro ? (
            <ProLessonBody
              card={<ProCard data={data} path={path} />}
              after={
                // The hand-picked videos are free with an account, as in the Library; on wide screens they are in the rail.
                learn.length > 0 && (
                  <ContentGate reason="lesson" title="" text="" fallback={null}>
                    <PhoneFold id="watch" label="Watch & learn" note={`${watchNote}, free`} className="mt-6 xl:hidden">
                      <LearnPanel stopId={stop.id} items={learn} headingId="learn-top" />
                    </PhoneFold>
                  </ContentGate>
                )
              }
            />
          ) : isOpenLesson(stop.id) ? (
            // OL-1: a sample lesson, open to everyone.
            <LessonBody id={stop.id} lang={lang} />
          ) : (
            // CG-1: the quick answer and why it matters are open to everyone; the rest of a free lesson needs a free account.
            <ContentGate reason="lesson" title="Read the rest with a free account" text={`The rest of this lesson: ${sections.length || 1} ${sections.length === 1 ? "part" : "parts"}, video lessons, the best course, practice and a quick check. Your account also opens every roadmap and one 2-question mock interview with a full report.`}>
              <LessonBody id={stop.id} lang={lang} />
            </ContentGate>
          )}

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
                      <p className="mt-0.5 text-sm leading-5 text-zinc-600 dark:text-zinc-400">{clip(t.definition, 90)}</p>
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {stop.flashcards.length > 0 &&
              (pro ? (
                // Its questions go to the tutor inside the full lesson.
                <WithFullLesson>
                  <LessonAsk questions={stop.flashcards.slice(0, 2).map((c) => c.q)} className={RAIL_CARD} />
                </WithFullLesson>
              ) : (
                <LessonAsk questions={stop.flashcards.slice(0, 2).map((c) => c.q)} className={RAIL_CARD} />
              ))}
            {isOpenLesson(stop.id) ? (
              <LearnPanel stopId={stop.id} items={learn} headingId="learn-side" />
            ) : (
              <ContentGate reason="lesson" title="" text="" fallback={null}>
                <LearnPanel stopId={stop.id} items={learn} headingId="learn-side" />
              </ContentGate>
            )}
          </StickyFit>
        </aside>
      </div>

      {/* RS-3: Previous, Learning / Done / Skip and Next in one floating bar, on every screen (RM-7 kept it to phones). */}
      <LessonBar stopId={stop.id} title={stop.title} />
    </main>
    </LessonRoadmapProvider>,
  );
}
