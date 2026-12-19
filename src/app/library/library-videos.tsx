"use client";

import Image from "next/image";
import Link from "next/link";
import { type KeyboardEvent, useEffect, useMemo, useState } from "react";
import { GateCard, useContentLocked } from "@/components/account/content-gate";
import { EmptyState, fieldControl } from "@/components/app";
import { WatchButton } from "@/components/video-player";
import { secondaryButtonSm } from "@/components/ui";
import { levelWords } from "@/lib/levels";
import { ALL, EMPTY_VIDEO_FILTER, type LengthBand, type SortKey, type VideoFilter, filterVideos, formatMinutes, formatViews } from "@/lib/videos/browse";
import { CourseBrowser } from "../videos/course-browser";
import type { videoPageData } from "../videos/videos-body";

type Data = ReturnType<typeof videoPageData>;

const BANDS = [
  { id: ALL, label: "Any level" },
  { id: "B", label: "Beginner" },
  { id: "I", label: "Intermediate" },
  { id: "P", label: "Professional" },
];
const LENGTHS: { id: LengthBand; label: string }[] = [
  { id: ALL, label: "Any length" },
  { id: "short", label: "Under 10 minutes" },
  { id: "medium", label: "10 to 30 minutes" },
  { id: "long", label: "Over 30 minutes" },
];
const SORTS: { id: SortKey; label: string }[] = [
  { id: "views", label: "Most viewed" },
  { id: "short", label: "Shortest first" },
  { id: "long", label: "Longest first" },
  { id: "level", label: "Easiest first" },
];
const PAGE = 24;
/** CG-1: how many a signed-out visitor sees before the free sign-up card. */
const PREVIEW = 6;
const select = `${fieldControl} sm:text-sm`;
const sortSelect = `${fieldControl.replace("w-full", "w-auto")} pr-8 sm:text-sm`;

/**
 * VD-1, VD-2, LY-5 and UX-28 backlog row 9 (2026-12-16, owner: "make it look like a top 1% app design"): the Library's
 * Videos part. Videos and video courses are a segmented switch (the Library's parts are the page's one tab row), the
 * filters are one bar, and every video card has the same height, its title always shown and "Watch here" as the play
 * button on the picture. The address hash (#courses) opens the courses directly.
 */
export function LibraryVideos({ data }: { data: Data }) {
  const tabs = [
    { id: "videos", label: "Videos", count: data.rows.length },
    { id: "courses", label: "Video courses", count: data.courses.length },
  ];
  const [active, setActive] = useState("videos");
  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1);
      if (id === "videos" || id === "courses") setActive(id);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  const choose = (id: string) => {
    setActive(id);
    history.replaceState(null, "", id === "videos" ? window.location.pathname + window.location.search : `#${id}`);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((t) => t.id === active) + 1) % tabs.length].id;
    choose(next);
    requestAnimationFrame(() => document.getElementById(`tab-${next}`)?.focus());
  };

  return (
    <>
      <div role="tablist" aria-label="What to watch" onKeyDown={onKey} className="no-scrollbar inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-zinc-100 p-1 dark:bg-zinc-900">
        {tabs.map((t) => {
          const on = t.id === active;
          return (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              type="button"
              aria-selected={on}
              aria-controls={`panel-${t.id}`}
              tabIndex={on ? 0 : -1}
              onClick={() => choose(t.id)}
              className={`min-h-11 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap transition-[color,background-color,transform] duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-700 active:scale-[0.97] ${
                on ? "bg-white text-zinc-950 shadow-sm ring-1 ring-black/5 dark:bg-zinc-800 dark:text-white" : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
              }`}
            >
              {t.label} <span className="text-zinc-600 tabular-nums dark:text-zinc-400">{t.count}</span>
            </button>
          );
        })}
      </div>
      {/* Only the open tab is in the page, so each tab's search box and counts are the only ones on screen. */}
      <div id={`panel-${active}`} role="tabpanel" aria-labelledby={`tab-${active}`} className="mt-5">
        {active === "videos" ? <VideoGrid data={data} /> : <CourseBrowser rows={data.courses} topics={data.courseTopics} />}
      </div>
    </>
  );
}

function VideoGrid({ data: { rows, topics, checkedOn } }: { data: Data }) {
  const [filter, setFilter] = useState<VideoFilter>(EMPTY_VIDEO_FILTER);
  const [limit, setLimit] = useState(PAGE);
  // LY-5: a lesson's "Video lessons" tag opens /library?topic=<theme> with that topic chosen. Read after the first
  // render, so the page stays static and the server still renders the full list.
  useEffect(() => {
    const fromAddress = () => {
      const t = new URLSearchParams(window.location.search).get("topic");
      if (t && topics.some((x) => x.id === t)) setFilter((f) => ({ ...f, topic: t }));
    };
    fromAddress();
  }, [topics]);
  const locked = useContentLocked();
  const cap = locked ? PREVIEW : limit;
  const shown = useMemo(() => filterVideos(rows, filter), [rows, filter]);
  const topicName = useMemo(() => new Map(topics.map((t) => [t.id, t.label])), [topics]);
  const set = (patch: Partial<VideoFilter>) => {
    setFilter((f) => ({ ...f, ...patch }));
    setLimit(PAGE);
  };
  const filtered = filter.topic !== ALL || filter.band !== ALL || filter.length !== ALL || filter.query.trim() !== "";

  return (
    <>
      {/* The filter bar: search and three lists on one line; the count on the left and the sort on the right below. */}
      <div className="grid grid-cols-2 gap-2 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <label className="col-span-2 md:col-span-1">
          <span className="sr-only">Search by title, teacher or lesson</span>
          <input type="search" value={filter.query} onChange={(e) => set({ query: e.target.value })} placeholder="Search: attention, Krish Naik, RAG" className={select} />
        </label>
        <label className="col-span-2 md:col-span-1">
          <span className="sr-only">Topic</span>
          <select aria-label="Topic" value={filter.topic} onChange={(e) => set({ topic: e.target.value })} className={select}>
            <option value={ALL}>All topics ({rows.length})</option>
            {topics.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label} ({t.count})
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Level</span>
          <select aria-label="Level" value={filter.band} onChange={(e) => set({ band: e.target.value })} className={select}>
            {BANDS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="sr-only">Length</span>
          <select aria-label="Length" value={filter.length} onChange={(e) => set({ length: e.target.value as LengthBand })} className={select}>
            {LENGTHS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="min-w-0 text-sm text-zinc-600 dark:text-zinc-400" aria-live="polite">
          Showing <span className="font-medium text-zinc-900 tabular-nums dark:text-zinc-100">{Math.min(cap, shown.length)}</span> of {shown.length}
          {filtered ? ` (${rows.length} in all)` : ""}
          {filtered && (
            <>
              {" · "}
              <button type="button" onClick={() => set(EMPTY_VIDEO_FILTER)} className="inline-flex min-h-11 items-center font-medium text-brand-800 underline-offset-4 hover:underline dark:text-brand-300">
                Clear
              </button>
            </>
          )}
        </p>
        <label className="shrink-0">
          <span className="sr-only">Sort by</span>
          <select aria-label="Sort by" value={filter.sort} onChange={(e) => set({ sort: e.target.value as SortKey })} className={sortSelect}>
            {SORTS.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* A row on a phone (small picture beside the text), a grid of equal cards from 640 px. */}
      <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {shown.slice(0, cap).map((v) => (
          <li key={v.id} className="min-w-0">
            <article
              aria-labelledby={`v-${v.id}`}
              className="group flex h-full gap-3 rounded-2xl bg-white p-2 ring-1 ring-zinc-900/[0.06] sm:flex-col sm:gap-0 sm:overflow-hidden sm:p-0 dark:bg-zinc-900 dark:ring-white/10"
            >
              <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-2xl bg-zinc-200 sm:w-full sm:rounded-none dark:bg-zinc-800">
                <Image
                  src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 144px, 400px"
                  className="object-cover transition-transform duration-300 ease-out motion-safe:group-hover:scale-[1.03]"
                />
                <span aria-hidden="true" className="absolute right-1.5 bottom-1.5 rounded-full bg-black/75 px-2 py-0.5 text-xs font-semibold text-white tabular-nums sm:right-2 sm:bottom-2">
                  {formatMinutes(v.minutes)}
                </span>
                {/* The whole picture is the button; its name stays "Watch here: <title>" for screen readers. */}
                <WatchButton
                  embed={{ kind: "video", id: v.id }}
                  title={v.title}
                  iconOnly
                  className="absolute inset-0 flex cursor-pointer items-center justify-center text-brand-800 before:absolute before:inset-0 before:m-auto before:size-10 before:rounded-full before:bg-white/90 before:ring-1 before:ring-black/5 before:transition-transform before:duration-150 before:ease-out hover:before:scale-105 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-white active:before:scale-95 sm:before:size-12 [&>svg]:relative [&>svg]:size-4 [&>svg]:translate-x-px sm:[&>svg]:size-5"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col py-0.5 pr-1 sm:p-4">
                <h2 id={`v-${v.id}`} className="line-clamp-3 text-card leading-6 font-semibold sm:line-clamp-2 sm:min-h-12">
                  {v.title}
                </h2>
                <p className="mt-1 truncate text-sm text-zinc-600 dark:text-zinc-400">
                  {v.channel ?? "YouTube"}
                  <span className="max-sm:hidden"> · {topicName.get(v.topics[0]) ?? v.topics[0]}</span>
                </p>
                <p className="truncate text-sm text-zinc-600 dark:text-zinc-400">
                  {v.views !== null ? `${formatViews(v.views)} views · ` : ""}
                  {formatMinutes(v.minutes)}
                  {v.level ? ` · ${levelWords(v.level)}` : ""}
                </p>
                {/* Always one line, so every card is the same height; empty when the video belongs to no lesson. */}
                <p className="mt-auto truncate pt-3 text-sm text-zinc-600 max-sm:hidden dark:text-zinc-400">
                  {v.lesson ? (
                    <>
                      For the lesson{" "}
                      <Link href={`/stop/${v.lesson.id}`} className="text-brand-800 underline underline-offset-2 dark:text-brand-300">
                        {v.lesson.title}
                      </Link>
                    </>
                  ) : (
                    <span aria-hidden="true">&nbsp;</span>
                  )}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ul>

      {!locked && shown.length > limit && (
        <div className="mt-8 flex justify-center">
          <button type="button" onClick={() => setLimit((l) => l + PAGE)} className={secondaryButtonSm}>
            Show more videos
          </button>
        </div>
      )}
      {locked && shown.length > PREVIEW && (
        <GateCard reason="videos" title="Sign up free to see every video lesson" text={`You are seeing the first ${PREVIEW} of ${shown.length}. Sign up to see them all, with filters by topic, level and length.`} />
      )}
      {shown.length === 0 && (
        <div className="mt-4">
          <EmptyState
            icon="search"
            title="No videos match."
            text="Try another word, or clear the filters to see every video."
            action={
              <button type="button" onClick={() => set(EMPTY_VIDEO_FILTER)} className={secondaryButtonSm}>
                Clear the filters
              </button>
            }
          />
        </div>
      )}
      {checkedOn && (
        <p className="mt-10 text-sm text-zinc-600 dark:text-zinc-400">
          View counts are public YouTube numbers, read on {checkedOn}. More views does not mean better: a person picked every video here.
        </p>
      )}
    </>
  );
}
