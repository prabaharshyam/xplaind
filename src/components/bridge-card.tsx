"use client";

// BC-1 (2026-12-28, site audit): the three steps from "I get it" to "I can say it in an interview", the same on every
// lesson and every interview question. Understand it (in the learner's language where we have one), say it in English
// (read aloud by the browser's own voice, so it costs nothing and nothing leaves the device), and the follow-up trap.
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/art/icons";
import { speak, stopSpeaking, useSpeechOutSupported } from "@/components/interview/speech";
import { choice, muted, secondaryButtonSm, textLink } from "@/components/ui";
import { spokenSeconds } from "@/lib/text";

export type Understand = { id: string; label: string; htmlLang: string; text: string; /** The follow-up's answer in this language, beside the English one. */ trapAnswer?: string };

const step = "font-mono text-sm text-brand-800 lowercase dark:text-brand-300";

export function BridgeCard({
  id,
  understand,
  lang = "en",
  say,
  trap,
  trapAnswer,
  practiceHref,
  className = "",
}: {
  id: string;
  /** The idea in plain words, in each language we have; English is always there. */
  understand: Understand[];
  lang?: string;
  /** The answer to say out loud, in English. */
  say: string;
  trap: string;
  trapAnswer?: string;
  practiceHref: string;
  className?: string;
}) {
  const [current, setCurrent] = useState(understand.some((u) => u.id === lang) ? lang : understand[0].id);
  const [playing, setPlaying] = useState(false);
  const canSpeak = useSpeechOutSupported();
  useEffect(() => () => stopSpeaking(), []);
  const now = understand.find((u) => u.id === current) ?? understand[0];

  const toggle = () => {
    if (playing) {
      stopSpeaking();
      setPlaying(false);
    } else setPlaying(speak(say, () => setPlaying(false)));
  };

  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`scroll-mt-24 ${className}`} lang="en">
      <h2 id={`${id}-h`} className="text-xl font-semibold">
        From understanding it to saying it
      </h2>
      <ol className="mt-4 divide-y divide-zinc-200 rounded-2xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
        <li className="p-4 sm:p-5">
          <h3 className={step}>1. Understand it</h3>
          {understand.length > 1 && (
            <div role="group" aria-label="Language of the explanation" className="mt-3 flex flex-wrap gap-2">
              {understand.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  lang={u.htmlLang}
                  aria-pressed={u.id === now.id}
                  onClick={() => setCurrent(u.id)}
                  className={`min-h-11 rounded-full px-4 text-sm font-medium ${choice(u.id === now.id)}`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          )}
          <p lang={now.htmlLang} className="mt-2 text-lg leading-8">
            {now.text}
          </p>
        </li>
        <li className="p-4 sm:p-5">
          <h3 className={step}>2. Say it in an interview</h3>
          <blockquote className="mt-2 text-lg leading-8">{say}</blockquote>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {canSpeak && (
              <button type="button" onClick={toggle} className={secondaryButtonSm}>
                {!playing && <Icon name="play" size={16} />} {playing ? "Stop" : "Hear it"}
              </button>
            )}
            <span className={`text-sm ${muted}`}>about {spokenSeconds(say)} seconds out loud</span>
          </div>
        </li>
        <li className="p-4 sm:p-5">
          <h3 className={step}>3. The follow-up trap</h3>
          <p className="mt-2 text-lg leading-8 font-medium">{trap}</p>
          {trapAnswer && (
            <details className="group mt-1">
              <summary className={`inline-flex min-h-11 cursor-pointer items-center font-medium ${textLink}`}>How to answer it</summary>
              <p className="leading-7">{trapAnswer}</p>
              {now.trapAnswer && (
                <p lang={now.htmlLang} className={`mt-2 leading-7 ${muted}`}>
                  {now.trapAnswer}
                </p>
              )}
            </details>
          )}
          <p className="mt-2">
            <Link href={practiceHref} className={textLink}>
              Say it out loud and get it scored
            </Link>
          </p>
        </li>
      </ol>
    </section>
  );
}
