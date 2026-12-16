"use client";

import { useId, useSyncExternalStore } from "react";
import { read, serverSnapshot, subscribe, write } from "@/lib/browser/storage";
import { isLanguageId, LANGUAGES, type LanguageId } from "@/lib/ai/languages";

const KEY = "xplaind.tutor-language.v1";
const raw = () => read(KEY);

/** IL-1: the learner's chosen tutor language, kept on this device. */
export function useTutorLanguage(): LanguageId {
  const v = useSyncExternalStore(subscribe, raw, serverSnapshot);
  return isLanguageId(v) ? v : "en";
}

export function LanguagePicker({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const id = useId();
  const language = useTutorLanguage();
  return (
    <div className={`flex flex-wrap items-center gap-2 text-sm ${className}`}>
      {/* AT-1: inside the chat composer the picker is a small pill; its label stays for screen readers. */}
      <label htmlFor={id} className={compact ? "sr-only" : "font-medium"}>
        Explain in
      </label>
      <select
        id={id}
        value={language}
        onChange={(e) => write(KEY, e.target.value === "en" ? null : e.target.value)}
        className={
          compact
            ? "h-11 max-w-[12rem] cursor-pointer rounded-full border border-zinc-200 bg-zinc-50 pr-8 pl-3 text-sm text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
            : "min-h-11 rounded-2xl border border-zinc-300 bg-white px-3 dark:border-zinc-700 dark:bg-zinc-950"
        }
      >
        {LANGUAGES.map((l) => (
          <option key={l.id} value={l.id} lang={l.id === "hinglish" ? "en" : l.id}>
            {l.id === "en" || l.id === "hinglish" ? l.name : `${l.native} (${l.name})`}
          </option>
        ))}
      </select>
    </div>
  );
}
