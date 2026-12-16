"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/art/icons";
import { useAiChat, type ChatTurn } from "./ai-chat";
import { AiText } from "./ai-text";

/**
 * AT-1 (2026-12-16, owner: "doesn't feel like a chatbot experience ... not a premium chat like Claude or ChatGPT"):
 * the AI tutor as a full-page chat. An open landing with suggestions while empty; then one centred column where the
 * learner's messages sit in soft bubbles on the right and answers read as plain text with a copy button; and a
 * composer that stays at the foot of the screen and grows as you type. Same endpoint and rules as AiChat (nothing saved).
 */
export function ChatPage({
  endpoint,
  extra,
  heading,
  starters,
  placeholder,
  initialDraft = "",
  tools,
  footnote,
}: {
  endpoint: string;
  extra: Record<string, unknown>;
  heading: string;
  starters: string[];
  placeholder: string;
  initialDraft?: string;
  /** Small controls inside the composer, under the text (for example the language picker). */
  tools?: ReactNode;
  footnote?: ReactNode;
}) {
  const { turns, draft, setDraft, busy, error, followUps, send, reset } = useAiChat({ endpoint, extra, starters, initialDraft });
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const empty = turns.length === 0;

  // Keep the newest message in view; the page itself scrolls, as in a chat app.
  useEffect(() => {
    if (empty && !busy) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    end.current?.scrollIntoView({ block: "end", behavior: still ? "auto" : "smooth" });
  }, [turns, busy, empty]);

  // The box grows with the text, up to about eight lines.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 224)}px`;
  }, [draft]);

  const submit = (text: string) => {
    void send(text);
    box.current?.focus();
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-9rem)] w-full max-w-3xl flex-col">
      {empty ? (
        <div className="flex flex-1 flex-col items-center justify-center px-1 py-10 text-center">
          <span aria-hidden="true" className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200">
            <Icon name="sparkles" size={22} />
          </span>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance md:text-3xl">{heading}</h2>
          <ul aria-label="Suggested questions" className="mt-8 grid w-full gap-2 text-left sm:grid-cols-2">
            {starters.map((s) => (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => submit(s)}
                  className="flex h-full min-h-12 w-full items-center rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm leading-6 text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  {s}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex-1 pt-4 pb-6">
          <div className="mb-4 flex justify-end">
            <button type="button" onClick={reset} disabled={busy} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-800">
              <span aria-hidden="true" className="text-base leading-none">+</span> New chat
            </button>
          </div>
          <ol className="flex flex-col gap-8" aria-live="polite">
            {turns.map((t, i) => (
              <li key={i}>
                <Message turn={t} />
                {/* The suggested next questions sit under the latest answer. */}
                {i === turns.length - 1 && t.role === "assistant" && !busy && followUps.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2 pl-10" aria-label="Suggested questions">
                    {followUps.map((f) => (
                      <button key={f} type="button" onClick={() => submit(f)} className="min-h-11 rounded-full border border-zinc-200 bg-white px-3.5 py-2 text-left text-sm text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800">
                        {f}
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
            {busy && (
              <li className="flex items-center gap-3" role="status">
                <Avatar />
                <span aria-hidden="true" className="flex gap-1">
                  {[0, 1, 2].map((k) => (
                    <span key={k} className="size-1.5 rounded-full bg-zinc-400 motion-safe:animate-bounce" style={{ animationDelay: `${k * 150}ms` }} />
                  ))}
                </span>
                <span className="sr-only">Writing an answer</span>
              </li>
            )}
          </ol>
          <div ref={end} />
        </div>
      )}

      {/* The composer stays at the foot of the screen. */}
      <div className="sticky bottom-0 z-10 -mx-4 bg-gradient-to-t from-[var(--background)] from-70% to-transparent px-4 pt-6 pb-[max(1rem,env(safe-area-inset-bottom))]">
        {error && (
          <p role="alert" className="mb-2 rounded-2xl bg-rose-50 p-3 text-sm text-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
            {error}
          </p>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
          className="rounded-3xl border border-zinc-200 bg-white shadow-sm focus-within:border-zinc-300 focus-within:shadow-md dark:border-zinc-800 dark:bg-zinc-900 dark:focus-within:border-zinc-700"
        >
          <label htmlFor={inputId} className="sr-only">
            Your message
          </label>
          <textarea
            id={inputId}
            ref={box}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                submit(draft);
              }
            }}
            rows={1}
            maxLength={1500}
            placeholder={placeholder}
            className="block max-h-56 w-full resize-none bg-transparent px-4 pt-4 pb-2 text-base leading-7 outline-none placeholder:text-zinc-500"
          />
          <div className="flex items-center justify-between gap-3 px-3 pb-3">
            <div className="min-w-0">{tools}</div>
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-700 text-white transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 disabled:bg-zinc-300 disabled:text-zinc-500 dark:bg-brand-300 dark:text-brand-950 dark:disabled:bg-zinc-700 dark:disabled:text-zinc-400"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
              <span className="sr-only">Send</span>
            </button>
          </div>
        </form>
        {footnote && <div className="mt-2 text-center text-xs leading-5 text-zinc-600 dark:text-zinc-400">{footnote}</div>}
      </div>
    </div>
  );
}

function Avatar() {
  return (
    <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-800 dark:bg-brand-950 dark:text-brand-200">
      <Icon name="sparkles" size={14} />
    </span>
  );
}

function Message({ turn }: { turn: ChatTurn }) {
  if (turn.role === "user")
    return (
      <div className="flex justify-end">
        <p className="sr-only">You said:</p>
        <p className="max-w-[85%] rounded-3xl bg-zinc-100 px-4 py-2.5 leading-7 whitespace-pre-wrap text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">{turn.text}</p>
      </div>
    );
  return (
    <div className="flex gap-3">
      <Avatar />
      <div className="min-w-0 flex-1">
        <p className="sr-only">Tutor said:</p>
        <AiText text={turn.text} className="xp-blocks leading-7 text-zinc-900 dark:text-zinc-100" />
        {turn.lessons && turn.lessons.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2">
            {turn.lessons.map((l) => (
              <li key={l.id}>
                <Link href={`/stop/${l.id}`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-50 px-3 text-sm font-medium text-brand-900 hover:bg-brand-100 dark:bg-brand-950 dark:text-brand-100">
                  <Icon name="book" size={14} /> {l.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Copy text={turn.text} />
      </div>
    </div>
  );
}

function Copy({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="mt-2 -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {done ? <path d="M5 12l5 5L20 7" /> : <path d="M9 9h10v10H9z M5 15V5h10" />}
      </svg>
      {done ? "Copied" : "Copy"}
    </button>
  );
}
