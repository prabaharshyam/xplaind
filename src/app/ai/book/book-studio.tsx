"use client";

import { useShortcut } from "@/lib/browser/keys";
import { nextStep } from "@/lib/book/next-step";
import { HIGHLIGHTS, type Highlight, setHighlight, useHighlights } from "@/lib/browser/highlights";
import { toast } from "@/components/toast";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/art/icons";
import { aiPost } from "@/components/ai/ai-client";
import { AiGate, useAiAccess } from "@/components/ai/ai-gate";
import { AiWorking } from "@/components/ai/ai-working";
import { primaryButton, secondaryButton } from "@/components/ui";
import { type Book, type BookPage, buildBook, pickExcerpts } from "@/lib/book/chunk";
import { MAX_FILE_MB, type ReadBook, readBookFile } from "@/lib/book/read-file";
import { PicturePanel } from "./picture-panel";
import { type BookQuestion, type BookTest, bookReport, DIFFICULTY_LABEL, type Difficulty, formatSeconds, pageList } from "@/lib/book/report";
import { addBookTest, deleteBookTest, finishBookTest, retakeBookTest, useBookTests } from "@/lib/browser/book-store";
import { type BookCard, type BookDeck, addDeck, deckCsv, deleteDeck, markCard, useDecks } from "@/lib/browser/book-cards-store";
import { confidenceSummary, dueCards, missedAsCards, nextDue } from "@/lib/book/loop";
import { useToday } from "@/lib/browser/hooks";
import { todayInIST } from "@/lib/dates";
import { AskNotes, ReopenFile, RetestPanel } from "./study-loop";
import { AppTabs } from "@/components/app-tabs";
import { TILE } from "@/lib/tones";
import { type BookNotes, addNotes, deleteNotes, useBookNotes } from "@/lib/browser/book-notes-store";
import type { BookNote, CardFormat } from "@/lib/ai/features";
import { type StudySet, loadStudySet, removeStudySet, saveStudySet, useStudySets } from "@/lib/browser/study-sets";

const COUNTS = [5, 10, 15, 20, 25];
const MINUTES = [5, 10, 15, 20, 30, 45, 60];
const CARD_COUNTS = [10, 15, 20, 30];

type View = { kind: "home" } | { kind: "set"; id: string } | { kind: "test"; id: string } | { kind: "report"; id: string } | { kind: "deck"; id: string };

/**
 * MB-1 to MB-5: upload a book or notes, get a timed MCQ test or flashcards written from it, with a grounded report.
 * MB-8 to MB-10, the study loop: ask your notes, test, retest what you missed, and review cards when they are due.
 * MB-13, MB-14: a file opened once stays on the device as a study set, with its tests, flashcards and questions in tabs.
 * Tests and cards are kept on the device; the file's text is cached there when the browser allows it.
 */
export function BookStudio({ aiOn }: { aiOn: boolean }) {
  const access = useAiAccess(aiOn);
  const tests = useBookTests();
  const decks = useDecks();
  const sets = useStudySets();
  const [view, setView] = useState<View>({ kind: "home" });
  const [book, setBook] = useState<Book | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const go = (v: View) => {
    setView(v);
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }));
  };
  const current = view.kind === "test" || view.kind === "report" ? tests.find((t) => t.id === view.id) : undefined;
  const deck = view.kind === "deck" ? decks.find((d) => d.id === view.id) : undefined;
  const studySet = view.kind === "set" ? sets.find((x) => x.id === view.id) : undefined;
  // MB-14: a report's retest needs the file's text; a study set may still have it on this device.
  const reportSet = view.kind === "report" && current ? sets.find((x) => x.title === current.book) : undefined;
  useEffect(() => {
    if (!reportSet || book?.title === reportSet.title) return;
    let live = true;
    void loadStudySet(reportSet.id).then((b) => live && b && setBook(b));
    return () => {
      live = false;
    };
  }, [reportSet, book?.title]);
  /** After a test or a deck, back to its study set when it has one. */
  const back = (title: string) => {
    const s = sets.find((x) => x.title === title);
    go(s ? { kind: "set", id: s.id } : { kind: "home" });
  };

  // AG-1: signed out, the whole tool is a sign-up card, not just its last button.
  if (access === "signin")
    return (
      <div className="mx-auto max-w-3xl">
        <AiGate access={access} next="/ai/book">
          {null}
        </AiGate>
      </div>
    );

  return (
    <div ref={top} className={`mx-auto scroll-mt-20 ${view.kind === "set" ? "" : "max-w-3xl"}`}>
      {view.kind === "home" && (
        <Home
          tests={tests}
          decks={decks}
          sets={sets}
          onBook={async (b) => {
            setBook(b);
            go({ kind: "set", id: await saveStudySet(b, todayInIST()) });
          }}
          onSet={(id) => go({ kind: "set", id })}
          onOpen={(t) => go(t.result ? { kind: "report", id: t.id } : { kind: "test", id: t.id })}
          onDeck={(d) => go({ kind: "deck", id: d.id })}
        />
      )}
      {view.kind === "set" && studySet && (
        <StudySetView
          key={studySet.id}
          set={studySet}
          memory={book}
          access={access}
          tests={tests.filter((t) => t.book === studySet.title)}
          decks={decks.filter((d) => d.book === studySet.title)}
          onBook={setBook}
          onHome={() => go({ kind: "home" })}
          onOpen={(t) => go(t.result ? { kind: "report", id: t.id } : { kind: "test", id: t.id })}
          onDeck={(id) => go({ kind: "deck", id })}
          onReady={(id) => go({ kind: "test", id })}
        />
      )}
      {view.kind === "deck" && deck && <StudyDeck key={deck.id} deck={deck} onHome={() => back(deck.book)} />}
      {view.kind === "test" && current && <TakeTest key={current.id} test={current} onDone={() => go({ kind: "report", id: current.id })} />}
      {view.kind === "report" && current?.result && (
        <Report
          test={current}
          onRetake={() => {
            retakeBookTest(current.id);
            go({ kind: "test", id: current.id });
          }}
          onHome={() => back(current.book)}
          onDeck={(id) => go({ kind: "deck", id })}
        >
          <RetestPanel test={current} book={book} access={access} onBook={setBook} onReady={(id) => go({ kind: "test", id })} />
        </Report>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- folder --

/**
 * APP-4 (StudyFetch's study-set folder, in our colours): a folder with two pages behind it. On hover the pages fan out
 * and the cover tips back a little (globals.css, .xp-folder; a spring, nothing under reduced motion). Decorative.
 */
function Folder() {
  return (
    <span aria-hidden="true" className="xp-folder relative block h-16 w-20 shrink-0">
      <span className="xp-sheet xp-sheet-2 absolute top-0 left-3 h-12 w-14 rounded-2xl bg-white ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700" />
      <span className="xp-sheet xp-sheet-1 absolute top-1 left-2 h-12 w-14 rounded-2xl bg-white ring-1 ring-zinc-200 dark:bg-zinc-800 dark:ring-zinc-700">
        <span className="mx-2 mt-2 block h-1 rounded-full bg-zinc-200 dark:bg-zinc-600" />
        <span className="mx-2 mt-1 block h-1 w-6 rounded-full bg-zinc-200 dark:bg-zinc-600" />
      </span>
      <span className="absolute top-3 left-0 h-4 w-9 rounded-t-2xl bg-amber-300 dark:bg-amber-700" />
      <span className="xp-folder-front absolute inset-x-0 bottom-0 h-11 rounded-2xl bg-amber-200 dark:bg-amber-800" />
    </span>
  );
}

/** Wide enough for the notes workspace's third column: the always-open Ask panel (APP-4). */
const WIDE = "(min-width: 1280px)";
function useWide(): boolean {
  return useSyncExternalStore(
    (on) => {
      const m = matchMedia(WIDE);
      m.addEventListener("change", on);
      return () => m.removeEventListener("change", on);
    },
    () => matchMedia(WIDE).matches,
    () => false,
  );
}

// ------------------------------------------------------------------ home --

function Home({ tests, decks, sets, onBook, onSet, onOpen, onDeck }: { tests: BookTest[]; decks: BookDeck[]; sets: StudySet[]; onBook: (b: Book) => void; onSet: (id: string) => void; onOpen: (t: BookTest) => void; onDeck: (d: BookDeck) => void }) {
  // MB-14: tests and decks from a file that has a study set live inside the set; the rest are listed here as before.
  const loose = (title: string) => !sets.some((x) => x.title === title);
  const inputId = useId();
  // Read after hydration: the page is prerendered, and "today" must be the learner's, not the build's.
  const today = useToday() ?? "";
  const due = decks.map((d) => ({ deck: d, n: dueCards(d.cards, d.schedule, today).length })).filter((x) => x.n > 0);
  const dueTotal = due.reduce((a, x) => a + x.n, 0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [pending, setPending] = useState<ReadBook | null>(null);

  const finish = (read: ReadBook, pages: BookPage[]) => {
    const book = buildBook(read.title, pages, read.outline);
    if (book.chunks.length < 3) {
      setPending(null);
      setError(read.pictures?.length
        ? "We could not find enough text in that file. Its pages are mostly pictures: reading them is part of Pro."
        : "We could not find enough text in that file. If it is a scanned book, the pages are pictures: reading them is part of Pro.");
      return;
    }
    onBook(book);
  };

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setPending(null);
    setBusy("Opening your book…");
    try {
      const read = await readBookFile(file, (done, total) => setBusy(`Reading page ${done} of ${total}…`));
      if (read.pictures?.length) setPending(read); // MB-12: ask before any picture leaves the device
      else finish(read, read.pages);
    } catch (e) {
      setError(e instanceof Error ? e.message : "That file could not be opened.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {decks.length > 0 && (
        <section aria-labelledby="due-h" className="flex flex-col items-start gap-3 rounded-2xl bg-brand-50 p-5 sm:flex-row sm:items-center sm:gap-4 dark:bg-brand-950/40">
          <span className="hidden size-12 shrink-0 place-items-center rounded-2xl bg-brand-700 text-white sm:grid" aria-hidden="true">
            <Icon name="target" size={24} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="due-h" className="text-lg font-semibold">
              {dueTotal ? `${dueTotal} ${dueTotal === 1 ? "card" : "cards"} due today` : "No cards due today"}
            </h2>
            <p className="text-sm leading-6 text-zinc-700 dark:text-zinc-300">
              {dueTotal
                ? "A few minutes now keeps them from fading. Cards you know come back less often."
                : "Every card is on schedule. Come back when the next ones are due."}
            </p>
          </div>
          {due[0] && (
            <button type="button" className={primaryButton} onClick={() => onDeck(due.sort((a, b) => b.n - a.n)[0].deck)}>
              Review now
            </button>
          )}
        </section>
      )}

      <section aria-labelledby="upload-h" className="rounded-2xl border-2 border-dashed border-zinc-300 bg-white p-6 text-center dark:border-zinc-700 dark:bg-zinc-900">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
          <Icon name="book" size={28} />
        </span>
        <h2 id="upload-h" className="mt-3 text-xl font-semibold">
          Choose your notes or book
        </h2>
        {/* UX-22: what files work, and the privacy promise, as one line and chips. */}
        <p className="mx-auto mt-1 max-w-md leading-7 text-zinc-700 dark:text-zinc-300">PDF, Word, PowerPoint, .txt or .md, up to {MAX_FILE_MB} MB.</p>
        <ul className="mx-auto mt-2 flex max-w-md flex-wrap justify-center gap-2">
          {["Read in your browser", "Kept on this device as a study set", "Never uploaded"].map((t) => (
            <li key={t} className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
              {t}
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-2 max-w-md text-xs text-zinc-600 dark:text-zinc-400">Pro can also read pictures inside your file, and asks you first.</p>
        <label htmlFor={inputId} className={`${primaryButton} mt-4 cursor-pointer`}>
          <Icon name="book" size={18} /> {busy ? "Reading…" : "Choose a file"}
        </label>
        <input
          id={inputId}
          type="file"
          accept=".pdf,application/pdf,.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation,.doc,.txt,.md,text/plain,text/markdown"
          className="sr-only"
          disabled={busy !== null}
          onChange={(e) => {
            void pick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        {busy && (
          <p role="status" className="mt-3 text-sm text-zinc-700 dark:text-zinc-300">
            {busy}
          </p>
        )}
        {error && (
          <p role="alert" className="mt-3 text-sm text-rose-800 dark:text-rose-300">
            {error}
          </p>
        )}
      </section>

      {pending && pending.pictures && (
        <PicturePanel
          title={pending.title}
          pages={pending.pages}
          pictures={pending.pictures}
          more={pending.morePictures ?? 0}
          onDone={(pages) => finish(pending, pages)}
          onSkip={() => finish(pending, pending.pages)}
        />
      )}

      {sets.length === 0 && !pending && (
        <p className="text-zinc-700 dark:text-zinc-300">
          {/* FUN-4: the empty state. */}
          <span className="font-medium text-zinc-950 dark:text-white">No study sets yet. Dangerous.</span> An empty notebook is a promise to your future self: add a file above and it becomes notes and cards.
        </p>
      )}
      {sets.length > 0 && (
        <section aria-labelledby="sets-h">
          <h2 id="sets-h" className="text-xl font-semibold">
            Your study sets
          </h2>
          <ul className="lx-deal mt-3 grid gap-3 sm:grid-cols-2">
            {sets.map((x) => {
              const nTests = tests.filter((t) => t.book === x.title).length;
              const setDecks = decks.filter((d) => d.book === x.title);
              const dueNow = setDecks.reduce((a, d) => a + dueCards(d.cards, d.schedule, today).length, 0);
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => onSet(x.id)}
                    className="group lx-lift flex h-full w-full items-center gap-4 rounded-3xl border border-zinc-200 bg-white p-4 text-left hover:border-brand-300 dark:border-zinc-800 dark:bg-zinc-900"
                  >
                    <Folder />
                    <span className="min-w-0">
                      <span className="block font-semibold [overflow-wrap:anywhere]">{x.title}</span>
                      <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
                        {x.pages} pages · {nTests} {nTests === 1 ? "test" : "tests"} · {setDecks.length} {setDecks.length === 1 ? "deck" : "decks"}
                        {dueNow ? ` · ${dueNow} due today` : ""}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {decks.some((d) => loose(d.book)) && (
        <section aria-labelledby="decks-h">
          <h2 id="decks-h" className="text-xl font-semibold">
            Your flashcards on this device
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {decks.filter((d) => loose(d.book)).map((d) => {
              const dueNow = dueCards(d.cards, d.schedule, today).length;
              const next = nextDue(d.schedule);
              return (
                <li key={d.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {d.source === "missed" ? "Missed questions: " : ""}
                      {d.book}
                    </p>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {d.cards.length} cards · {d.createdOn} · {dueNow ? `${dueNow} due today` : next ? `next review ${next}` : "not studied yet"}
                    </p>
                  </div>
                  <button type="button" className={secondaryButton} onClick={() => onDeck(d)} aria-label={`Study the flashcards: ${d.book}, ${d.createdOn}`}>
                    Study
                  </button>
                  <button type="button" className="min-h-11 rounded-2xl px-3 text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400" onClick={() => deleteDeck(d.id)} aria-label={`Delete the flashcards on ${d.book}, ${d.createdOn}`}>
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tests.some((t) => loose(t.book)) && (
        <section aria-labelledby="tests-h">
          <h2 id="tests-h" className="text-xl font-semibold">
            Your tests on this device
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {tests.filter((t) => loose(t.book)).map((t) => {
              const r = t.result ? bookReport(t, t.result.answers, t.result.seconds) : null;
              return (
                <li key={t.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{t.book}</p>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                      {t.retest ? "Retest · " : ""}
                      {t.questions.length} questions · {DIFFICULTY_LABEL[t.difficulty]} · {t.minutes} min · {t.createdOn}
                      {r ? ` · scored ${r.percent}%` : " · not taken yet"}
                    </p>
                  </div>
                  <button type="button" className={secondaryButton} onClick={() => onOpen(t)} aria-label={`${r ? "See the report" : "Take the test"}: ${t.book}, ${t.createdOn}`}>
                    {r ? "See the report" : "Take the test"}
                  </button>
                  <button type="button" className="min-h-11 rounded-2xl px-3 text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400" onClick={() => deleteBookTest(t.id)} aria-label={`Delete the test on ${t.book}, ${t.createdOn}`}>
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

// ----------------------------------------------------------------- setup --

/** MB-14: the form for a new test or a new deck from a study set's file, inside its tab. */
function SetForm({ book, access, mode, onReady, onDeck, onNotes }: { book: Book; access: ReturnType<typeof useAiAccess>; mode: "test" | "cards" | "notes"; onReady: (id: string) => void; onDeck: (id: string) => void; onNotes?: (id: string) => void }) {
  const [depth, setDepth] = useState<"summary" | "detailed">("summary");
  const [formats, setFormats] = useState<CardFormat[]>(["qa", "cloze"]);
  const [cardCount, setCardCount] = useState(15);
  const [chosen, setChosen] = useState<string[]>(book.sections);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [count, setCount] = useState(10);
  const [minutes, setMinutes] = useState(15);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const toggle = (s: string) => setChosen((c) => (c.includes(s) ? c.filter((x) => x !== s) : book.sections.filter((x) => x === s || c.includes(x))));

  const makeCards = async () => {
    const excerpts = pickExcerpts(book, chosen, cardCount);
    if (excerpts.length === 0) return setError("Choose at least one chapter.");
    setBusy(true);
    setError(null);
    if (formats.length === 0) return setError("Choose at least one kind of card.");
    const res = await aiPost<{ cards: BookCard[] }>("/api/ai/book-cards", { book: book.title.slice(0, 160), count: cardCount, formats, excerpts: excerpts.map((e) => ({ ...e, text: e.text.slice(0, 2000) })) });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    onDeck(addDeck({ createdOn: todayInIST(), book: book.title, cards: res.data.cards }));
    toast(`${res.data.cards.length} flashcards saved`);
  };

  // MB-15: notes from the chosen chapters, at most 30 passages like a test.
  const makeNotes = async () => {
    const excerpts = pickExcerpts(book, chosen, depth === "summary" ? 15 : 30);
    if (excerpts.length === 0) return setError("Choose at least one chapter.");
    setBusy(true);
    setError(null);
    const res = await aiPost<{ sections: BookNote[] }>("/api/ai/book-notes", { book: book.title.slice(0, 160), depth, excerpts: excerpts.map((e) => ({ ...e, text: e.text.slice(0, 2000) })) });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    onNotes?.(addNotes({ book: book.title, createdOn: todayInIST(), depth, sections: res.data.sections }));
    toast("Notes saved");
  };

  const generate = async () => {
    const excerpts = pickExcerpts(book, chosen, count);
    if (excerpts.length === 0) return setError("Choose at least one chapter.");
    setBusy(true);
    setError(null);
    const res = await aiPost<{ questions: BookQuestion[] }>("/api/ai/book", { book: book.title.slice(0, 160), difficulty, count, excerpts: excerpts.map((e) => ({ ...e, text: e.text.slice(0, 2000) })) });
    setBusy(false);
    if (!res.ok) return setError(res.message);
    onReady(addBookTest({ createdOn: todayInIST(), book: book.title, difficulty, minutes, questions: res.data.questions }));
    toast(`Test ready: ${res.data.questions.length} questions`);
  };

  // APP-4: three numbered steps on the left and, from tablet width, a live picture of what will be made on the right
  // (StudyFetch's wizard preview). All steps stay on one screen: nothing is hidden behind a Next button.
  const output =
    mode === "notes"
      ? { title: depth === "summary" ? "Summary notes" : "Detailed notes", meta: "Every point with its page" }
      : mode === "cards"
        ? { title: `${cardCount} flashcards`, meta: formats.map((f) => ({ qa: "Q and A", cloze: "Fill in the blank", mcq: "Multiple choice" })[f]).join(", ") || "Choose a kind" }
        : { title: `${count} questions`, meta: `${minutes} minutes · ${DIFFICULTY_LABEL[difficulty]}` };
  const step = (n: number) => (
    <span aria-hidden="true" className="mr-2 inline-grid size-7 place-items-center rounded-full bg-brand-700 align-middle text-sm font-semibold text-white dark:bg-brand-300 dark:text-brand-950">
      {n}
    </span>
  );

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_14rem]">
    <div className="flex min-w-0 flex-col gap-6">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-lg font-semibold">{step(1)}Which chapters?</legend>
        <div className="flex gap-3 text-sm">
          <button type="button" className="underline underline-offset-2" onClick={() => setChosen(book.sections)}>
            All
          </button>
          <button type="button" className="underline underline-offset-2" onClick={() => setChosen([])}>
            None
          </button>
          <span className="text-zinc-600 dark:text-zinc-400">{chosen.length} chosen</span>
        </div>
        <ul className="grid max-h-72 gap-1 overflow-y-auto rounded-2xl border border-zinc-200 p-2 sm:grid-cols-2 dark:border-zinc-800">
          {book.sections.map((s) => (
            <li key={s}>
              <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-2xl px-2 hover:bg-zinc-100 dark:hover:bg-zinc-900">
                <input type="checkbox" checked={chosen.includes(s)} onChange={() => toggle(s)} className="size-5 accent-teal-700" />
                <span className="min-w-0 truncate">{s}</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>

      {mode === "notes" ? (
        <fieldset>
          <legend className="text-lg font-semibold">{step(2)}How much detail?</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {(
              [
                ["summary", "Summary", "The ideas you must remember, for a quick revision"],
                ["detailed", "Detailed", "Every definition, step and number that matters"],
              ] as const
            ).map(([d, label, note]) => (
              <label key={d} className={`flex min-h-12 cursor-pointer items-start gap-3 rounded-2xl border p-3 ${depth === d ? "border-brand-600 bg-brand-50 dark:bg-brand-950/40" : "border-zinc-300 dark:border-zinc-700"}`}>
                <input type="radio" name="depth" value={d} checked={depth === d} onChange={() => setDepth(d)} className="mt-0.5 size-5 accent-brand-700" />
                <span>
                  <span className="block font-medium">{label}</span>
                  <span className="block text-sm text-zinc-600 dark:text-zinc-400">{note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : mode === "cards" ? (
        <>
        {/* MB-16: the kinds of card to mix. */}
        <fieldset>
          <legend className="text-lg font-semibold">{step(2)}Kinds of card</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {(
              [
                ["qa", "Question and answer"],
                ["cloze", "Fill in the blank"],
                ["mcq", "Multiple choice"],
              ] as const
            ).map(([f, label]) => (
              <label key={f} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border px-3 ${formats.includes(f) ? "border-brand-600 bg-brand-50 dark:bg-brand-950/40" : "border-zinc-300 dark:border-zinc-700"}`}>
                <input
                  type="checkbox"
                  checked={formats.includes(f)}
                  onChange={() => setFormats((x) => (x.includes(f) ? x.filter((y) => y !== f) : [...x, f]))}
                  className="size-5 accent-brand-700"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="flex flex-col gap-1 sm:max-w-xs">
          <span className="text-lg font-semibold">Number of cards</span>
          <select value={cardCount} onChange={(e) => setCardCount(Number(e.target.value))} className="min-h-12 rounded-2xl border border-zinc-300 bg-white px-3 dark:border-zinc-700 dark:bg-zinc-900">
            {CARD_COUNTS.map((n) => (
              <option key={n} value={n}>
                {n} cards
              </option>
            ))}
          </select>
        </label>
        </>
      ) : (
      <>
      <fieldset>
        <legend className="text-lg font-semibold">{step(2)}How hard?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {(Object.keys(DIFFICULTY_LABEL) as Difficulty[]).map((d) => (
            <label key={d} className={`flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border px-3 ${difficulty === d ? "border-teal-600 bg-teal-50 dark:bg-teal-950/40" : "border-zinc-300 dark:border-zinc-700"}`}>
              <input type="radio" name="difficulty" value={d} checked={difficulty === d} onChange={() => setDifficulty(d)} className="size-5 accent-teal-700" />
              {DIFFICULTY_LABEL[d]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-lg font-semibold">Number of questions</span>
          <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="min-h-12 rounded-2xl border border-zinc-300 bg-white px-3 dark:border-zinc-700 dark:bg-zinc-900">
            {COUNTS.map((n) => (
              <option key={n} value={n}>
                {n} questions
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-lg font-semibold">Time allowed</span>
          <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} className="min-h-12 rounded-2xl border border-zinc-300 bg-white px-3 dark:border-zinc-700 dark:bg-zinc-900">
            {MINUTES.map((n) => (
              <option key={n} value={n}>
                {n} minutes
              </option>
            ))}
          </select>
        </label>
      </div>
      </>
      )}

      <AiGate access={access} next="/ai/book" kind="book" label="tests, card decks or notes">
        <p aria-hidden="true" className="mb-2 text-lg font-semibold">
          {step(3)}Make it
        </p>
        {busy ? (
          <AiWorking
            steps={
              mode === "notes"
                ? ["Reading the passages you chose", "Writing your notes", "Checking every point against your file"]
                : mode === "cards"
                ? ["Reading the passages you chose", `Writing ${cardCount} flashcards`, "Checking every card against your file"]
                : ["Reading the passages you chose", `Writing ${count} questions`, "Checking every answer against your book"]
            }
          />
        ) : mode === "notes" ? (
          <button type="button" onClick={() => void makeNotes()} disabled={chosen.length === 0} className={`${primaryButton} self-start disabled:opacity-50`}>
            Write my notes
          </button>
        ) : mode === "cards" ? (
          <button type="button" onClick={() => void makeCards()} disabled={chosen.length === 0} className={`${primaryButton} self-start disabled:opacity-50`}>
            Make my flashcards
          </button>
        ) : (
          <button type="button" onClick={() => void generate()} disabled={chosen.length === 0} className={`${primaryButton} self-start disabled:opacity-50`}>
            Write my test
          </button>
        )}
        <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">
          Only short passages from the chapters you chose are sent to Claude, Anthropic&apos;s AI model, to write the questions, cards or notes. We keep no copy of your file on our servers. Tests, decks and notes share one daily allowance.
        </p>
        {error && (
          <p role="alert" className="mt-2 text-sm text-rose-800 dark:text-rose-300">
            {error}
          </p>
        )}
      </AiGate>
    </div>
    <div aria-hidden="true" className="hidden self-start rounded-3xl bg-[var(--hero)] p-4 md:sticky md:top-20 md:flex md:flex-col md:items-center md:gap-3 dark:bg-zinc-900">
      <div className="w-full rounded-2xl bg-white p-3 ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-zinc-800">
        <p className="truncate text-sm font-semibold">{book.title}</p>
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          {chosen.length} of {book.sections.length} {book.sections.length === 1 ? "section" : "sections"}
        </p>
      </div>
      <span className="grid size-8 place-items-center rounded-full bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14M6 13l6 6 6-6" />
        </svg>
      </span>
      <div className={`w-full rounded-2xl p-3 transition-colors duration-200 ${mode === "notes" ? TILE.sky : mode === "cards" ? TILE.emerald : TILE.amber}`}>
        <Icon name={mode === "notes" ? "book" : mode === "cards" ? "check" : "target"} size={18} />
        <p className="mt-2 text-sm font-semibold">{output.title}</p>
        <p className="text-xs opacity-80">{output.meta}</p>
      </div>
    </div>
    </div>
  );
}

// ------------------------------------------------------------- study set --

/**
 * MB-14: one file's home. Its facts, then a tab each for tests, flashcards and asking the notes. Taking a test or
 * studying a deck opens its own screen (a hidden tab would keep a timer running out of sight).
 */
function StudySetView({
  set,
  memory,
  access,
  tests,
  decks,
  onBook,
  onHome,
  onOpen,
  onDeck,
  onReady,
}: {
  set: StudySet;
  memory: Book | null;
  access: ReturnType<typeof useAiAccess>;
  tests: BookTest[];
  decks: BookDeck[];
  onBook: (b: Book) => void;
  onHome: () => void;
  onOpen: (t: BookTest) => void;
  onDeck: (id: string) => void;
  onReady: (id: string) => void;
}) {
  const today = useToday() ?? "";
  const notes = useBookNotes().filter((n) => n.book === set.title);
  const [openNotes, setOpenNotes] = useState<string | null>(null);
  const shownNotes = notes.find((n) => n.id === openNotes) ?? notes[0];
  const inMemory = memory && memory.title === set.title ? memory : null;
  const [stored, setStored] = useState<Book | null | "loading">(inMemory ? null : "loading");
  useEffect(() => {
    if (inMemory) return;
    let live = true;
    void loadStudySet(set.id).then((b) => live && setStored(b));
    return () => {
      live = false;
    };
  }, [inMemory, set.id]);
  const book = inMemory ?? (stored === "loading" ? null : stored);
  const due = decks.reduce((a, d) => a + dueCards(d.cards, d.schedule, today).length, 0);
  const needFile = !book && stored !== "loading" && (
    <ReopenFile
      title={set.title}
      onBook={(b) => {
        onBook(b);
        void saveStudySet(b, todayInIST());
      }}
    />
  );
  const remove = async () => {
    if (!window.confirm(`Remove "${set.title}" from this device? Its tests and flashcards stay until you delete them.`)) return;
    await removeStudySet(set.id);
    onHome();
  };
  // APP-4: a stats strip and one suggested next step, like StudyFetch's set dashboard.
  const scored = tests.map((t) => ({ id: t.id, percent: t.result ? bookReport(t, t.result.answers, t.result.seconds).percent : null }));
  const taken = scored.filter((t) => t.percent !== null);
  const average = taken.length ? Math.round(taken.reduce((a, t) => a + t.percent!, 0) / taken.length) : null;
  const step = nextStep({ notes: notes.length, tests: scored, decks: decks.map((d) => ({ id: d.id, due: dueCards(d.cards, d.schedule, today).length })) });
  const openTab = (tab: "notes" | "test" | "cards" | "ask") => document.getElementById(`set-tab-${tab}`)?.click();
  const stepView =
    step.kind === "review"
      ? { text: `${step.cards} ${step.cards === 1 ? "card is" : "cards are"} due today`, action: "Review now", go: () => onDeck(step.deckId) }
      : step.kind === "take"
        ? { text: "You made a test and have not taken it yet", action: "Take the test", go: () => onOpen(tests.find((t) => t.id === step.testId)!) }
        : step.kind === "retest"
          ? { text: `You scored ${step.percent}% last time. Go over the misses, then try again`, action: "See the report", go: () => onOpen(tests.find((t) => t.id === step.testId)!) }
          : step.what === "notes"
            ? { text: "Start with short notes of the chapters you need", action: "Make notes", go: () => openTab("notes") }
            : step.what === "test"
              ? { text: "Check what stuck with a short timed test", action: "Make a test", go: () => openTab("test") }
              : { text: "Turn what you know into flashcards that come back when due", action: "Make flashcards", go: () => openTab("cards") };
  const wide = useWide();
  // APP-4: "Ask" on selected notes text: into the Ask panel beside the notes, or its tab on narrower screens.
  const [asking, setAsking] = useState<{ text: string; n: number } | null>(null);
  const askAbout = (text: string) => {
    setAsking((a) => ({ text, n: (a?.n ?? 0) + 1 }));
    if (!wide) openTab("ask");
  };

  return (
    <div className="flex flex-col gap-6">
      <button type="button" onClick={onHome} className="min-h-11 self-start text-sm underline underline-offset-2">
        ← All study sets
      </button>
      <header className="flex items-start gap-4">
        <span aria-hidden="true" className={`grid size-12 shrink-0 place-items-center rounded-2xl ${TILE.amber}`}>
          <Icon name="book" size={24} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-semibold tracking-tight [overflow-wrap:anywhere]">{set.title}</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            {set.pages} pages · {set.sections.length} {set.sections.length === 1 ? "section" : "sections"} · {tests.length} {tests.length === 1 ? "test" : "tests"} · {decks.length}{" "}
            {decks.length === 1 ? "deck" : "decks"}
            {due ? ` · ${due} cards due today` : ""}
          </p>
        </div>
        <button type="button" onClick={() => void remove()} className="min-h-11 shrink-0 rounded-2xl px-2 text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400">
          Remove
        </button>
      </header>
      {stored === "loading" && !inMemory && <p role="status" className="text-sm text-zinc-600 dark:text-zinc-400">Opening your study set…</p>}

      <dl className="grid grid-cols-3 divide-x divide-zinc-200 rounded-3xl bg-white text-center ring-1 ring-zinc-200 dark:divide-zinc-800 dark:bg-zinc-900 dark:ring-zinc-800">
        {[
          ["Sections", String(set.sections.length)],
          ["Test average", average === null ? "none yet" : `${average}%`],
          ["Cards due", String(due)],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse px-2 py-3">
            <dt className="text-xs text-zinc-600 dark:text-zinc-400">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
      <section aria-labelledby="next-h" className="flex flex-col gap-3 rounded-3xl bg-sky-50 p-5 sm:flex-row sm:items-center dark:bg-sky-950/40">
        <div className="min-w-0 flex-1">
          <h3 id="next-h" className="text-sm font-semibold text-sky-900 dark:text-sky-200">
            Do this next
          </h3>
          <p className="mt-0.5 leading-6">{stepView.text}</p>
        </div>
        <button type="button" className={primaryButton} onClick={stepView.go}>
          {stepView.action}
        </button>
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
      <div className="min-w-0">
      <AppTabs
        id="set"
        label={`Study ${set.title}`}
        tabs={[
          {
            id: "notes",
            label: "Notes",
            content: (
              <>
                {notes.length > 0 && shownNotes && (
                  <>
                    {notes.length > 1 && (
                      <label className="flex flex-col gap-1 sm:max-w-xs">
                        <span className="text-sm font-medium">Your notes</span>
                        <select value={shownNotes.id} onChange={(e) => setOpenNotes(e.target.value)} className="min-h-11 rounded-2xl border border-zinc-300 bg-white px-3 text-base sm:text-sm dark:border-zinc-700 dark:bg-zinc-900">
                          {notes.map((n) => (
                            <option key={n.id} value={n.id}>
                              {n.depth === "summary" ? "Summary" : "Detailed"} · {n.createdOn}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                    <NotesView notes={shownNotes} onAsk={askAbout} />
                  </>
                )}
                <section aria-labelledby="new-notes-h" className="flex flex-col gap-4">
                  <h3 id="new-notes-h" className="text-lg font-semibold">
                    {notes.length ? "New notes" : "Notes from your file"}
                  </h3>
                  {book ? <SetForm book={book} access={access} mode="notes" onReady={onReady} onDeck={onDeck} onNotes={setOpenNotes} /> : needFile}
                </section>
              </>
            ),
          },
          {
            id: "test",
            label: "Tests",
            content: (
              <>
                {tests.length > 0 && (
                  <ul className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
                    {tests.map((t) => {
                      const r = t.result ? bookReport(t, t.result.answers, t.result.seconds) : null;
                      return (
                        <li key={t.id} className="flex flex-wrap items-center gap-3 py-3">
                          <p className="min-w-0 flex-1 text-sm">
                            <span className="block font-medium">
                              {t.retest ? "Retest · " : ""}
                              {t.questions.length} questions · {DIFFICULTY_LABEL[t.difficulty]}
                            </span>
                            <span className="text-zinc-600 dark:text-zinc-400">
                              {t.createdOn} · {t.minutes} min{r ? ` · scored ${r.percent}%` : " · not taken yet"}
                            </span>
                          </p>
                          <button type="button" className={secondaryButton} onClick={() => onOpen(t)} aria-label={`${r ? "See the report" : "Take the test"}: ${t.createdOn}, ${t.questions.length} questions`}>
                            {r ? "See the report" : "Take the test"}
                          </button>
                          <button type="button" className="min-h-11 rounded-2xl px-2 text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400" onClick={() => deleteBookTest(t.id)} aria-label={`Delete the test of ${t.createdOn}`}>
                            Delete
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <section aria-labelledby="new-test-h" className="flex flex-col gap-4">
                  <h3 id="new-test-h" className="text-lg font-semibold">
                    A new timed test
                  </h3>
                  {book ? <SetForm book={book} access={access} mode="test" onReady={onReady} onDeck={onDeck} /> : needFile}
                </section>
              </>
            ),
          },
          {
            id: "cards",
            label: "Flashcards",
            content: (
              <>
                {decks.length > 0 && (
                  <ul className="flex flex-col divide-y divide-zinc-200 dark:divide-zinc-800">
                    {decks.map((d) => {
                      const dueNow = dueCards(d.cards, d.schedule, today).length;
                      const next = nextDue(d.schedule);
                      return (
                        <li key={d.id} className="flex flex-wrap items-center gap-3 py-3">
                          <p className="min-w-0 flex-1 text-sm">
                            <span className="block font-medium">
                              {d.source === "missed" ? "Missed questions · " : ""}
                              {d.cards.length} cards
                            </span>
                            <span className="text-zinc-600 dark:text-zinc-400">
                              {d.createdOn} · {dueNow ? `${dueNow} due today` : next ? `next review ${next}` : "not studied yet"}
                            </span>
                          </p>
                          <button type="button" className={secondaryButton} onClick={() => onDeck(d.id)} aria-label={`Study the flashcards of ${d.createdOn}, ${d.cards.length} cards`}>
                            Study
                          </button>
                          <button type="button" className="min-h-11 rounded-2xl px-2 text-sm text-zinc-600 underline underline-offset-2 dark:text-zinc-400" onClick={() => deleteDeck(d.id)} aria-label={`Delete the flashcards of ${d.createdOn}`}>
                            Delete
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <section aria-labelledby="new-deck-h" className="flex flex-col gap-4">
                  <h3 id="new-deck-h" className="text-lg font-semibold">
                    New flashcards
                  </h3>
                  {book ? <SetForm book={book} access={access} mode="cards" onReady={onReady} onDeck={onDeck} /> : needFile}
                </section>
              </>
            ),
          },
          // APP-4: on a wide screen "Ask your notes" stays open beside the tabs instead of being one of them.
          ...(wide
            ? []
            : [
                {
                  id: "ask",
                  label: "Ask your notes",
                  content: book ? <AskNotes book={book} access={access} prefill={asking ?? undefined} /> : needFile || <span />,
                },
              ]),
        ]}
      />
      </div>
      {wide && (
        <aside aria-label="Ask your notes" className="self-start rounded-3xl bg-white p-4 ring-1 ring-zinc-200 xl:sticky xl:top-20 dark:bg-zinc-900 dark:ring-zinc-800">
          {book ? <AskNotes book={book} access={access} prefill={asking ?? undefined} /> : <p className="text-sm text-zinc-600 dark:text-zinc-400">Open your file again to ask questions about it.</p>}
        </aside>
      )}
      </div>
    </div>
  );
}

// ----------------------------------------------------------------- notes --

/** MB-15: notes as headed sections of short points, each with its page; the exact words from the file fold away. */
const MARK: Record<Highlight, string> = {
  emerald: "bg-emerald-100 dark:bg-emerald-950/60",
  amber: "bg-amber-100 dark:bg-amber-950/60",
  sky: "bg-sky-100 dark:bg-sky-950/60",
  rose: "bg-rose-100 dark:bg-rose-950/60",
};
const SWATCH: Record<Highlight, string> = { emerald: "bg-emerald-300", amber: "bg-amber-300", sky: "bg-sky-300", rose: "bg-rose-300" };

function NotesView({ notes, onAsk }: { notes: BookNotes; onAsk?: (text: string) => void }) {
  const marks = useHighlights(notes.id);
  // APP-4 (StudyFetch's selection menu, in our colours): select text in a point and a small black bar offers "Ask"
  // and four highlight colours. A highlight colours the whole point; it is kept on this device.
  const [menu, setMenu] = useState<{ x: number; y: number; text: string; point: string } | null>(null);
  const root = useRef<HTMLElement>(null);
  // Follows the browser's selection itself, so a long-press selection on a phone opens the bar as well as a mouse.
  useEffect(() => {
    let t = 0;
    const onChange = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => {
        const sel = window.getSelection();
        const text = sel?.toString().trim() ?? "";
        if (!sel || !text || sel.rangeCount === 0) return setMenu(null);
        const li = (sel.anchorNode instanceof Element ? sel.anchorNode : sel.anchorNode?.parentElement)?.closest<HTMLElement>("[data-point]");
        if (!li || !root.current?.contains(li)) return setMenu(null);
        const r = sel.getRangeAt(0).getBoundingClientRect();
        setMenu({ x: Math.min(Math.max(r.left + r.width / 2, 150), window.innerWidth - 150), y: Math.min(Math.max(r.top - 8, 64), window.innerHeight - 8), text, point: li.dataset.point! });
      }, 250);
    };
    document.addEventListener("selectionchange", onChange);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("selectionchange", onChange);
    };
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("scroll", close, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", close);
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);
  return (
    <article ref={root} aria-labelledby={`notes-${notes.id}`} className="rounded-3xl bg-white p-5 md:p-7 dark:bg-zinc-900">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 id={`notes-${notes.id}`} className="text-xl font-semibold">
          {notes.depth === "summary" ? "Summary notes" : "Detailed notes"}
        </h3>
        <span className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
          {notes.createdOn}
          <button type="button" onClick={() => deleteNotes(notes.id)} className="min-h-11 underline underline-offset-2" aria-label={`Delete the notes of ${notes.createdOn}`}>
            Delete
          </button>
        </span>
      </div>
      <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">Select any text to ask about it or highlight it.</p>
      <div className="lx-deal mt-4 flex flex-col gap-6">
        {notes.sections.map((sec, i) => (
          <section key={i} aria-label={sec.heading}>
            <h4 className="font-semibold text-brand-800 dark:text-brand-300">{sec.heading}</h4>
            <ul className="mt-2 flex flex-col gap-2">
              {sec.points.map((pt, j) => {
                const mark = marks[`${i}-${j}`];
                return (
                  <li key={j} data-point={`${i}-${j}`} className={`-mx-2 rounded-2xl px-2 leading-7 ${mark ? MARK[mark] : ""}`}>
                    {mark && <span className="sr-only">Highlighted: </span>}
                    {pt.term && <span className="font-semibold">{pt.term}: </span>}
                    {pt.text}{" "}
                    <details className="group inline">
                      <summary className="inline cursor-pointer list-none rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-900 dark:bg-amber-950/70 dark:text-amber-200 [&::-webkit-details-marker]:hidden">
                        page {pt.page}
                      </summary>
                      <span className="mt-1 block border-l-2 border-zinc-300 pl-3 text-sm text-zinc-700 italic dark:border-zinc-700 dark:text-zinc-300">
                        “{pt.quote}” ({pt.section})
                      </span>
                    </details>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
      {menu && (
        <div
          role="toolbar"
          aria-label="Selected text"
          style={{ left: menu.x, top: menu.y }}
          className="fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full bg-zinc-900 p-1 text-white shadow-lg dark:bg-white dark:text-zinc-900"
          onMouseDown={(e) => e.preventDefault() /* keep the selection while a button is pressed */}
        >
          {onAsk && (
            <button
              type="button"
              onClick={() => {
                onAsk(menu.text);
                setMenu(null);
              }}
              className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-white/10 dark:hover:bg-black/10"
            >
              <Icon name="chat" size={16} /> Ask
            </button>
          )}
          <span aria-hidden="true" className="mx-1 h-6 w-px bg-white/20 dark:bg-black/20" />
          {HIGHLIGHTS.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={marks[menu.point] === c}
              onClick={() => {
                setHighlight(notes.id, menu.point, marks[menu.point] === c ? null : c);
                setMenu(null);
                window.getSelection()?.removeAllRanges();
              }}
              className="grid size-11 place-items-center rounded-full hover:bg-white/10 dark:hover:bg-black/10"
            >
              <span aria-hidden="true" className={`h-6 w-4 rounded-full ${SWATCH[c]} ${marks[menu.point] === c ? "ring-2 ring-white dark:ring-zinc-900" : ""}`} />
              <span className="sr-only">
                {marks[menu.point] === c ? "Remove the highlight" : `Highlight in ${c}`}
              </span>
            </button>
          ))}
        </div>
      )}
    </article>
  );
}

// ------------------------------------------------------------------ test --

function TakeTest({ test, onDone }: { test: BookTest; onDone: () => void }) {
  const [answers, setAnswers] = useState<(number | null)[]>(() => test.questions.map(() => null));
  // MB-17: how sure the learner is of each answer; optional.
  const [sure, setSure] = useState<(boolean | null)[]>(() => test.questions.map(() => null));
  const [i, setI] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [confirm, setConfirm] = useState(false);
  const finished = useRef(false);
  const limit = test.minutes * 60;
  const used = Math.min(limit, Math.floor((now - startedAt) / 1000));
  const left = limit - used;
  const q = test.questions[i];
  const unanswered = answers.filter((a) => a === null).length;

  const finish = (final = answers) => {
    if (finished.current) return;
    finished.current = true;
    finishBookTest(test.id, { answers: final, seconds: Math.min(limit, Math.floor((Date.now() - startedAt) / 1000)), finishedOn: todayInIST(), sure });
    onDone();
  };

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left <= 0) finish();
  });
  // APP-2: A to D pick an answer; once answered, 1 says "Sure" and 2 "Not sure" (StudyFetch's keyboard flow).
  const setSureTo = (v: boolean) => setSure((x) => x.map((y, j) => (j === i ? (y === v ? null : v) : y)));
  useShortcut((key) => {
    const k = "abcd".indexOf(key.toLowerCase());
    if (k >= 0 && k < q.options.length) {
      setAnswers((a) => a.map((x, j) => (j === i ? k : x)));
      return true;
    }
    if (answers[i] !== null && (key === "1" || key === "2")) {
      setSureTo(key === "1");
      return true;
    }
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="sticky top-16 md:top-[4.25rem] z-10 -mx-4 flex items-center justify-between gap-3 border-b border-zinc-200 bg-white px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950/90">
        <p className="text-sm font-medium">
          Question {i + 1} of {test.questions.length}
        </p>
        <p role="timer" aria-label="Time left" className={`font-mono text-lg font-semibold tabular-nums ${left <= 60 ? "text-rose-700 dark:text-rose-400" : ""}`}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </p>
      </div>
      {left === 60 && (
        <p role="status" className="sr-only">
          One minute left.
        </p>
      )}

      <fieldset className="flex flex-col gap-3">
        <legend className="text-xl leading-snug font-semibold">
          <span className="mb-1 block text-sm font-normal text-teal-800 dark:text-teal-300">{q.section}</span>
          {q.question}
        </legend>
        {q.options.map((o, k) => (
          <label
            key={k}
            className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl border px-3 py-2.5 transition-colors duration-150 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-700 ${answers[i] === k ? "border-brand-700 bg-brand-50 dark:border-brand-300 dark:bg-brand-950/50" : "border-zinc-200 bg-white hover:border-zinc-400 hover:bg-[var(--hero)] dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-white/5"}`}
          >
            <span className="relative grid size-8 shrink-0">
              <input type="radio" name={`q-${q.id}`} checked={answers[i] === k} onChange={() => setAnswers((a) => a.map((x, j) => (j === i ? k : x)))} aria-keyshortcuts={"ABCD"[k]} className="peer absolute inset-0 size-8 cursor-pointer appearance-none rounded-full" />
              <span aria-hidden="true" className="pointer-events-none grid size-8 place-items-center rounded-full bg-zinc-100 font-mono text-sm font-semibold text-zinc-700 peer-checked:bg-brand-700 peer-checked:text-white dark:bg-zinc-800 dark:text-zinc-200 dark:peer-checked:bg-brand-300 dark:peer-checked:text-brand-950">
                {"ABCD"[k]}
              </span>
            </span>
            <span className="min-w-0 flex-1">{o}</span>
          </label>
        ))}
      </fieldset>
      {answers[i] !== null && (
        <div role="group" aria-label="How sure are you?" className="flex flex-col gap-2 text-sm">
          <span className="text-zinc-600 dark:text-zinc-400">How sure are you?</span>
          {/* APP-2: two coloured tiles, as StudyFetch's confidence row, in our colours: emerald for sure, amber for not. */}
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                [true, "Sure", "1", "bg-emerald-50 aria-pressed:bg-emerald-100 aria-pressed:ring-emerald-700 dark:bg-emerald-950/40 dark:aria-pressed:ring-emerald-400"],
                [false, "Not sure", "2", "bg-amber-50 aria-pressed:bg-amber-100 aria-pressed:ring-amber-700 dark:bg-amber-950/40 dark:aria-pressed:ring-amber-400"],
              ] as const
            ).map(([v, label, key, tone]) => (
              <button
                key={label}
                type="button"
                aria-pressed={sure[i] === v}
                aria-keyshortcuts={key}
                onClick={() => setSureTo(v)}
                className={`flex min-h-12 items-center justify-between gap-2 rounded-2xl px-4 font-medium ring-1 ring-transparent aria-pressed:ring-2 ${tone}`}
              >
                {label} <kbd aria-hidden="true" className="xp-key">{key}</kbd>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondaryButton} disabled={i === 0} onClick={() => setI(i - 1)}>
          Previous
        </button>
        {i < test.questions.length - 1 ? (
          <button type="button" className={primaryButton} onClick={() => setI(i + 1)}>
            Next question
          </button>
        ) : (
          <button type="button" className={primaryButton} onClick={() => (unanswered ? setConfirm(true) : finish())}>
            Finish the test
          </button>
        )}
      </div>

      <nav aria-label="Questions" className="flex flex-wrap gap-1.5">
        {test.questions.map((x, k) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setI(k)}
            aria-label={`Question ${k + 1}, ${answers[k] === null ? "not answered" : "answered"}`}
            aria-current={k === i ? "step" : undefined}
            className={`grid size-10 place-items-center rounded-2xl border text-sm font-medium ${k === i ? "border-zinc-900 dark:border-white" : "border-zinc-300 dark:border-zinc-700"} ${answers[k] !== null ? "bg-teal-700 text-white" : ""}`}
          >
            {k + 1}
          </button>
        ))}
      </nav>

      <div className="flex flex-col gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
        {confirm ? (
          <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-800 dark:bg-amber-950/40">
            <p>
              {unanswered} {unanswered === 1 ? "question is" : "questions are"} not answered yet. Finish anyway?
            </p>
            <div className="mt-3 flex gap-2">
              <button type="button" className={primaryButton} onClick={() => finish()}>
                Yes, finish
              </button>
              <button type="button" className={secondaryButton} onClick={() => setConfirm(false)}>
                Keep going
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="self-start text-sm underline underline-offset-2" onClick={() => (unanswered ? setConfirm(true) : finish())}>
            Finish early and see my report
          </button>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- report --

function Report({ test, onRetake, onHome, onDeck, children }: { test: BookTest; onRetake: () => void; onHome: () => void; onDeck: (id: string) => void; children?: React.ReactNode }) {
  const result = test.result!;
  const r = bookReport(test, result.answers, result.seconds);
  const missed = missedAsCards(test, result.answers, result.sure);
  const conf = confidenceSummary(test, result.answers, result.sure);
  const [savedDeck, setSavedDeck] = useState<string | null>(null);
  const [pdf, setPdf] = useState<"idle" | "busy" | "error">("idle");
  const tone = r.percent >= 80 ? "bg-emerald-600" : r.percent >= 60 ? "bg-amber-500" : "bg-rose-600";

  const download = async () => {
    setPdf("busy");
    try {
      const { downloadReportPdf } = await import("@/lib/book/pdf-report");
      await downloadReportPdf(test, r);
      setPdf("idle");
    } catch {
      setPdf("error");
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="score-h" className="rounded-2xl bg-zinc-100 p-5 md:p-6 dark:bg-zinc-900">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {test.book} · {DIFFICULTY_LABEL[test.difficulty]}
        </p>
        <h2 id="score-h" className="mt-1 text-3xl font-semibold">
          {r.right} of {r.total} right ({r.percent}%)
        </h2>
        <div role="meter" aria-label="Score" aria-valuemin={0} aria-valuemax={100} aria-valuenow={r.percent} className="mt-3 h-3 overflow-hidden rounded-full bg-zinc-300 dark:bg-zinc-700">
          <div className={`h-full rounded-full ${tone}`} style={{ width: `${r.percent}%` }} />
        </div>
        <p className="mt-3 leading-7">{r.verdict}</p>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          Answered {r.answered} of {r.total} in {formatSeconds(r.seconds)} of {test.minutes} minutes.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={primaryButton} onClick={() => void download()} disabled={pdf === "busy"}>
            <Icon name="book" size={18} /> {pdf === "busy" ? "Making the PDF…" : "Download the report (PDF)"}
          </button>
          <button type="button" className={secondaryButton} onClick={onRetake}>
            Take it again
          </button>
          <button type="button" className={secondaryButton} onClick={onHome}>
            New test
          </button>
        </div>
        {pdf === "error" && (
          <p role="alert" className="mt-2 text-sm text-rose-800 dark:text-rose-300">
            The PDF could not be made. Use your browser&apos;s Print and choose &ldquo;Save as PDF&rdquo; instead.
          </p>
        )}
      </section>

      {/* MB-17: what the learner's confidence says, when they gave it. */}
      {conf.rated > 0 && (conf.sureWrong.length > 0 || conf.unsureRight.length > 0) && (
        <section aria-labelledby="sure-h" className="flex flex-col gap-3 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <h3 id="sure-h" className="text-lg font-semibold">
            How sure you were
          </h3>
          {conf.sureWrong.length > 0 && (
            <div>
              <p className="font-medium text-rose-800 dark:text-rose-300">
                {conf.sureWrong.length} wrong while you were sure. Reread these first: a confident mistake is the one an exam catches.
              </p>
              <ul className="mt-1 list-disc pl-5 text-sm leading-6">
                {conf.sureWrong.map((k) => (
                  <li key={k}>
                    {test.questions[k].question} <span className="text-zinc-600 dark:text-zinc-400">(page {test.questions[k].page})</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {conf.unsureRight.length > 0 && (
            <div>
              <p className="font-medium text-amber-900 dark:text-amber-200">
                {conf.unsureRight.length} right but not sure. They come back with your review cards until you are sure.
              </p>
              <ul className="mt-1 list-disc pl-5 text-sm leading-6">
                {conf.unsureRight.map((k) => (
                  <li key={k}>{test.questions[k].question}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {missed.length > 0 && (
        <div className="flex flex-col gap-4">
          {children}
          <section aria-labelledby="missed-h" className="flex flex-wrap items-center gap-3 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
            <div className="min-w-0 flex-1">
              <h3 id="missed-h" className="text-lg font-semibold">
                {conf.unsureRight.length ? `Keep the ${missed.length} you missed or were not sure of coming back` : `Keep the ${missed.length} you missed coming back`}
              </h3>
              <p className="mt-1 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
                Turn them into review cards with the right answer and the quote from your file. They come back tomorrow, then less often as you get them right. No AI needed.
              </p>
            </div>
            {savedDeck ? (
              <button type="button" className={secondaryButton} onClick={() => onDeck(savedDeck)}>
                Review them now
              </button>
            ) : (
              <button
                type="button"
                className={secondaryButton}
                onClick={() => setSavedDeck(addDeck({ createdOn: todayInIST(), book: test.book, cards: missed, source: "missed" }))}
              >
                Add to my review cards
              </button>
            )}
          </section>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <section aria-labelledby="strong-h" className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
          <h3 id="strong-h" className="flex items-center gap-2 text-lg font-semibold text-emerald-900 dark:text-emerald-200">
            <Icon name="trophy" size={18} /> Where you are strong
          </h3>
          {r.strong.length ? (
            <ul className="mt-2 flex flex-col gap-1">
              {r.strong.map((t) => (
                <li key={t.section}>
                  <span className="font-medium">{t.section}</span>: {t.right} of {t.total} right
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">No section scored 80% or more yet. Keep going.</p>
          )}
        </section>
        <section aria-labelledby="focus-h" className="rounded-2xl border border-rose-200 bg-rose-50 p-5 dark:border-rose-900 dark:bg-rose-950/30">
          <h3 id="focus-h" className="flex items-center gap-2 text-lg font-semibold text-rose-900 dark:text-rose-200">
            <Icon name="target" size={18} /> Focus on these next
          </h3>
          {r.focus.length ? (
            <ul className="mt-2 flex flex-col gap-1">
              {r.focus.map((t) => (
                <li key={t.section}>
                  <span className="font-medium">{t.section}</span>: {t.right} of {t.total} right. Reread {pageList(t.pages)}.
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2">No section scored under 60%. Well done.</p>
          )}
        </section>
      </div>

      <section aria-labelledby="sections-h">
        <h3 id="sections-h" className="text-lg font-semibold">
          Section by section
        </h3>
        <ul className="mt-3 flex flex-col gap-3">
          {r.topics.map((t) => (
            <li key={t.section}>
              <div className="flex justify-between gap-3 text-sm">
                <span className="min-w-0 font-medium">{t.section}</span>
                <span className="shrink-0">
                  {t.right} of {t.total}
                </span>
              </div>
              <div role="meter" aria-label={`${t.section} score`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={t.percent} className="mt-1 h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div className={`h-full rounded-full ${t.percent >= 80 ? "bg-emerald-600" : t.percent >= 60 ? "bg-amber-500" : "bg-rose-600"}`} style={{ width: `${t.percent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="review-h">
        <h3 id="review-h" className="text-lg font-semibold">
          Every question, with the answer from your book
        </h3>
        <ol className="mt-3 flex flex-col gap-4">
          {test.questions.map((q, k) => {
            const mine = result.answers[k];
            const ok = mine === q.answer;
            return (
              <li key={q.id} className={`rounded-2xl border p-4 ${ok ? "border-emerald-300 dark:border-emerald-800" : "border-rose-300 dark:border-rose-800"}`}>
                <p className={`text-sm font-semibold ${ok ? "text-emerald-800 dark:text-emerald-300" : "text-rose-800 dark:text-rose-300"}`}>
                  {k + 1}. {ok ? "Right" : mine === null ? "Not answered" : "Not quite"}
                </p>
                <p className="mt-1 font-medium">{q.question}</p>
                {!ok && mine !== null && <p className="mt-2 text-sm">Your answer: {q.options[mine]}</p>}
                <p className="mt-1 text-sm">
                  <span className="font-semibold">Correct answer:</span> {q.options[q.answer]}
                </p>
                <p className="mt-2 text-sm leading-6 text-zinc-700 dark:text-zinc-300">{q.explanation}</p>
                <figure className="mt-3 rounded-2xl border-l-4 border-teal-600 bg-teal-50 p-3 dark:bg-teal-950/30">
                  <blockquote className="text-sm leading-6 italic">“{q.quote}”</blockquote>
                  <figcaption className="mt-1 text-xs font-medium text-teal-900 dark:text-teal-200">
                    From your book: {q.section}, page {q.page}
                  </figcaption>
                </figure>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

// ------------------------------------------------------------- flashcards --

/** MB-5: study a deck card by card: flip, then say whether you knew it. "Again" cards come first next time. */
function StudyDeck({ deck, onHome }: { deck: BookDeck; onHome: () => void }) {
  const today = todayInIST();
  const [order, setOrder] = useState(() => dueCards(deck.cards, deck.schedule, today));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [knew, setKnew] = useState(0);
  const card = order[i];
  const mcq = card?.kind === "mcq" && card.options && card.answer !== undefined;

  const mark = (m: "knew" | "again") => {
    markCard(deck.id, card.id, m, today);
    if (m === "knew") setKnew((k) => k + 1);
    setFlipped(false);
    setPicked(null);
    setI(i + 1);
    requestAnimationFrame(() => document.getElementById("deck-card")?.focus());
  };

  // APP-2: Space flips a card; 1 says "Again" and 2 "I knew it" once it is turned. Multiple choice is answered by
  // picking, so Space does nothing there until it is answered.
  useShortcut((key) => {
    if (!card || i >= order.length) return;
    if (key === " " && !flipped && !mcq) {
      setFlipped(true);
      return true;
    }
    if (flipped && (key === "1" || key === "2")) {
      mark(key === "1" ? "again" : "knew");
      return true;
    }
  });

  const download = () => {
    const url = URL.createObjectURL(new Blob([deckCsv(deck)], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `${deck.book.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "flashcards"}-flashcards.csv` });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onHome} className="text-sm underline underline-offset-2">
          ← All my tests and cards
        </button>
        <button type="button" onClick={download} className={secondaryButton}>
          Download the cards (CSV)
        </button>
      </div>
      <h2 className="text-xl font-semibold">
        {deck.source === "missed" ? "Missed questions: " : ""}
        {deck.book}
      </h2>
      {order.length === 0 ? (
        <div role="status" className="rounded-2xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-2xl font-semibold">Nothing due today</p>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">{nextDue(deck.schedule) ? `The next cards come back on ${nextDue(deck.schedule)}.` : "All caught up."}</p>
          <button
            type="button"
            className={`${secondaryButton} mt-4`}
            onClick={() => {
              setOrder(deck.cards);
              setI(0);
            }}
          >
            Go through all {deck.cards.length} anyway
          </button>
        </div>
      ) : i >= order.length ? (
        <div role="status" className="rounded-2xl border border-zinc-200 bg-white p-6 text-center dark:border-zinc-800 dark:bg-zinc-900">
          <p className="text-2xl font-semibold">
            You knew {knew} of {order.length}
          </p>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            Cards you marked &ldquo;Again&rdquo; come back tomorrow. The ones you knew come back later, a little further apart each time.
          </p>
          <button type="button" className={`${primaryButton} mt-4`} onClick={onHome}>
            Done for today
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-zinc-600 dark:text-zinc-400">
              Card {i + 1} of {order.length}
            </span>
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800" aria-hidden="true">
              <span className="block h-full rounded-full bg-brand-700 transition-[width] duration-300" style={{ width: `${Math.round((i / order.length) * 100)}%` }} />
            </span>
          </div>
          <div className="relative pb-3">
            <span aria-hidden="true" className="absolute inset-x-6 bottom-0 h-full rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            <span aria-hidden="true" className="absolute inset-x-3 bottom-1.5 h-full rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900" />
            <article
              key={`${card.id}-${flipped ? "back" : "front"}`}
              id="deck-card"
              tabIndex={-1}
              aria-label={`Card ${i + 1}`}
              className="card-flip relative flex min-h-72 flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-6 outline-none md:p-8 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <p className="flex items-center justify-between gap-3 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                <span>{flipped ? "Answer" : "Question"}</span>
                <span className="min-w-0 truncate normal-case">
                  {card.section}, page {card.page}
                </span>
              </p>
              <p className={`leading-snug font-semibold ${flipped || mcq ? "text-lg text-zinc-600 dark:text-zinc-300" : "my-auto py-6 text-center text-2xl"}`}>
                {card.kind === "cloze"
                  ? card.front.split("_____").map((part, k, all) => (
                      <span key={k}>
                        {part}
                        {k < all.length - 1 && (
                          <span className="mx-1 inline-block min-w-20 border-b-2 border-brand-700 align-baseline dark:border-brand-300">
                            <span className="sr-only">blank</span>
                          </span>
                        )}
                      </span>
                    ))
                  : card.front}
              </p>
              {/* MB-16: a multiple-choice card is answered by picking, which turns it over. */}
              {mcq && (
                <ul className="lx-deal flex flex-col gap-2">
                  {card.options!.map((o, k) => {
                    const right = k === card.answer;
                    const tone = picked === null ? "border-zinc-300 hover:border-brand-400 dark:border-zinc-700" : right ? "border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40" : k === picked ? "border-rose-600 bg-rose-50 dark:bg-rose-950/40" : "border-zinc-200 opacity-70 dark:border-zinc-800";
                    return (
                      <li key={k}>
                        <button
                          type="button"
                          disabled={picked !== null}
                          aria-pressed={picked === k}
                          onClick={() => {
                            setPicked(k);
                            setFlipped(true);
                          }}
                          className={`flex min-h-12 w-full items-center gap-3 rounded-2xl border px-4 text-left ${tone}`}
                        >
                          <span className="font-semibold">{"ABCD"[k]}</span> {o}
                          {picked !== null && right && <span className="ml-auto text-sm font-medium text-emerald-800 dark:text-emerald-300">Right answer</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              {flipped ? (
                <>
                  <p className="text-lg leading-8">{card.back}</p>
                  <figure className="mt-auto border-l-2 border-zinc-300 pl-3 dark:border-zinc-700">
                    <blockquote className="text-sm leading-6 text-zinc-600 italic dark:text-zinc-400">&ldquo;{card.quote}&rdquo;</blockquote>
                    <figcaption className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">From your file: {card.section}, page {card.page}</figcaption>
                  </figure>
                </>
              ) : mcq ? null : (
                <div className="mt-auto flex justify-center">
                  <button type="button" className={primaryButton} aria-keyshortcuts="Space" onClick={() => setFlipped(true)}>
                    Flip the card <kbd aria-hidden="true" className="xp-key">Space</kbd>
                  </button>
                </div>
              )}
            </article>
          </div>
          {flipped && (
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-2 font-medium">Did you know it?</legend>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={secondaryButton} aria-keyshortcuts="1" onClick={() => mark("again")}>
                  Again <kbd aria-hidden="true" className="xp-key">1</kbd>
                </button>
                <button type="button" className={primaryButton} aria-keyshortcuts="2" onClick={() => mark("knew")}>
                  I knew it <kbd aria-hidden="true" className="xp-key">2</kbd>
                </button>
              </div>
            </fieldset>
          )}
        </>
      )}
    </div>
  );
}
