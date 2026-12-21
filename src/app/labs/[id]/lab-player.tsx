"use client";

// EX-3: a lab, run in the learner's browser with Pyodide: their code runs between the lab's setup and its
// metric, and the score wins 0 to 3 stars against the targets. Code and stars stay on the device.
import { useEffect, useRef, useState } from "react";
import type { Lab } from "@/lib/content/schema";
import { labProgram, labStars, parseScore, visibleOutput } from "@/lib/practice/lab";
import { runPython } from "@/lib/playground/python";
import { saveStars, useStars } from "@/lib/browser/practice-stars";
import { read, write } from "@/lib/browser/storage";
import { starKey } from "@/lib/practice/stars";
import { Prose, Stars } from "@/components/practice/prose";
import { PracticeReview } from "@/components/practice/practice-review";
import { card, muted, primaryButton, secondaryButton } from "@/components/ui";

const codeKey = (id: string) => `xplaind.lab.${id}.v1`;

export function LabPlayer({ lab, aiOn }: { lab: Lab; aiOn: boolean }) {
  const [code, setCode] = useState(lab.starter);
  const [output, setOutput] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [hints, setHints] = useState(0);
  const [running, setRunning] = useState(false);
  const stop = useRef<(() => void) | null>(null);
  const best = useStars().best[starKey("lab", lab.id)];
  const stars = labStars(lab, score);

  // Bring back the code the learner left here last time (a lab can take more than one sitting).
  useEffect(() => {
    const saved = read(codeKey(lab.id));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- device storage is only readable after mount
    if (saved) setCode(saved);
    return () => stop.current?.();
  }, [lab.id]);

  const edit = (next: string) => {
    setCode(next);
    write(codeKey(lab.id), next);
  };

  const run = () => {
    setRunning(true);
    setOutput("");
    setError(null);
    setScore(null);
    let out = "";
    stop.current = runPython(labProgram(lab, code), (e) => {
      if (e.type === "status") setStatus(e.text);
      if (e.type === "out" || e.type === "err") {
        out += `${e.text}\n`;
        setOutput(visibleOutput(out));
      }
      if (e.type === "done") {
        setRunning(false);
        setStatus(null);
        if (!e.ok) return setError(e.error ?? "The code stopped with an error.");
        const s = parseScore(out);
        setScore(s);
        if (s === null) return setError("Your code ran, but the lab could not score it. Keep a function called retrieve that returns a list of ids.");
        saveStars("lab", lab.id, labStars(lab, s));
      }
    }, 30_000);
  };

  const [one, two, three] = lab.metric.targets;
  return (
    <div className="flex flex-col gap-6">
      <details className={card}>
        <summary className="flex min-h-11 cursor-pointer items-center font-semibold">The data and helpers this lab gives you</summary>
        <pre tabIndex={0} className="mt-3 max-h-96 overflow-auto rounded-2xl bg-zinc-950 p-4 font-mono text-xs leading-6 text-zinc-100">{lab.setup}</pre>
      </details>

      <div>
        <label htmlFor={`lab-${lab.id}`} className="text-card font-semibold">
          Your code
        </label>
        <textarea
          id={`lab-${lab.id}`}
          className="mt-2 min-h-96 w-full rounded-2xl border border-zinc-300 bg-zinc-950 p-4 font-mono text-sm leading-6 text-zinc-100 focus-visible:outline-2 focus-visible:outline-brand-700 dark:border-zinc-700"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          value={code}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !running) run();
          }}
        />
        <div className="mt-3 flex flex-wrap gap-3">
          <button type="button" className={primaryButton} disabled={running} onClick={run}>
            {running ? (status ?? "Running…") : "Run and score"}
          </button>
          {hints < lab.hints.length && (
            <button type="button" className={secondaryButton} onClick={() => setHints((h) => h + 1)}>
              Show a hint ({lab.hints.length - hints} left)
            </button>
          )}
          <button type="button" className={secondaryButton} disabled={running} onClick={() => edit(lab.starter)}>
            Start over
          </button>
        </div>
        <p className={`mt-2 text-sm ${muted}`}>
          Targets for {lab.metric.name}: {one} for one star, {two} for two, {three} for three. The starter scores {lab.metric.baseline}.
          {best !== undefined && (
            <>
              {" "}
              Your best: <Stars won={best} />
            </>
          )}
        </p>
      </div>

      {hints > 0 && (
        <ol className={`${card} flex list-decimal flex-col gap-2 pl-9 text-sm leading-6`}>
          {lab.hints.slice(0, hints).map((h) => (
            <li key={h}>{h}</li>
          ))}
        </ol>
      )}

      {(output || error) && (
        <pre tabIndex={0} aria-live="polite" className="overflow-x-auto rounded-2xl bg-zinc-100 p-4 font-mono text-xs leading-6 dark:bg-white/5">
          {output}
          {error && <span className="text-rose-700 dark:text-rose-300">{`\n${error}`}</span>}
        </pre>
      )}

      {score !== null && (
        <section aria-live="polite" className={card}>
          <p className="text-lg">
            {lab.metric.name}: <span className="font-mono font-semibold">{score}</span> <Stars won={stars} />
          </p>
          <p className={`mt-1 text-sm ${muted}`}>{stars === 3 ? "Three stars. Read what an expert takes away below." : `Next target: ${lab.metric.targets[stars]}.`}</p>
        </section>
      )}

      {stars > 0 && (
        <section className="flex flex-col gap-3">
          <h3 className="text-card font-semibold">What an expert takes away</h3>
          <Prose text={lab.debrief} />
        </section>
      )}

      {stars > 0 && <PracticeReview kind="lab" id={lab.id} aiOn={aiOn} prompt="Explain what you changed, how much each change moved the held-out score, and what you would try next on real data." />}
    </div>
  );
}
