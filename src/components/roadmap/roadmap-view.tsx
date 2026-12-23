"use client";

import Link from "next/link";
import { type CSSProperties, type ReactNode, useState, useSyncExternalStore } from "react";
import { List, ListRow } from "@/components/app";
import { Icon } from "@/components/art/icons";
import { saveSpot } from "@/lib/browser/roadmap-return";
import { STATE_STYLE, TopicStatus } from "@/components/roadmap/topic-status";
import {
  muted,
  primaryButton,
  secondaryButton,
  textLink,
} from "@/components/ui";
import { useAttempt, useParts, useProgress, useToday } from "@/lib/browser/hooks";
import { PartDots } from "@/components/lesson-parts";
import { partsOf } from "@/lib/roadmap/parts";
import { type ProjectProgress, setProject } from "@/lib/browser/progress-store";
import { read, serverSnapshot, subscribe, write } from "@/lib/browser/storage";
import { todayInIST } from "@/lib/dates";
import { type LevelId, levelIndex, levelText } from "@/lib/levels";
import { DEFAULT_PATH_ID, type LessonSummary, startFor } from "@/lib/paths";
import { nextSteps } from "@/lib/roadmap/next-steps";
import {
  type StateCounts,
  type TopicState,
  completedIds,
  coverage,
  isProjectUrl,
  stateCounts,
  topicStateOf,
} from "@/lib/roadmap/progress";
import type { ProgressMap } from "@/lib/roadmap/types";
import {
  type ExpertChecklistModule,
  type RoadmapModel,
  type RoadmapSection,
  type RoadmapTopic,
  projectKey,
  roadmapStopIds,
} from "@/lib/roadmap/view";
import { tagLabel } from "@/lib/text";
import { ProTag } from "@/components/pro-tag";
import { DownloadChecklist } from "./download-checklist";
import { Branches, Runner, Spine } from "./live-map";
import { themeOf } from "@/lib/themes";
import { RoadmapStart } from "./roadmap-start";
import { RoadmapGate, useRoadmapLocked } from "./roadmap-gate";

// One roadmap design for every path (RM-1). A spine runs down the page; each section
// is a station on it with its topics on either side. Every topic shows the learner's
// state (to do, learning, done, skipped) and can be marked without leaving the map.
// Phones get the spine on the left and one column of topics.

/** Literal class names per section, so Tailwind keeps them. Text on chip colours passes AA. */
/** MO-5: pastel milestones on the spine, one colour per stage, dark text for contrast. */
const SECTION_COLOURS = [
  {
    chip: "bg-brand-200 text-brand-950 ring-1 ring-brand-400",
    node: "bg-brand-100 ring-brand-400 dark:bg-brand-950 dark:ring-brand-700",
    badge: "bg-brand-700",
    line: "text-brand-500 dark:text-brand-400",
    trace: "stroke-brand-700 dark:stroke-brand-300",
    hover: "hover:ring-brand-500 dark:hover:ring-brand-400",
  },
  {
    chip: "bg-sky-200 text-sky-950 ring-1 ring-sky-400",
    node: "bg-sky-100 ring-sky-400 dark:bg-sky-950 dark:ring-sky-700",
    badge: "bg-sky-700",
    line: "text-sky-500 dark:text-sky-400",
    trace: "stroke-sky-700 dark:stroke-sky-300",
    hover: "hover:ring-sky-500 dark:hover:ring-sky-400",
  },
  {
    chip: "bg-emerald-200 text-emerald-950 ring-1 ring-emerald-400",
    node: "bg-emerald-100 ring-emerald-400 dark:bg-emerald-950 dark:ring-emerald-700",
    badge: "bg-emerald-700",
    line: "text-emerald-500 dark:text-emerald-400",
    trace: "stroke-emerald-700 dark:stroke-emerald-300",
    hover: "hover:ring-emerald-500 dark:hover:ring-emerald-400",
  },
  {
    chip: "bg-amber-200 text-amber-950 ring-1 ring-amber-400",
    node: "bg-amber-100 ring-amber-400 dark:bg-amber-950 dark:ring-amber-700",
    badge: "bg-amber-700",
    line: "text-amber-500 dark:text-amber-400",
    trace: "stroke-amber-700 dark:stroke-amber-300",
    hover: "hover:ring-amber-500 dark:hover:ring-amber-400",
  },
  {
    chip: "bg-rose-200 text-rose-950 ring-1 ring-rose-400",
    node: "bg-rose-100 ring-rose-400 dark:bg-rose-950 dark:ring-rose-700",
    badge: "bg-rose-700",
    line: "text-rose-500 dark:text-rose-400",
    trace: "stroke-rose-700 dark:stroke-rose-300",
    hover: "hover:ring-rose-500 dark:hover:ring-rose-400",
  },
  {
    chip: "bg-teal-200 text-teal-950 ring-1 ring-teal-400",
    node: "bg-teal-100 ring-teal-400 dark:bg-teal-950 dark:ring-teal-700",
    badge: "bg-teal-700",
    line: "text-teal-500 dark:text-teal-400",
    trace: "stroke-teal-700 dark:stroke-teal-300",
    hover: "hover:ring-teal-500 dark:hover:ring-teal-400",
  },
] as const;

/** RM-17: the living map is a sample on this one roadmap until the owner settles it. */
const LIVE_SAMPLE = "ai-engineer";

type Filter = "all" | TopicState;
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "todo", label: "To do" },
  { id: "learning", label: "Learning" },
  { id: "done", label: "Done" },
  { id: "skipped", label: "Skipped" },
];

const PREFS_KEY = "xplaind.roadmap.prefs.v1";
const sectionAnchor = (id: string) => `section-${id}`;

/** "Hide finished" is remembered on this device, for every roadmap. */
function useHideFinished(): [boolean, (v: boolean) => void] {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(PREFS_KEY),
    serverSnapshot,
  );
  let hide = false;
  try {
    hide = raw
      ? (JSON.parse(raw) as { hideFinished?: unknown }).hideFinished === true
      : false;
  } catch {
    hide = false;
  }
  return [hide, (v) => write(PREFS_KEY, JSON.stringify({ hideFinished: v }))];
}

/** Which tab is open, kept in the address so it can be shared: #projects. */
function useTab(): [
  "roadmap" | "projects",
  (t: "roadmap" | "projects") => void,
] {
  const hash = useSyncExternalStore(
    (cb) => {
      window.addEventListener("hashchange", cb);
      return () => window.removeEventListener("hashchange", cb);
    },
    () => window.location.hash,
    () => "",
  );
  const tab = hash === "#projects" ? "projects" : "roadmap";
  return [
    tab,
    (t) => {
      const url = `${window.location.pathname}${window.location.search}${t === "projects" ? "#projects" : ""}`;
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    },
  ];
}

export function RoadmapView({
  model,
  expert,
  lessons,
  stageQuestions = {},
  head,
  body,
}: {
  model: RoadmapModel;
  /** RD-3: the expert track, for the PDF checklist only. */
  expert: ExpertChecklistModule[];
  lessons: LessonSummary[];
  /** PS-2: section id to one of its interview questions. */
  stageQuestions?: Record<string, string>;
  /** UX-28: the page header's title block and its text, rendered on the server; the actions go between them. */
  head?: ReactNode;
  body?: ReactNode;
}) {
  const progress = useProgress();
  const { result } = useAttempt();
  const [tab, setTab] = useTab();
  const [filter, setFilter] = useState<Filter>("all");
  const [hideFinished, setHideFinished] = useHideFinished();

  const ids = roadmapStopIds(model);
  const counts = stateCounts(ids, progress.stops);
  const tested =
    model.placement === "ladder" ? (result?.startLevel ?? null) : null;
  const start = startFor(model, tested);
  const cov = coverage(lessons, start, progress.stops);
  const projects = model.sections.filter((s) => s.project);
  const locked = useRoadmapLocked();

  const live = model.pathId === LIVE_SAMPLE;
  // The stage the learner is in: the first with something left, once anything is started.
  const at = model.sections.find((s) =>
    s.topics.some((t) => t.stopId && !["done", "skipped"].includes(topicStateOf(progress.stops, t.stopId))),
  ) ?? model.sections.at(-1);
  const reached = at && counts.done + counts.skipped + counts.learning > 0 ? sectionAnchor(at.id) : null;

  const visible = (t: RoadmapTopic): boolean => {
    const state = t.stopId ? topicStateOf(progress.stops, t.stopId) : null;
    if (filter !== "all") return state === filter;
    if (hideFinished) return state !== "done" && state !== "skipped";
    return true;
  };

  // UX-28: one compact header. Title and meta on the left, the progress ring and the main button on the right
  // (straight under the title on a phone, so it is above the fold), and the longer text below.
  const header = (
    <header className="grid gap-x-10 gap-y-5 md:grid-cols-[minmax(0,1fr)_auto]">
      <div className="min-w-0">{head}</div>
      <div className="md:col-start-2 md:row-span-2 md:row-start-1 md:pt-1">
        <RoadmapStart
          lessons={lessons.map((l) => ({ id: l.id, title: l.title }))}
          ids={ids}
        >
          {!locked && <DownloadChecklist model={model} expert={expert} />}
        </RoadmapStart>
      </div>
      {body && <div className="min-w-0 md:col-start-1">{body}</div>}
    </header>
  );

  // RG-1: signed out, show the first stage as a preview and then the sign-up card.
  if (locked) {
    const first = model.sections[0];
    return (
      <div className="flex flex-col gap-8">
        {header}
        <Legend />
        {first && (
          <ol className={`relative flex flex-col gap-12 ${live ? "max-md:pt-16" : ""}`}>
            {live && <Spine to={null} />}
            <Section
              live={live}
              section={first}
              index={0}
              progress={progress.stops}
              start={tested}
              visible={() => true}
              onProject={() => {}}
            />
          </ol>
        )}
        <RoadmapGate topics={new Set([...ids, ...expert.flatMap((m) => m.lessons.map((l) => l.id))]).size} sections={model.sections.length} expert={expert.length > 0} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {header}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <NextFive
          lessons={lessons}
          startLevel={start}
          gapTags={tested ? (result?.gaps ?? []) : []}
          pathId={model.pathId}
          progress={progress.stops}
          note={
            tested
              ? `You start at ${tested}: ${cov.percent}% covered, ${cov.doneHours} of ${cov.totalHours} hours from ${tested} up.`
              : "Lessons you finish on any path count here too."
          }
        />
        <StageNav sections={model.sections} progress={progress.stops} live={live} />
      </div>

      <div
        id="roadmap-tabs"
        role="tablist"
        aria-label="Roadmap views"
        className="flex scroll-mt-20 gap-1 border-b border-zinc-200 dark:border-zinc-800"
      >
        {(
          [
            ["roadmap", "Roadmap", "map"],
            ["projects", `Projects (${projects.length})`, "trophy"],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            onClick={() => setTab(id)}
            className={`-mb-px flex min-h-11 items-center gap-2 border-b-2 px-4 font-medium transition-colors active:bg-black/5 dark:active:bg-white/10 ${
              tab === id
                ? "border-brand-700 text-zinc-900 dark:border-brand-300 dark:text-white"
                : "border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            <Icon name={icon} size={16} /> {label}
          </button>
        ))}
      </div>

      {tab === "roadmap" ? (
        <div
          id="panel-roadmap"
          role="tabpanel"
          aria-labelledby="tab-roadmap"
          className="-mt-4 flex flex-col gap-6"
        >
          <ProgressBar
            counts={counts}
            filter={filter}
            onFilter={setFilter}
            hideFinished={hideFinished}
            onHideFinished={setHideFinished}
          />
          <Legend />
          <ol className={`relative flex flex-col gap-12 ${live ? "max-md:pt-16" : ""}`}>
            {live ? (
              <Spine to={reached} />
            ) : (
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-4 w-0 -translate-x-1/2 border-l-2 border-dashed border-brand-300 md:left-1/2 dark:border-brand-800"
              />
            )}
            {model.sections.map((s, i) => (
              <Section
                key={s.id}
                live={live}
                section={s}
                index={i}
                progress={progress.stops}
                start={tested}
                visible={visible}
                question={stageQuestions[s.id]}
                onProject={() => {
                  setTab("projects");
                  document
                    .getElementById("roadmap-tabs")
                    ?.scrollIntoView({ block: "start" });
                }}
              />
            ))}
          </ol>
        </div>
      ) : (
        <div id="panel-projects" role="tabpanel" aria-labelledby="tab-projects">
          <ProjectsTab
            pathId={model.pathId}
            sections={projects}
            progress={progress.stops}
            saved={progress.projects ?? {}}
          />
        </div>
      )}
    </div>
  );
}

/** RM-3 on the roadmap: the next five lessons as one list, each with its status. */
function NextFive({
  lessons,
  startLevel,
  gapTags,
  pathId,
  progress,
  note,
}: {
  lessons: LessonSummary[];
  startLevel: LevelId;
  gapTags: string[];
  pathId: string;
  progress: ProgressMap;
  note: string;
}) {
  const steps = nextSteps({
    stops: lessons,
    startLevel,
    gapTags,
    completed: completedIds(progress),
  });
  const byId = new Map(lessons.map((s) => [s.id, s]));
  return (
    <section
      aria-labelledby="next-heading"
      className="flex min-w-0 flex-col gap-3"
    >
      <div>
        <h2 id="next-heading" className="text-lg font-semibold">
          Your next five steps
        </h2>
        <p className={`mt-0.5 text-sm ${muted}`}>{note}</p>
      </div>
      {steps.length === 0 ? (
        <p className="rounded-2xl bg-white px-5 py-4 leading-7 ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
          {lessons.every((l) => progress[l.id]?.status === "done")
            ? "You have done every step on this path."
            : "Nothing is left to start on this path. Pick up a lesson you skipped on the map below."}
        </p>
      ) : (
        <List label="Next steps">
          {steps.map((step, n) => {
            const s = byId.get(step.stopId)!;
            const state = topicStateOf(progress, s.id);
            return (
              <ListRow
                key={s.id}
                href={`/stop/${s.id}`}
                leading={
                  <span
                    aria-hidden="true"
                    className={`relative grid size-10 shrink-0 place-items-center rounded-full ${n === 0 ? "bg-brand-700 text-white dark:bg-brand-300 dark:text-brand-950" : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300"}`}
                  >
                    {n === 0 && pathId === LIVE_SAMPLE && <span className="rm-ping absolute inset-0 rounded-full border-2 border-brand-500 opacity-0" />}
                    <Icon name={n === 0 ? "play" : "book"} size={16} />
                  </span>
                }
                title={
                  <>
                    {s.title} <ProTag level={s.level} />
                  </>
                }
                meta={`${step.reason === "review" ? `Review for ${tagLabel(step.gapTag)} · ` : pathId === DEFAULT_PATH_ID ? `${levelText(s.level)} · ` : ""}about ${s.hours} ${s.hours === 1 ? "hour" : "hours"}`}
                trailing={
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                      state === "learning"
                        ? "bg-amber-100 text-amber-950 dark:bg-amber-900 dark:text-amber-50"
                        : n === 0
                          ? "bg-brand-50 text-brand-900 dark:bg-brand-950 dark:text-brand-100"
                          : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}
                  >
                    {state === "learning"
                      ? "Learning"
                      : n === 0
                        ? "Up next"
                        : "To do"}
                  </span>
                }
              />
            );
          })}
        </List>
      )}
    </section>
  );
}

/** The stages at a glance, each with how far through it the learner is; a tap jumps to it on the map. */
function StageNav({
  sections,
  progress,
  live = false,
}: {
  sections: RoadmapSection[];
  progress: ProgressMap;
  live?: boolean;
}) {
  return (
    <nav aria-label="Sections" className="flex min-w-0 flex-col gap-3">
      <p className="text-lg font-semibold">Stages</p>
      <ol className="divide-y divide-zinc-100 overflow-hidden rounded-2xl bg-white ring-1 ring-zinc-900/10 dark:divide-white/10 dark:bg-zinc-900 dark:ring-white/10">
        {sections.map((s, i) => {
          const written = s.topics.flatMap((t) => (t.stopId ? [t.stopId] : []));
          const c = stateCounts(written, progress);
          const finished = c.done + c.skipped;
          return (
            <li key={s.id}>
              <a
                href={`#${sectionAnchor(s.id)}`}
                className="relative flex min-h-12 items-center gap-3 px-4 py-2 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 md:px-5 dark:hover:bg-white/5"
              >
                {live && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 -bottom-px h-0.5 origin-left transition-transform duration-1000 ease-out motion-reduce:transition-none ${finished === c.total && c.total > 0 ? "bg-brass-300" : SECTION_COLOURS[i % SECTION_COLOURS.length].badge}`}
                    style={{ transform: `scaleX(${c.total ? finished / c.total : 0})` }}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white ${finished === c.total && c.total > 0 ? "bg-brass-700" : SECTION_COLOURS[i % SECTION_COLOURS.length].badge}`}
                >
                  {s.code}
                </span>
                {!s.title.startsWith(s.code) && <span className="sr-only">{s.code} </span>}
                <span className="min-w-0 flex-1 truncate text-sm font-medium">
                  {s.title}
                </span>
                <span className={`shrink-0 text-xs tabular-nums ${muted}`}>
                  {finished}/{written.length}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * UX-28: progress and filters in one bar that stays at the top while the map scrolls. The counts double as filters.
 */
function ProgressBar({
  counts,
  filter,
  onFilter,
  hideFinished,
  onHideFinished,
}: {
  counts: StateCounts;
  filter: Filter;
  onFilter: (f: Filter) => void;
  hideFinished: boolean;
  onHideFinished: (v: boolean) => void;
}) {
  const seg = (n: number) => `${counts.total ? (n / counts.total) * 100 : 0}%`;
  return (
    <section
      aria-labelledby="progress-h"
      className="sticky top-16 z-20 -mx-4 bg-background px-4 py-2 md:top-[4.25rem] md:-mx-2 md:px-2 md:[html[data-frame=app]_&]:top-14"
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 rounded-2xl bg-white px-3 py-2 ring-1 ring-zinc-900/10 lg:flex lg:gap-5 lg:px-4 dark:bg-zinc-900 dark:ring-white/10">
        <div className="flex min-w-0 items-center gap-3 pl-1 lg:w-72 lg:shrink-0 lg:pl-0">
          <h2
            id="progress-h"
            className="shrink-0 text-sm font-semibold max-lg:sr-only"
          >
            Your progress
          </h2>
          <div
            className="flex h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
            role="progressbar"
            aria-label="Roadmap finished"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={counts.percent}
          >
            <span
              className="bg-emerald-600 transition-[width] duration-500"
              style={{ width: seg(counts.done) }}
            />
            <span
              className="bg-zinc-400 transition-[width] duration-500"
              style={{ width: seg(counts.skipped) }}
            />
            <span
              className="bg-amber-400 transition-[width] duration-500"
              style={{ width: seg(counts.learning) }}
            />
          </div>
          <p className="shrink-0 text-sm font-semibold tabular-nums">
            {counts.percent}%
          </p>
        </div>
        <div
          role="group"
          aria-label="Show topics"
          className="col-span-2 flex min-w-0 gap-1 overflow-x-auto rounded-full bg-zinc-100 p-1 no-scrollbar lg:flex-1 dark:bg-zinc-800"
        >
          {FILTERS.map((f) => {
            const n = f.id === "all" ? counts.total : counts[f.id];
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => onFilter(f.id)}
                className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 lg:flex-1 lg:justify-center ${
                  active
                    ? "bg-white text-zinc-950 shadow-sm ring-1 ring-black/5 dark:bg-zinc-950 dark:text-white"
                    : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-white"
                }`}
              >
                {f.id !== "all" && (
                  <span
                    aria-hidden="true"
                    className={`size-2.5 rounded-full border-2 ${STATE_STYLE[f.id].dot}`}
                  />
                )}
                {f.label}{" "}
                <span className="text-zinc-600 tabular-nums dark:text-zinc-400">
                  {n}
                </span>
              </button>
            );
          })}
        </div>
        <label className="col-start-2 row-start-1 flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            className="size-5 accent-brand-700"
            checked={hideFinished}
            onChange={(e) => onHideFinished(e.target.checked)}
          />
          {/* the full name stays for screen readers; a phone shows the short one */}
          <span>
            Hide done<span className="max-lg:sr-only"> and skipped</span>
          </span>
        </label>
      </div>
    </section>
  );
}

/** UX-28: topic tiles are white with a hairline ring; the state tints them. */
const TOPIC_CARD: Record<TopicState, string> = {
  todo: "bg-white ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10",
  learning:
    "bg-amber-50 ring-1 ring-amber-300 dark:bg-amber-950/40 dark:ring-amber-700",
  done: "bg-emerald-50 ring-1 ring-emerald-300 dark:bg-emerald-950/40 dark:ring-emerald-800",
  skipped:
    "bg-zinc-100 ring-1 ring-zinc-900/5 dark:bg-zinc-800/60 dark:ring-white/5",
};

function Legend() {
  return (
    <div
      className={`flex flex-col gap-2 text-sm sm:flex-row sm:items-center sm:justify-between ${muted}`}
    >
      <ul aria-label="Map key" className="flex flex-wrap gap-x-5 gap-y-2">
        {(["todo", "learning", "done", "skipped"] as const).map((s) => (
          <li key={s} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`size-4 rounded-full border-2 ${STATE_STYLE[s].dot}`}
            />
            {STATE_STYLE[s].label}
          </li>
        ))}
      </ul>
      <p>
        Tap a topic&apos;s circle to mark it Learning, Done or Skip. Syncs when
        you sign in.
      </p>
    </div>
  );
}

function Section({
  live = false,
  section,
  index,
  progress,
  start,
  visible,
  question,
  onProject,
}: {
  /** RM-17: branches to every lesson, and a box that traces its own progress. */
  live?: boolean;
  section: RoadmapSection;
  index: number;
  progress: ProgressMap;
  start: LevelId | null;
  visible: (t: RoadmapTopic) => boolean;
  question?: string;
  onProject: () => void;
}) {
  const colour = SECTION_COLOURS[index % SECTION_COLOURS.length];
  const written = section.topics.filter((t) => t.stopId);
  const finished = written.filter((t) => {
    const s = topicStateOf(progress, t.stopId!);
    return s === "done" || s === "skipped";
  }).length;
  const shown = section.topics.filter(visible);
  const headingId = `${sectionAnchor(section.id)}-h`;
  // Like a hand-drawn roadmap: topics branch off the milestone in two clusters, left and right.
  const half = Math.ceil(shown.length / 2);
  const clusters = [shown.slice(0, half), shown.slice(half)].filter(
    (c) => c.length > 0,
  );
  const tile = (t: RoadmapTopic, i: number, side: number) => (
    <li
      key={t.key}
      data-tile={live ? t.key : undefined}
      data-state={live && t.stopId ? topicStateOf(progress, t.stopId) : undefined}
      style={live ? ({ "--i": i, "--from": side === 0 ? "22px" : "-22px" } as CSSProperties) : undefined}
    >
      <TopicCard
        hover={live ? colour.hover : undefined}
        topic={t}
        state={t.stopId ? topicStateOf(progress, t.stopId) : null}
        below={
          start !== null &&
          t.level !== null &&
          levelIndex(t.level) < levelIndex(start)
        }
      />
    </li>
  );

  return (
    <li
      id={sectionAnchor(section.id)}
      aria-labelledby={headingId}
      className="group/stage relative scroll-mt-48 lg:scroll-mt-40"
    >
      {live && <Runner code={section.code} badge={colour.badge} />}
      <div className="relative grid gap-4 pl-12 md:grid-cols-[minmax(0,1fr)_minmax(13rem,16rem)_minmax(0,1fr)] md:items-center md:gap-0 md:pl-0">
        {live && <Branches line={colour.line} trace={colour.trace} finished={finished / written.length} />}
        {/* the milestone on the spine */}
        <div className="relative md:col-start-2 md:row-start-1 md:px-6">
          {!live && (
            <span
              aria-hidden="true"
              className={`absolute top-3 -left-12 z-10 grid size-8 place-items-center rounded-full text-xs font-bold text-white ring-4 ring-white md:hidden dark:ring-zinc-950 ${colour.badge}`}
            >
              {section.code}
            </span>
          )}
          <div
            data-hub={live ? "" : undefined}
            className={`relative z-10 rounded-2xl px-4 py-3 text-center ring-2 ${colour.node}`}
          >
            <p className="flex items-center justify-center gap-2 font-mono text-xs text-zinc-700 lowercase dark:text-zinc-300">
              <span
                aria-hidden="true"
                className={`hidden size-6 place-items-center rounded-full text-xs font-bold text-white md:grid ${live && finished === written.length ? "bg-brass-700" : colour.badge}`}
              >
                {live && finished === written.length ? <Icon name="tick" size={12} /> : section.code}
              </span>
              {finished} of {written.length} finished
            </p>
            <h2
              id={headingId}
              className="mt-1 text-base leading-6 font-semibold text-balance text-zinc-950 dark:text-white"
            >
              {section.href ? (
                <Link href={section.href} className="hover:underline">
                  {section.title}
                </Link>
              ) : (
                section.title
              )}
            </h2>
            {start && section.code === start && (
              <p className="mt-1.5">
                <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-950 dark:bg-amber-900 dark:text-amber-50">
                  You start here
                </span>
              </p>
            )}
          </div>
          <p className={`text-center text-xs leading-5 ${live ? "relative bg-background pt-2 pb-1" : "mt-2"} ${muted}`}>
            {section.summary}
          </p>
        </div>

        {shown.length === 0 ? (
          <p className={`text-sm md:col-span-3 md:text-center ${muted}`}>
            Nothing to show here with the current filter.
          </p>
        ) : (
          clusters.map((c, ci) => (
            <div
              key={ci}
              className={`relative md:row-start-1 ${ci === 0 ? "md:col-start-1 md:pr-10" : "md:col-start-3 md:pl-10"}`}
            >
              {/* dotted branch from the cluster to the milestone */}
              {!live && (
                <span
                  aria-hidden="true"
                  className={`absolute top-1/2 hidden w-10 border-t-2 border-dotted border-brand-300 md:block dark:border-brand-800 ${ci === 0 ? "right-0" : "left-0"}`}
                />
              )}
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-1">
                {c.map((t, i) => tile(t, i, ci))}
              </ul>
            </div>
          ))
        )}
      </div>

      {section.project && (
        <div className="mt-4 pl-12 md:mx-auto md:max-w-sm md:pl-0">
          <button
            type="button"
            onClick={onProject}
            className="relative z-10 flex w-full items-center gap-3 rounded-2xl bg-white p-3 text-left ring-1 ring-brass-300 transition-[background-color,transform] duration-150 hover:bg-brass-50 active:scale-[0.98] dark:bg-zinc-900 dark:ring-brass-700 dark:hover:bg-brass-900/40"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-brass-100 text-brass-800 dark:bg-brass-900 dark:text-brass-100">
              <Icon name="trophy" size={18} />
            </span>
            <span className="text-sm">
              <span className="block text-xs font-semibold text-brass-800 dark:text-brass-200">
                {/* Item 5: one word for a roadmap's steps everywhere: stage. */}
                Stage project
              </span>
              <span className="font-medium">{section.project.title}</span>
            </span>
          </button>
        </div>
      )}

      {/* PS-2: after each stage, one of its interview questions to answer out loud. */}
      {question && (
        <p className={`mt-3 pl-12 text-sm md:text-center ${live ? "md:relative md:z-10 md:mx-auto md:w-fit md:bg-background md:px-4" : "md:pl-0"}`}>
          Finished this stage? Answer one of its interview questions out loud
          and get it scored.{" "}
          <Link
            href={`/interview/simulator?question=${question}`}
            prefetch={false}
            className="inline-flex min-h-11 items-center font-medium text-brand-800 underline underline-offset-4 dark:text-brand-300"
          >
            Test me on this stage
          </Link>
        </p>
      )}
    </li>
  );
}

/** A topic tile: the title, clearly readable, and a small button to mark it. The title opens the lesson (RM-16). */
function TopicCard({
  topic,
  state,
  below,
  hover,
}: {
  topic: RoadmapTopic;
  state: TopicState | null;
  below: boolean;
  /** RM-17: the stage's ring colour under the pointer; the tile then also lifts and shows its topic's icon. */
  hover?: string;
}) {
  const [marking, setMarking] = useState(false);
  // AQ-7: the model holds only written topics (liveSections); a topic without a lesson is never drawn.
  if (!topic.stopId || !state) return null;
  const style = STATE_STYLE[state];
  return (
    <div
      className={`h-full rounded-2xl transition-[transform,background-color,border-color] duration-100 has-[a:active]:scale-[0.99] has-[a:active]:bg-zinc-50 dark:has-[a:active]:bg-white/5 ${hover ? `duration-200 hover:ring-2 motion-safe:hover:-translate-y-0.5 ${hover}` : ""} ${TOPIC_CARD[state]} ${below && state === "todo" ? "opacity-80" : ""}`}
    >
      <div className="flex min-h-12 items-center gap-2 py-0.5 pr-0.5 pl-3">
        {hover && topic.theme && (
          <Icon name={themeOf(topic.theme).icon} size={16} className="mr-0.5 shrink-0 text-zinc-500 md:max-lg:hidden dark:text-zinc-400" />
        )}
        <TopicLink
          id={topic.stopId}
          label={`${topic.title}, ${style.label}`}
          className={`flex-1 text-sm leading-5 font-semibold text-zinc-900 underline-offset-2 hover:underline dark:text-zinc-100 ${state === "skipped" ? "text-zinc-600 line-through dark:text-zinc-400" : ""}`}
        >
          {topic.title}
          {topic.optional && (
            <span className={`ml-1.5 text-xs font-medium ${muted}`}>
              Optional
            </span>
          )}
        </TopicLink>
        <ProTag level={topic.level} />
        <button
          type="button"
          aria-expanded={marking}
          aria-label={`${marking ? "Close" : "Mark"} ${topic.title}`}
          title={`${style.label}${topic.hours !== null ? ` · about ${topic.hours} h` : ""}${below ? " · below your level" : ""}`}
          onClick={() => setMarking((m) => !m)}
          className="grid size-11 shrink-0 place-items-center rounded-full transition-[background-color,transform] duration-100 hover:bg-black/5 active:scale-95 active:bg-black/10 focus-visible:outline-2 focus-visible:outline-brand-700 dark:hover:bg-white/10 dark:active:bg-white/15"
        >
          {marking ? (
            <Icon name="close" size={14} />
          ) : state === "done" ? (
            <span className={`grid size-5 place-items-center rounded-full bg-emerald-600 text-white ${hover ? "rm-tick" : ""}`}>
              <Icon name="tick" size={12} />
            </span>
          ) : (
            <span className={`size-5 rounded-full border-2 ${style.dot}`} />
          )}
        </button>
      </div>
      {state !== "done" && <RowParts stopId={topic.stopId} />}
      {marking && (
        <div className="border-t border-zinc-900/5 px-2 py-2 dark:border-white/10">
          <TopicStatus stopId={topic.stopId} title={topic.title} size="sm" />
        </div>
      )}
    </div>
  );
}

/** LS-6: a started lesson's parts under its row, as dots and "2 of 5 parts". Nothing until a part is marked. */
function RowParts({ stopId }: { stopId: string }) {
  const saved = useParts();
  const record = saved.lessons[stopId];
  if (!record) return null;
  const { done, current } = partsOf(saved, stopId, record.of);
  return (
    <p className={`-mt-1 flex items-center gap-2 pb-2 pl-3 text-xs ${muted}`}>
      <PartDots of={record.of} done={done} current={current} />
      <span aria-hidden="true">
        {done.length} of {record.of} parts
      </span>
    </p>
  );
}

/**
 * RM-16 (2026-11-18, owner): a topic opens its lesson straight away, with no side panel in between. The map's
 * scroll position is kept so "Back to the roadmap" lands in the same place, and the move shows the thin top
 * bar (since AQ-5 every page change does).
 */
function TopicLink({
  id,
  className,
  label,
  children,
}: {
  id: string;
  className: string;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={`/stop/${id}`}
      onClick={() =>
        saveSpot(location.pathname.split("/")[2] ?? "", window.scrollY)
      }
      aria-label={label}
      className={className}
    >
      {children}
    </Link>
  );
}

const PROJECT_STATE: Record<"todo" | ProjectProgress["status"], string> = {
  todo: "Not started",
  building: "Building",
  done: "Done",
};

function ProjectsTab({
  pathId,
  sections,
  progress,
  saved,
}: {
  pathId: string;
  sections: RoadmapSection[];
  progress: ProgressMap;
  saved: Record<string, ProjectProgress>;
}) {
  const done = sections.filter(
    (s) => saved[projectKey(pathId, s.id, s.project?.guide)]?.status === "done",
  ).length;
  if (sections.length === 0)
    return <p className={muted}>This roadmap has no projects yet.</p>;
  return (
    <div className="flex flex-col gap-4">
      <p className="leading-7">
        One project per stage, in order.{" "}
        <span className="font-medium">
          {done} of {sections.length} done.
        </span>
      </p>
      <ol className="flex flex-col gap-4">
        {sections.map((s, i) => (
          <ProjectCard
            key={s.id}
            n={i + 1}
            pathId={pathId}
            section={s}
            progress={progress}
            record={saved[projectKey(pathId, s.id, s.project?.guide)]}
          />
        ))}
      </ol>
    </div>
  );
}

function ProjectCard({
  n,
  pathId,
  section,
  progress,
  record,
}: {
  n: number;
  pathId: string;
  section: RoadmapSection;
  progress: ProgressMap;
  record: ProjectProgress | undefined;
}) {
  const today = useToday();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const project = section.project!;
  const key = projectKey(pathId, section.id, project.guide);
  const ids = section.topics.flatMap((t) => (t.stopId ? [t.stopId] : []));
  const c = stateCounts(ids, progress);
  const ready = c.percent >= 70;
  const state = record?.status ?? "todo";
  const day = () => today ?? todayInIST();
  const headingId = `project-${section.id}`;

  return (
    <li
      aria-labelledby={headingId}
      className="flex flex-col gap-3 rounded-2xl bg-white p-5 ring-1 ring-zinc-900/10 md:p-6 dark:bg-zinc-900 dark:ring-white/10"
    >
      <div className="flex items-start gap-3">
        <span
          className={`grid size-11 shrink-0 place-items-center rounded-2xl ${state === "done" ? "bg-emerald-600 text-white" : "bg-brass-100 text-brass-800 dark:bg-brass-900 dark:text-brass-100"}`}
        >
          <Icon name={state === "done" ? "tick" : "trophy"} size={22} />
        </span>
        <div className="min-w-0">
          <p className={`text-sm ${muted}`}>
            Project {n} · {section.title} · {PROJECT_STATE[state]}
          </p>
          <h3 id={headingId} className="text-lg font-semibold">
            {project.title}
          </h3>
        </div>
      </div>
      <p className="leading-7">{project.brief}</p>
      {project.guide && (
        <Link
          href={`/projects/${project.guide}`}
          className={`w-fit gap-2 ${primaryButton}`}
        >
          <Icon name="map" size={18} /> Open the step-by-step guide
          {record?.steps?.length ? (
            <span className="sr-only">
              {" "}
              ({record.steps.length} steps ticked)
            </span>
          ) : null}
        </Link>
      )}
      {project.deliverables.length > 0 && (
        <div>
          <p className="text-sm font-medium">What to show</p>
          <ul className="mt-1 list-disc pl-5 leading-7">
            {project.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}
      <div>
        <p className="text-sm">
          <span className="font-medium">
            {ready ? "Ready to build." : "Finish more of this stage first."}
          </span>{" "}
          <span className={muted}>
            {c.done + c.skipped} of {c.total} lessons finished.
          </span>
        </p>
        <div
          className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
          aria-hidden="true"
        >
          <div
            className="h-full bg-emerald-600"
            style={{ width: `${c.percent}%` }}
          />
        </div>
      </div>
      {record?.url && (
        <p className="text-sm">
          Your project:{" "}
          <a
            href={record.url}
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            {record.url}
          </a>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {state !== "building" && state !== "done" && (
          <button
            type="button"
            className={secondaryButton}
            onClick={() =>
              setProject(key, {
                ...record,
                status: "building",
                updatedOn: day(),
              })
            }
          >
            I am building this
          </button>
        )}
        {state !== "todo" && (
          <button
            type="button"
            className="min-h-11 px-2 text-sm underline underline-offset-2"
            onClick={() => setProject(key, null)}
          >
            Reset
          </button>
        )}
      </div>
      {state !== "done" && (
        <form
          noValidate
          className="flex flex-col gap-2 sm:flex-row sm:items-end"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isProjectUrl(url)) {
              setError(
                "Paste a full web link, such as https://github.com/you/project.",
              );
              return;
            }
            setError(null);
            setProject(key, {
              ...record,
              status: "done",
              url: url.trim(),
              updatedOn: day(),
            });
          }}
        >
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium">
            Link to your project
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? `${headingId}-error` : undefined}
              className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-3 font-normal dark:border-zinc-700 dark:bg-zinc-950"
              placeholder="https://github.com/you/project"
            />
          </label>
          <button type="submit" className={primaryButton}>
            Mark project done
          </button>
        </form>
      )}
      {error && (
        <p
          id={`${headingId}-error`}
          role="alert"
          className="text-sm text-rose-700 dark:text-rose-400"
        >
          {error}
        </p>
      )}
    </li>
  );
}
