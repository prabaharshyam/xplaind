"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useAccountState } from "@/components/account-link";
import { AppPageHeader, IconTile, List, ListRow, ProgressRing } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { primaryButton } from "@/components/ui";
import { useAttempt, useCurrentPathId, useParts, usePractice, useProgress, useSavedPlan, useToday } from "@/lib/browser/hooks";
import { PartDots } from "@/components/lesson-parts";
import { partsOf, weekRhythm } from "@/lib/roadmap/parts";
import { useDrills } from "@/lib/browser/use-drills";
import { drillStreak } from "@/lib/interview/drill";
import { levelIndex, levelText } from "@/lib/levels";
import { type LessonSummary, type PathRef, roadmapHref, startFor } from "@/lib/paths";
import { weekOf } from "@/lib/plan/weekly";
import { coverage } from "@/lib/roadmap/progress";
import { sprintEnd, sprintLabel, sprintPhase } from "@/lib/sprint/dates";
import { themeOf, type IconName } from "@/lib/themes";
import type { Tone } from "@/lib/tones";
import { studyTime } from "@/lib/text";
import { Stamps, Stats } from "./progress-overview";
import { ProTag } from "@/components/pro-tag";

/** What Home needs of a lesson: enough to order it, count it and name it. */
export type HomeLesson = Pick<LessonSummary, "id" | "title" | "outcome" | "level" | "hours" | "gap_tags" | "theme">;

const noSubscription = () => () => {};
// GL-1: the date on the learner's own clock, wherever they are.
const DATE = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const localDate = () => DATE.format(new Date());

/** The four tools used most. The rest (resume, notes, playground, jobs) are one tap away in the rail. */
const TOOLS: { href: string; label: string; note: string; icon: IconName; tone: Tone }[] = [
  { href: "/ai/tutor", label: "AI tutor", note: "Ask anything about AI", icon: "sparkles", tone: "teal" },
  { href: "/interview/simulator", label: "Mock interview", note: "Answer out loud, get a report", icon: "mic", tone: "rose" },
  { href: "/practice", label: "Flashcards", note: "Interview questions to practise", icon: "check", tone: "sky" },
  { href: "/plan", label: "Plan my week", note: "Lessons sized to your hours", icon: "target", tone: "amber" },
];

/** APP-6: the Ask box suggests a question in turn while it is empty (still under reduced motion: nothing moves). */
const SUGGEST = ["Explain RAG like I am new to it", "What should I learn this week?", "How do embeddings work?", "Make me a plan for 5 hours a week", "How do I get my first AI job?"];
function useSuggestion(paused: boolean): string {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (paused) return;
    const t = window.setInterval(() => setI((k) => (k + 1) % SUGGEST.length), 3500);
    return () => window.clearInterval(t);
  }, [paused]);
  return SUGGEST[i];
}

/**
 * APP-3 (2026-11-27) and UX-28 backlog row 1 (2026-12-16, owner: "make it look like a top 1% app design"): the app
 * Home. Today's date and the learner's role, one "Continue" card, the day's list, three numbers, the four main tools
 * and the lessons finished. Everything is read from this device, so it works without an account.
 */
export function AppHome({ paths, totals, lessons, titles }: { paths: PathRef[]; totals: Record<string, number>; lessons: Record<string, HomeLesson[]>; titles: Record<string, string> }) {
  const date = useSyncExternalStore(noSubscription, localDate, () => "Today");
  const pathId = useCurrentPathId(paths.map((p) => p.id));
  const path = paths.find((p) => p.id === pathId) ?? paths[0];
  return (
    <div className="flex flex-col gap-10">
      <AppPageHeader
        label="home · today"
        title={date}
        meta={
          <>
            <span className="sr-only">Your role: </span>
            <Link href={roadmapHref(path.id)} className="font-medium text-zinc-900 hover:text-brand-800 dark:text-zinc-100 dark:hover:text-brand-300">
              {path.name}
            </Link>
            <span aria-hidden="true"> · </span>
            <Link href="/paths" className="hover:text-zinc-900 hover:underline dark:hover:text-zinc-100">
              Change role
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <ContinueHero path={path} lessons={lessons} titles={titles} />
        <div className="flex flex-col gap-4 lg:gap-6">
          <ThisWeek />
          <Today />
        </div>
      </div>
      <Stats pathTotal={totals[path.id] ?? 0} />
      <Tools />
      <Stamps titles={titles} />
    </div>
  );
}

/** AC-6 and the role's progress: the lesson to carry on with, how far through the role, and the two after it. */
function ContinueHero({ path, lessons, titles }: { path: PathRef; lessons: Record<string, HomeLesson[]>; titles: Record<string, string> }) {
  const progress = useProgress();
  const savedParts = useParts();
  const { result } = useAttempt();
  const account = useAccountState();
  const pathLessons = lessons[path.id] ?? [];
  const start = startFor(path, result?.startLevel);
  const cov = coverage(pathLessons, start, progress.stops);
  const open = pathLessons.filter((l) => levelIndex(l.level) >= levelIndex(start) && progress.stops[l.id]?.status !== "done");
  const last = progress.last && titles[progress.last.stopId] && progress.stops[progress.last.stopId]?.status !== "done" ? progress.last.stopId : null;
  const nextId = last ?? open.find((l) => progress.stops[l.id]?.status === "in_progress")?.id ?? open[0]?.id ?? null;
  const lesson = nextId ? (Object.values(lessons).flat().find((l) => l.id === nextId) ?? null) : null;
  const then = open.filter((l) => l.id !== nextId).slice(0, 3);
  const started = cov.done > 0 || Object.keys(progress.stops).length > 0;
  const label = last ? "Pick up where you left off" : started ? "Up next" : "Start here";
  // LS-6: how far into the lesson's parts the learner got on this device.
  const partRecord = nextId ? savedParts.lessons[nextId] : undefined;
  const parts = partRecord && nextId ? partsOf(savedParts, nextId, partRecord.of) : null;

  return (
    // HD-7: the next lesson is the page's figure: the notebook's ink frame on a teal block.
    <section aria-labelledby="continue-h" className="nb-card mr-2 mb-2 flex flex-col overflow-hidden rounded-3xl bg-white dark:bg-zinc-900">
      <div className="flex flex-1 items-start gap-5 p-5 md:p-7">
        <div className="min-w-0 flex-1">
          <h2 id="continue-h" className="font-mono text-sm font-normal text-brand-800 lowercase dark:text-brand-300">
            {nextId ? label : "Role complete"}
          </h2>
          {nextId ? (
            <>
              <p className="mt-2 text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance break-words md:text-h2 md:leading-9">{titles[nextId] ?? lesson?.title}</p>
              {lesson && (
                <p className="mt-2 flex flex-wrap items-center gap-x-2 text-sm text-zinc-600 dark:text-zinc-400">
                  <Icon name={themeOf(lesson.theme ?? "ai-basics").icon} size={14} />
                  <span>{themeOf(lesson.theme ?? "ai-basics").label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{levelText(lesson.level)}</span>
                  <ProTag id={lesson.id} level={lesson.level} />
                  <span aria-hidden="true" className="hidden sm:inline">·</span>
                  {parts ? (
                    <span className="inline-flex items-center gap-2">
                      {parts.current === null ? `All ${partRecord!.of} parts done` : `Part ${parts.current + 1} of ${partRecord!.of}`}
                      <PartDots of={partRecord!.of} done={parts.done} current={parts.current} />
                    </span>
                  ) : (
                    <span>{studyTime(lesson.hours)}</span>
                  )}
                </p>
              )}
              {lesson?.outcome && (
                <p className="mt-5 hidden max-w-prose border-l-2 border-brand-700 pl-4 text-base leading-7 sm:block text-zinc-700 dark:border-brand-300 dark:text-zinc-300">
                  <span className="block font-mono text-xs text-zinc-500 lowercase dark:text-zinc-400">By the end you can</span>
                  {lesson.outcome}
                </p>
              )}
              <Link href={`/stop/${nextId}`} className={`${primaryButton} mt-6 transition-transform active:scale-[0.97]`}>
                <Icon name="play" size={16} /> {last || parts ? "Continue" : "Start lesson"}
              </Link>
            </>
          ) : (
            <>
              <p className="mt-2 text-2xl leading-tight font-semibold tracking-tight md:text-h2 md:leading-9">You finished every lesson for {path.name}</p>
              <Link href="/paths" className={`${primaryButton} mt-6 transition-transform active:scale-[0.97]`}>
                Choose your next role
              </Link>
            </>
          )}
          {account === "out" && (
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
              Your place is saved on this device.{" "}
              <Link href="/signin" className="font-medium text-brand-800 underline underline-offset-2 dark:text-brand-300">
                Sign up
              </Link>{" "}
              to keep it on every device.
            </p>
          )}
        </div>
        <Link href={roadmapHref(path.id)} className="flex shrink-0 flex-col items-center gap-2 rounded-2xl p-1 text-center hover:bg-zinc-50 dark:hover:bg-white/5">
          <ProgressRing value={cov.percent} max={100} label={`${path.name} covered`} size="lg" />
          <span className="max-w-24 text-xs leading-4 text-zinc-600 dark:text-zinc-400">
            {cov.done} of {cov.total} lessons
          </span>
        </Link>
      </div>
      {then.length > 0 && (
        <div className="border-t border-zinc-900/10 bg-zinc-50 px-5 pt-4 pb-2 md:px-7 dark:border-white/10 dark:bg-white/5">
          <h3 className="font-mono text-xs text-zinc-500 lowercase dark:text-zinc-400">After this</h3>
          <ol className="mt-1 divide-y divide-zinc-900/5 dark:divide-white/5">
            {then.map((l, i) => (
              <li key={l.id}>
                <Link href={`/stop/${l.id}`} className="group flex min-h-12 items-center gap-3 py-2 text-sm text-zinc-800 hover:text-zinc-950 dark:text-zinc-200 dark:hover:text-white">
                  <span aria-hidden="true" className="w-5 shrink-0 font-mono text-xs text-zinc-500 tabular-nums dark:text-zinc-400">{String(i + 2).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{l.title}</span>
                  <ProTag id={l.id} level={l.level} />
                  <span className="hidden shrink-0 text-xs text-zinc-500 sm:inline dark:text-zinc-400">
                    {levelText(l.level)}
                  </span>
                  <span aria-hidden="true" className="text-zinc-500 transition-transform group-hover:translate-x-0.5 dark:text-zinc-400">›</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

/**
 * APP-9 (from the grasp.study review, owner yes 2026-12-18): the week as seven dots, Monday to Sunday in India time.
 * A day fills when a lesson part was marked done on it. Calm words only: no streak to lose, no badge.
 */
function ThisWeek() {
  const today = useToday();
  const { days } = useParts();
  const week = today ? weekRhythm(days, today) : null;
  const studied = week?.filter((d) => d.studied).length ?? 0;
  const doneToday = week?.some((d) => d.today && d.studied) ?? false;
  const line = doneToday ? "Today counts. The next part can wait for tomorrow." : studied > 0 ? `${studied} ${studied === 1 ? "day" : "days"} so far. One part today is enough.` : "Today counts. One part is enough.";
  return (
    <section aria-labelledby="week-h" className="rounded-3xl bg-white p-5 ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
      <h2 id="week-h" className="font-mono text-sm font-normal text-brand-800 lowercase dark:text-brand-300">
        This week
      </h2>
      <ol className="mt-4 grid grid-cols-7 gap-1 text-center" aria-label="Days this week with a lesson part done">
        {(week ?? Array.from({ length: 7 }, () => null)).map((d, i) => (
          <li key={i} className="flex flex-col items-center gap-2">
            <span aria-hidden="true" className={`text-xs ${d?.today ? "font-semibold text-zinc-900 dark:text-zinc-100" : "text-zinc-600 dark:text-zinc-400"}`}>
              {"MTWTFSS"[i]}
            </span>
            <span
              aria-hidden="true"
              className={`size-3 rounded-full ${
                d?.studied
                  ? "bg-brand-700 dark:bg-brand-300"
                  : d?.today
                    ? "ring-2 ring-brand-700 ring-inset dark:ring-brand-300"
                    : d?.future
                      ? "ring-1 ring-zinc-200 ring-inset dark:ring-zinc-700"
                      : "ring-1 ring-zinc-300 ring-inset dark:ring-zinc-600"
              }`}
            />
            {d && <span className="sr-only">{`${d.name}${d.today ? ", today" : ""}: ${d.studied ? "studied" : d.future ? "still to come" : "no part done"}`}</span>}
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">{line}</p>
    </section>
  );
}

const DoneTag = () => <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200">Done</span>;

/** DR-1, WP-2, IQ-4 and SP-9: the day's short list. Drill, the week's plan, flashcards and the Proof Sprint. */
function Today() {
  const today = useToday();
  const { drills } = useDrills();
  const plan = useSavedPlan();
  const progress = useProgress();
  const { ratings } = usePractice();
  const drill = today ? drills.find((d) => d.day === today) : undefined;
  const drillDays = today ? drillStreak(drills, today) : 0;
  const week = plan && today && plan.week === weekOf(today).start ? { total: plan.lessonIds.length, done: plan.lessonIds.filter((id) => progress.stops[id]?.status === "done").length } : null;
  const rated = Object.values(ratings);
  const review = rated.filter((r) => r.rating < 2).length;
  return (
    <section aria-labelledby="today-h" className="flex flex-col gap-3">
      <h2 id="today-h" className="font-mono text-sm font-normal text-brand-800 lowercase dark:text-brand-300">
        Today
      </h2>
      <List>
        <ListRow
          href="/interview/drill"
          leading={<IconTile icon="fire" tone="amber" />}
          title={drill ? `Drill done: ${drill.score} / 100` : "Daily interview drill"}
          meta={`${drill ? "Next question tomorrow" : "One question out loud, 10 min"}${drillDays > 0 ? ` · ${drillDays}-day streak` : ""}`}
          trailing={drill ? <DoneTag /> : undefined}
        />
        <ListRow
          href="/plan"
          leading={week && week.total > 0 ? <ProgressRing value={week.done} max={week.total} label="This week's plan" /> : <IconTile icon="target" tone="teal" />}
          title="This week's plan"
          meta={week ? `${week.done} of ${week.total} lessons done` : "Lessons sized to your hours"}
          trailing={week && week.total > 0 && week.done >= week.total ? <DoneTag /> : undefined}
        />
        <ListRow
          href="/practice"
          leading={<IconTile icon="check" tone="sky" />}
          title="Flashcards"
          meta={review > 0 ? `${review} to review` : rated.length > 0 ? `${rated.length} practised, start a new deck` : "Start with the most-asked questions"}
        />
        <SprintRow />
      </List>
    </section>
  );
}

/** SP-9 (2026-12-15): the learner's Proof Sprint, or the next one to join. Hidden when signed out. */
function SprintRow() {
  const [s, setS] = useState<{ today: string; sprint: { entry: { sprint_start: string; shipped_at: string | null } } | null } | null>(null);
  useEffect(() => {
    let live = true;
    fetch("/api/sprint")
      .then((r) => (r.ok ? r.json() : null))
      .then((v) => live && setS(v))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  if (!s) return null;
  const entry = s.sprint?.entry;
  const phase = entry ? sprintPhase(entry.sprint_start, s.today) : null;
  const meta = !entry
    ? `Ship one AI project by ${sprintLabel(sprintEnd(s.today))}`
    : phase?.kind === "build"
      ? `Week ${phase.week} of 4, build ends ${sprintLabel(sprintEnd(entry.sprint_start))}`
      : entry.shipped_at
        ? "Shipped. Talk it through and share your proof page"
        : "Time to ship and defend your project";
  return <ListRow href={entry ? "/sprint/me" : "/sprint"} leading={<IconTile icon="trophy" tone="rose" />} title={entry ? "Proof Sprint" : "Start a Proof Sprint"} meta={meta} />;
}

/** APP-3: Ask anything opens the AI tutor with the question typed in, not sent (the learner sends it), then the main tools. */
function Tools() {
  const [typed, setTyped] = useState("");
  const suggestion = useSuggestion(typed.length > 0);
  return (
    <section aria-labelledby="tools-h" className="flex flex-col gap-3">
      <h2 id="tools-h" className="font-mono text-sm font-normal text-brand-800 lowercase dark:text-brand-300">
        Tools
      </h2>
      <form action="/ai/tutor" method="get" role="search" aria-label="Ask the AI tutor" className="flex items-center gap-2 rounded-2xl bg-white p-2 ring-1 ring-zinc-900/10 transition-shadow focus-within:ring-2 focus-within:ring-brand-600 dark:bg-zinc-900 dark:ring-white/10 dark:focus-within:ring-brand-300">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center text-brand-800 dark:text-brand-300">
          <Icon name="sparkles" size={18} />
        </span>
        <label htmlFor="home-ask" className="sr-only">
          Ask anything about AI
        </label>
        <input id="home-ask" name="q" type="text" required maxLength={1000} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={`Try: ${suggestion}`} className="min-h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-zinc-500" />
        <button type="submit" className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-700 text-white transition-transform hover:bg-brand-800 active:scale-[0.95] dark:bg-brand-300 dark:text-brand-950">
          <Icon name="send" size={18} />
          <span className="sr-only">Ask the AI tutor</span>
        </button>
      </form>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {TOOLS.map((t) => (
          <li key={t.href}>
            <Link
              href={t.href}
              className="flex h-full min-h-16 items-center gap-3 rounded-2xl bg-white p-3 ring-1 ring-zinc-900/10 transition-[background-color,transform] duration-150 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 active:scale-[0.98] md:flex-col md:items-start md:gap-4 md:p-4 dark:bg-zinc-900 dark:ring-white/10 dark:hover:bg-zinc-800"
            >
              <IconTile icon={t.icon} tone={t.tone} />
              <span className="min-w-0">
                <span className="block text-card leading-5 font-medium">{t.label}</span>
                <span className="mt-0.5 hidden text-sm leading-5 text-zinc-600 sm:block dark:text-zinc-400">{t.note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
