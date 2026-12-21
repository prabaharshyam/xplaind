"use client";

// EX-2: a drill, played on the device: read the evidence, name the cause, choose fixes, run the system
// again. Stars are kept on the device (EX-4); nothing is sent anywhere.
import { useState } from "react";
import type { Drill } from "@/lib/content/schema";
import { drillOutcome, drillResult, drillStars } from "@/lib/practice/drill";
import { saveStars, useStars } from "@/lib/browser/practice-stars";
import { starKey } from "@/lib/practice/stars";
import { Prose, Stars } from "@/components/practice/prose";
import { card, choice, muted, primaryButton, secondaryButton } from "@/components/ui";
import { PracticeReview } from "@/components/practice/practice-review";

const KIND_LABEL: Record<Drill["artefacts"][number]["kind"], string> = { log: "Log", trace: "Trace", config: "Config", metrics: "Metrics", code: "Code", doc: "Note" };
const OUTCOME_LINE = {
  fixed: "Fixed. The cause is gone and nothing else broke.",
  partial: "Better, but not fixed. One of the needed fixes is missing.",
  unchanged: "No change. None of these fixes touches the cause.",
  worse: "Worse. One of your fixes costs a lot or does harm, and the problem is still there.",
} as const;

export function DrillPlayer({ drill, aiOn }: { drill: Drill; aiOn: boolean }) {
  const [cause, setCause] = useState<string | null>(null);
  const [fixes, setFixes] = useState<string[]>([]);
  const [hints, setHints] = useState(0);
  const [ran, setRan] = useState(false);
  const best = useStars().best[starKey("drill", drill.id)];
  const stars = drillStars(drill, { cause, fixes, hints });
  const outcome = drillOutcome(drill, fixes);
  const toggleFix = (id: string) => setFixes((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
  const run = () => {
    setRan(true);
    saveStars("drill", drill.id, stars);
  };
  const reset = () => {
    setCause(null);
    setFixes([]);
    setHints(0);
    setRan(false);
  };
  const chosenCause = drill.causes.find((c) => c.id === cause);
  const rightCause = drill.causes.find((c) => c.correct)!;

  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="evidence">
        <h2 id="evidence" className="text-h2">
          The evidence
        </h2>
        <p className={`mt-1 text-sm ${muted}`}>Open each one. Experts read before they guess.</p>
        <div className="mt-4 flex flex-col gap-3">
          {drill.artefacts.map((a) => (
            <details key={a.id} className={card}>
              <summary className="flex min-h-11 cursor-pointer items-center gap-3 font-semibold">
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700 dark:bg-white/10 dark:text-zinc-300">{KIND_LABEL[a.kind]}</span>
                {a.title}
              </summary>
              {a.kind === "doc" ? (
                <Prose text={a.body} className="mt-3" />
              ) : (
                <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-2xl bg-zinc-950 p-4 font-mono text-xs leading-6 text-zinc-100">{a.body}</pre>
              )}
            </details>
          ))}
        </div>
      </section>

      <fieldset disabled={ran}>
        <legend className="text-h2">1. What is the root cause?</legend>
        <div className="mt-4 flex flex-col gap-2" role="radiogroup">
          {drill.causes.map((c) => (
            <label key={c.id} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-4 py-3 ${choice(cause === c.id)}`}>
              <input type="radio" name="cause" className="sr-only" checked={cause === c.id} onChange={() => setCause(c.id)} />
              <span aria-hidden="true" className="mt-0.5">{cause === c.id ? "●" : "○"}</span>
              <span>{c.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset disabled={ran}>
        <legend className="text-h2">2. Which fixes do you apply?</legend>
        <p className={`mt-1 text-sm ${muted}`}>Pick every fix you would ship, and only those. Each one has a cost.</p>
        <div className="mt-4 flex flex-col gap-2">
          {drill.fixes.map((f) => (
            <label key={f.id} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-4 py-3 ${choice(fixes.includes(f.id))}`}>
              <input type="checkbox" className="sr-only" checked={fixes.includes(f.id)} onChange={() => toggleFix(f.id)} />
              <span aria-hidden="true" className="mt-0.5">{fixes.includes(f.id) ? "☑" : "☐"}</span>
              <span>{f.text}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {!ran && (
        <div className="flex flex-col gap-3">
          {hints > 0 && (
            <ol className={`${card} flex list-decimal flex-col gap-2 pl-9 text-sm leading-6`}>
              {drill.hints.slice(0, hints).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primaryButton} disabled={!cause || fixes.length === 0} onClick={run}>
              Run the system again
            </button>
            {hints < drill.hints.length && (
              <button type="button" className={secondaryButton} onClick={() => setHints((h) => h + 1)}>
                Show a hint ({drill.hints.length - hints} left, costs the third star)
              </button>
            )}
          </div>
          {best !== undefined && <p className={`text-sm ${muted}`}>Your best so far: <Stars won={best} /></p>}
        </div>
      )}

      {ran && (
        <section aria-labelledby="result" aria-live="polite" className="flex flex-col gap-6">
          <div className={card}>
            <h2 id="result" className="text-h2">
              {OUTCOME_LINE[outcome]}
            </h2>
            <p className="mt-3 text-lg">
              {drill.result.metric}: <span className="font-mono">{drill.result.before}</span> → <span className="font-mono font-semibold">{drillResult(drill, fixes)}</span>
            </p>
            <p className="mt-2">
              <Stars won={stars} /> <span className={`ml-2 text-sm ${muted}`}>One for the cause, one for the fix, one for both with no hint and no extra fix.</span>
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-card font-semibold">The cause</h3>
            {chosenCause && !chosenCause.correct && (
              <p className="leading-7">
                <strong>You chose:</strong> {chosenCause.text} {chosenCause.why}
              </p>
            )}
            <p className="leading-7">
              <strong>{chosenCause?.correct ? "Right:" : "The cause:"}</strong> {rightCause.text} {rightCause.why}
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-card font-semibold">What each fix does</h3>
            <ul className="flex flex-col gap-2 leading-7">
              {drill.fixes.map((f) => (
                <li key={f.id}>
                  <strong>
                    {fixes.includes(f.id) ? "You applied" : "You skipped"}
                    {f.needed ? " (needed)" : f.harmful ? " (harmful)" : ""}:
                  </strong>{" "}
                  {f.text} {f.effect}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-card font-semibold">What an expert takes away</h3>
            <Prose text={drill.debrief} />
          </div>

          <PracticeReview kind="drill" id={drill.id} aiOn={aiOn} prompt="In a few sentences, explain the root cause and why your fixes address it, as you would in a post-incident review." />

          <div>
            <button type="button" className={secondaryButton} onClick={reset}>
              Try again
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
