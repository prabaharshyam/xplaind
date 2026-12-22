"use client";

// SA-2 (2026-12-22): the steps of an architecture case around the builder. Ask the client, handle what goes wrong after
// launch, and defend the design in five lines. Nothing is sent anywhere unless the learner asks for AI feedback.
import { useId, useState } from "react";
import type { ArchitectureCase, BuilderMission } from "@/lib/content/schema";
import { ASK_PICKS, DEFENCE_LINES, defenceText, MAX_DEFENCE_LINE, type Defence } from "@/lib/practice/builder";
import { fieldControl } from "@/components/app";
import { PracticeReview } from "@/components/practice/practice-review";
import { Prose } from "@/components/practice/prose";
import { card, muted, primaryButton, secondaryButton } from "@/components/ui";

const row = "flex min-h-11 cursor-pointer items-start gap-3 rounded-2xl px-3 py-2.5 leading-6 hover:bg-zinc-50 has-disabled:cursor-default dark:hover:bg-white/5";
const box = "mt-0.5 size-5 shrink-0 accent-brand-700 dark:accent-brand-300";
const good = "text-emerald-800 dark:text-emerald-300";

/** Step 2: five questions for the client, then what each answer does to the design. */
export function AskStep({ brief, onDone }: { brief: ArchitectureCase; onDone: () => void }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [shown, setShown] = useState(false);
  const { questions, client } = brief;
  const full = picked.length === ASK_PICKS;
  const asked = questions.filter((q) => picked.includes(q.id));
  const missed = questions.filter((q) => q.changes_design && !picked.includes(q.id));
  return (
    <section aria-labelledby="case-ask" className="max-w-3xl">
      <h2 id="case-ask" className="text-h2">
        2. Ask the right questions
      </h2>
      <p className="mt-2 leading-7">
        You have time for {ASK_PICKS} questions with {client}. Pick the ones whose answers would change your design.
      </p>
      {!shown ? (
        <>
          <fieldset className={`${card} mt-4`}>
            <legend className="sr-only">Questions for {client}</legend>
            {questions.map((q) => (
              <label key={q.id} className={row}>
                <input
                  type="checkbox"
                  className={box}
                  checked={picked.includes(q.id)}
                  disabled={full && !picked.includes(q.id)}
                  onChange={(e) => setPicked((p) => (e.target.checked ? [...p, q.id] : p.filter((x) => x !== q.id)))}
                />
                {q.question}
              </label>
            ))}
          </fieldset>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={primaryButton}
              disabled={!full}
              onClick={() => {
                setShown(true);
                onDone();
              }}
            >
              Ask these {ASK_PICKS}
            </button>
            <p className={`text-sm ${muted}`} aria-live="polite">
              {picked.length} of {ASK_PICKS} picked
            </p>
          </div>
        </>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          <p role="status" className="font-semibold">
            {ASK_PICKS - missed.length} of your {ASK_PICKS} questions changed the design.
          </p>
          <ul className="flex flex-col gap-3">
            {asked.map((q) => (
              <li key={q.id} className={card}>
                <p className="font-semibold">{q.question}</p>
                <p className="mt-1 leading-7">“{q.answer}”</p>
                <p className="mt-2 text-sm leading-6">
                  <span className={`font-semibold ${q.changes_design ? good : ""}`}>{q.changes_design ? "Changes the design." : "Does not change the design."}</span> {q.why}
                </p>
              </li>
            ))}
          </ul>
          {missed.length > 0 && (
            <div className={card}>
              <h3 className="text-card font-semibold">What you did not ask</h3>
              <p className={`mt-1 text-sm ${muted}`}>You will need these answers for the design, so here they are.</p>
              <ul className="mt-3 flex flex-col gap-4">
                {missed.map((q) => (
                  <li key={q.id}>
                    <p className="font-medium">{q.question}</p>
                    <p className="mt-0.5 leading-7">“{q.answer}”</p>
                    <p className="mt-1 text-sm leading-6">{q.why}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

/** Step 4: what goes wrong after launch. The learner may change their mind; every change shows what it does. */
export function TwistStep({ twist, onDone }: { twist: ArchitectureCase["twist"]; onDone: () => void }) {
  const [pick, setPick] = useState("");
  const name = useId();
  const chosen = twist.options.find((o) => o.id === pick);
  return (
    <section aria-labelledby="case-twist" className="max-w-3xl">
      <h2 id="case-twist" className="text-h2">
        4. After launch: {twist.title}
      </h2>
      <Prose text={twist.story} className="mt-2" />
      <fieldset className={`${card} mt-4`}>
        <legend className="sr-only">The one change you make</legend>
        <p className="px-3 font-semibold">You can change one part. Which?</p>
        {twist.options.map((o) => (
          <label key={o.id} className={row}>
            <input
              type="radio"
              name={name}
              className={box}
              checked={pick === o.id}
              onChange={() => {
                setPick(o.id);
                onDone();
              }}
            />
            {o.text}
          </label>
        ))}
      </fieldset>
      <p role="status" className="mt-3 leading-7">
        {chosen && (
          <>
            <span className={`font-semibold ${chosen.right ? good : ""}`}>{chosen.right ? "This fixes the cause." : "This does not fix the cause."}</span> {chosen.effect}
          </>
        )}
      </p>
    </section>
  );
}

/** Step 5: five lines in the learner's own words, then the expert's lines beside them. */
export function DefendStep({ mission, expert, aiOn, onDownload }: { mission: BuilderMission; expert: ArchitectureCase["expert"]; aiOn: boolean; onDownload: (d: Defence) => void }) {
  const [lines, setLines] = useState<Defence>({});
  const [shown, setShown] = useState(false);
  const written = DEFENCE_LINES.filter((l) => lines[l.id]?.trim()).length;
  const id = useId();
  return (
    <section aria-labelledby="case-defend" className="flex max-w-3xl flex-col gap-5">
      <div>
        <h2 id="case-defend" className="text-h2">
          5. Defend your design
        </h2>
        <p className="mt-2 leading-7">Write one or two sentences for each, as you would say them in a design review.</p>
      </div>
      <ol className="flex flex-col gap-5">
        {DEFENCE_LINES.map((l) => (
          <li key={l.id}>
            <label htmlFor={`${id}-${l.id}`} className="font-semibold">
              {l.label}
            </label>
            <p id={`${id}-${l.id}-hint`} className={`text-sm ${muted}`}>
              {l.hint}
            </p>
            <textarea
              id={`${id}-${l.id}`}
              aria-describedby={`${id}-${l.id}-hint`}
              className={`${fieldControl} mt-2 min-h-20 w-full py-2.5`}
              maxLength={MAX_DEFENCE_LINE}
              value={lines[l.id] ?? ""}
              onChange={(e) => setLines((d) => ({ ...d, [l.id]: e.target.value }))}
            />
            {shown && (
              <p className="mt-2 rounded-2xl bg-brand-50 px-4 py-3 text-sm leading-6 text-zinc-900 dark:bg-brand-950/60 dark:text-zinc-100">
                <span className="font-semibold">An expert&apos;s version:</span> {expert[l.id]}
              </p>
            )}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        {!shown && (
          <button type="button" className={primaryButton} disabled={written < DEFENCE_LINES.length} onClick={() => setShown(true)}>
            Compare with an expert
          </button>
        )}
        <button type="button" className={secondaryButton} onClick={() => onDownload(lines)}>
          Download my design
        </button>
        {!shown && (
          <p className={`text-sm ${muted}`} aria-live="polite">
            {written} of {DEFENCE_LINES.length} written
          </p>
        )}
      </div>
      {shown && (
        <>
          <PracticeReview kind="mission" id={mission.id} aiOn={aiOn} draft={defenceText(lines)} prompt="Send your five lines above. You can edit them and ask again." />
          <div className="flex flex-col gap-3">
            <h3 className="text-lg font-semibold">What an expert takes away</h3>
            <Prose text={mission.debrief} />
          </div>
        </>
      )}
    </section>
  );
}
