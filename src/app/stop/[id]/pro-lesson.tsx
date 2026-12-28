"use client";

import Link from "next/link";
import { type ReactNode, createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { useAccountState } from "@/components/account-link";
import { Skeleton } from "@/components/skeleton";
import { primaryButton, secondaryButton, textLink } from "@/components/ui";
import { passHint, rememberLesson, rememberPass } from "@/lib/browser/pro-pass";
import type { FullLesson } from "./full-lesson";
import type { PageLang } from "./lesson-data";
import { LessonNav, type SectionLink } from "./lesson-nav";

/** "first": the page as the server sent it, before the browser can say anything about this learner. */
type View = "first" | "locked" | "loading" | "open" | "error";
type Ctx = { view: View; lesson: ReactNode; retry: () => void };
const ProLesson = createContext<Ctx>({ view: "locked", lesson: null, retry: () => {} });
const noop = () => () => {};

/**
 * PAY-23: a Pro lesson's page. The server sends the open preview and the pass card; a signed-in learner's browser then
 * asks the server for the rest, and gets it only while their pass runs. Coming back to the page asks again, so a pass
 * bought a minute ago opens it and one that ended closes it.
 *
 * PAY-30: the pass card never shows and then makes way for the check, because a tap on it in that moment is lost.
 */
export function ProLessonProvider({ id, lang, load, children }: { id: string; lang: PageLang; load: (id: string, lang: PageLang) => Promise<FullLesson>; children: ReactNode }) {
  const account = useAccountState();
  const hint = useSyncExternalStore(noop, passHint, () => "first" as const);
  const [result, setResult] = useState<FullLesson | null>(null);
  const [tries, setTries] = useState(0);
  useEffect(() => {
    if (account !== "in") return;
    let live = true;
    void load(id, lang)
      .catch((): FullLesson => ({ status: "error" }))
      .then((r) => {
        if (!live) return;
        if (r.status === "open") rememberPass("pro");
        if (r.status === "locked") rememberPass("free");
        setResult(r);
      });
    return () => {
      live = false;
    };
  }, [account, id, lang, load, tries]);

  const view: View =
    hint === "first"
      ? "first"
      : account === "out" || account === "off"
        ? "locked"
        : result && account === "in"
          ? result.status === "open"
            ? "open"
            : result.status === "locked"
              ? "locked"
              : "error"
          : // Still checking: a learner with a pass sees a placeholder, not a card that asks them to buy one.
            hint === "pro" || hint === "ask"
            ? "loading"
            : "locked";
  const retry = () => {
    setResult(null);
    setTries((n) => n + 1);
  };
  return <ProLesson.Provider value={{ view, lesson: view === "open" && result?.status === "open" ? result.lesson : null, retry }}>{children}</ProLesson.Provider>;
}

/** The full lesson, or in its place the pass card (`card`) with what stays free under it (`after`). */
export function ProLessonBody({ card, after }: { card: ReactNode; after?: ReactNode }) {
  const { view, lesson, retry } = useContext(ProLesson);
  if (view === "open") return <>{lesson}</>;
  const checking = <Skeleton label="Opening your lesson…" rows={3} className="mt-6" />;
  if (view === "loading") return checking;
  if (view === "error")
    return (
      <section aria-label="We could not open this lesson" role="alert" className="mt-6 rounded-2xl bg-white px-5 py-8 text-center ring-1 ring-zinc-900/10 dark:bg-zinc-900 dark:ring-white/10">
        <h2 className="text-lg font-semibold">We could not check your pass</h2>
        <p className="mx-auto mt-1 max-w-md leading-7 text-zinc-700 dark:text-zinc-300">Your pass is safe. Try again in a moment, or reload the page.</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" className={primaryButton} onClick={retry}>
            Try again
          </button>
          <button type="button" className={secondaryButton} onClick={() => window.location.reload()}>
            Reload the page
          </button>
        </div>
      </section>
    );
  return (
    <>
      {/* Both are in the page the server sends; globals.css shows one of them, from PASS_SCRIPT's mark on <html>. */}
      {view === "first" && <div className="xp-pass-check">{checking}</div>}
      {card}
      {after}
    </>
  );
}

/** Something that belongs to the full lesson but sits outside it (the rail's questions for the tutor). */
export function WithFullLesson({ children }: { children: ReactNode }) {
  return useContext(ProLesson).view === "open" ? <>{children}</> : null;
}

/** "On this page" for a Pro lesson: only what is on the page, so no link leads nowhere while the lesson is locked. */
export function ProLessonNav({ stopId, sections, locked, course }: { stopId: string; sections: SectionLink[]; locked: SectionLink[]; course: ReactNode }) {
  const { view } = useContext(ProLesson);
  return <LessonNav stopId={stopId} sections={view === "open" ? sections : locked} course={course} />;
}

/** The pass card's buttons. The way to the passes remembers this lesson, so paying leads back to it. */
export function ProCardActions({ path }: { path: string }) {
  const signedIn = useAccountState() === "in";
  return (
    <>
      <Link href="/pricing" className={`${primaryButton} mt-6 w-full max-w-sm`} onClick={() => rememberLesson(path)}>
        See Pro passes
      </Link>
      {!signedIn && (
        <p className="mt-2 text-sm">
          Already have a pass?{" "}
          <Link href={`/signin?mode=signin&next=${path}`} className={`${textLink} inline-flex min-h-11 items-center font-medium`}>
            Sign in
          </Link>
        </p>
      )}
    </>
  );
}
