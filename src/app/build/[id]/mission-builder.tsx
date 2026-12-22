"use client";

// EX-8: the builder. One block per stage, chosen by tap; the system is drawn as connected stages and its
// quality, latency and cost update at once against the mission's targets. The numbers are simulated
// (typical values), and the page says so. Stars stay on the device (EX-4).
import { useState } from "react";
import type { BuilderMission } from "@/lib/content/schema";
import { buildPlan, defaultChoices, type Defence, missionStars, simulate, type Choices } from "@/lib/practice/builder";
import { saveStars, useStars } from "@/lib/browser/practice-stars";
import { starKey } from "@/lib/practice/stars";
import { Prose, Stars } from "@/components/practice/prose";
import { PracticeReview } from "@/components/practice/practice-review";
import { AskStep, DefendStep, TwistStep } from "./case-steps";
import { card, choice, muted, primaryButton, secondaryButton } from "@/components/ui";

function Meter({ label, value, shown, max, marks, pass }: { label: string; value: number; shown: string; max: number; marks: { at: number; label: string }[]; pass: boolean }) {
  const pct = (n: number) => `${Math.min(100, Math.max(0, (n / max) * 100))}%`;
  return (
    <div>
      <p className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium">{label}</span>
        <span className={`font-mono tabular-nums ${pass ? "text-emerald-800 dark:text-emerald-300" : "text-rose-700 dark:text-rose-300"}`}>
          {shown} <span aria-hidden="true">{pass ? "✓" : "✗"}</span>
          <span className="sr-only">{pass ? ", meets the target" : ", misses the target"}</span>
        </span>
      </p>
      <div aria-hidden="true" className="relative mt-1.5 h-2.5 rounded-full bg-zinc-200 dark:bg-zinc-700">
        <div className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${pass ? "bg-emerald-600" : "bg-rose-500"}`} style={{ width: pct(value) }} />
        {marks.map((m) => (
          <span key={m.label} className="absolute -top-1 h-4.5 w-0.5 bg-zinc-900 dark:bg-white" style={{ left: pct(m.at) }} />
        ))}
      </div>
      <p className={`mt-1 text-xs ${muted}`}>{marks.map((m) => m.label).join(" · ")}</p>
    </div>
  );
}

export function MissionBuilder({ mission, aiOn }: { mission: BuilderMission; aiOn: boolean }) {
  const [choices, setChoices] = useState<Choices>(() => defaultChoices(mission));
  const [hints, setHints] = useState(0);
  // SA-2: a case opens one step at a time: the client's answers, the design, the twist, the defence.
  const [asked, setAsked] = useState(!mission.case);
  const [moveOn, setMoveOn] = useState(false);
  const [settled, setSettled] = useState(false);
  const best = useStars().best[starKey("mission", mission.id)];
  const r = simulate(mission, choices);
  const stars = missionStars(mission, r);
  const { limits, better } = mission;

  const pick = (slot: string, option: string) => {
    const next = { ...choices, [slot]: option };
    setChoices(next);
    saveStars("mission", mission.id, missionStars(mission, simulate(mission, next)));
  };

  const download = (defence: Defence = {}) => {
    const url = URL.createObjectURL(new Blob([buildPlan(mission, choices, r, defence)], { type: "text/markdown" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${mission.id}-build-plan.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const builder = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <ol aria-label="Your system, stage by stage" className="flex min-w-0 flex-col">
        {mission.slots.map((s, i) => {
          const chosen = s.options.find((o) => o.id === choices[s.id]) ?? s.options[0];
          return (
            <li key={s.id} className="relative pl-8">
              {/* The pipe between stages: a line down the left with a node per stage, lit once changed. */}
              <span aria-hidden="true" className={`absolute top-0 left-3 w-0.5 bg-brand-300 dark:bg-brand-800 ${i === mission.slots.length - 1 ? "h-6" : "h-full"}`} />
              <span aria-hidden="true" className={`absolute top-5 left-1.5 size-3.5 rounded-full ring-4 ring-white dark:ring-zinc-950 ${chosen.id === s.options[0].id ? "bg-zinc-300 dark:bg-zinc-600" : "bg-brand-700 dark:bg-brand-300"}`} />
              <fieldset className={`${card} mb-4`}>
                <legend className="font-semibold">
                  {i + 1}. {s.title}
                </legend>
                <p className={`text-sm ${muted}`}>{s.help}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {s.options.map((o) => (
                    <label key={o.id} className={`inline-flex min-h-11 cursor-pointer items-center rounded-full px-4 text-sm font-medium ${choice(chosen.id === o.id)}`}>
                      <input type="radio" name={s.id} className="sr-only" checked={chosen.id === o.id} onChange={() => pick(s.id, o.id)} />
                      {o.label}
                    </label>
                  ))}
                </div>
                <p className="mt-2 text-sm leading-6">{chosen.note}</p>
              </fieldset>
            </li>
          );
        })}
      </ol>

      <aside aria-label="How your system performs" className="min-w-0">
        <div className="flex flex-col gap-4 lg:sticky lg:top-20">
          <div className={`${card} flex flex-col gap-4`} aria-live="polite">
            <p className="flex items-center justify-between font-semibold">
              Simulated result <Stars won={stars} />
            </p>
            <Meter label="Quality" value={r.quality} shown={`${r.quality}%`} max={100} pass={r.quality >= limits.quality} marks={[{ at: limits.quality, label: `${limits.quality}% target` }, { at: better.quality, label: `${better.quality}% for two stars` }]} />
            <Meter label="Latency" value={r.latency_ms} shown={`${(r.latency_ms / 1000).toFixed(2)} s`} max={limits.latency_ms * 1.6} pass={r.latency_ms <= limits.latency_ms} marks={[{ at: limits.latency_ms, label: `under ${(limits.latency_ms / 1000).toFixed(1)} s` }]} />
            <Meter label={`Cost per 1,000 ${mission.unit}`} value={r.cost} shown={`$${r.cost.toFixed(2)}`} max={limits.cost * 2} pass={r.cost <= limits.cost} marks={[{ at: limits.cost, label: `under $${limits.cost}` }, { at: better.cost, label: `$${better.cost} for three stars` }]} />
            {r.warnings.map((w) => (
              <p key={w} className="rounded-2xl bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                {w}
              </p>
            ))}
            <p className={`text-xs leading-5 ${muted}`}>Typical numbers, not measured on your data. Build it and measure it before you trust them.</p>
            {best !== undefined && (
              <p className={`text-sm ${muted}`}>
                Your best: <Stars won={best} />
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primaryButton} onClick={() => download()}>
              Download my build plan
            </button>
            {hints < mission.hints.length && (
              <button type="button" className={secondaryButton} onClick={() => setHints((h) => h + 1)}>
                Show a hint ({mission.hints.length - hints} left)
              </button>
            )}
          </div>
          {hints > 0 && (
            <ol className={`${card} flex list-decimal flex-col gap-2 pl-9 text-sm leading-6`}>
              {mission.hints.slice(0, hints).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          )}
        </div>
      </aside>

      {stars > 0 && !mission.case && (
        <section aria-labelledby="mission-debrief" className="flex flex-col gap-5 lg:col-span-2">
          <div className="flex flex-col gap-3">
            <h2 id="mission-debrief" className="text-h2">
              What an expert takes away
            </h2>
            <Prose text={mission.debrief} />
          </div>
          <PracticeReview kind="mission" id={mission.id} aiOn={aiOn} prompt="Explain your design: why each block, what you traded away, and what you would measure first when you build it for real." />
        </section>
      )}
    </div>
  );
  if (!mission.case) return builder;

  const reached = (best ?? 0) > 0 || stars > 0 || moveOn;
  return (
    <div className="flex flex-col gap-10">
      <AskStep brief={mission.case} onDone={() => setAsked(true)} />
      {asked && (
        <section aria-labelledby="case-design" className="flex flex-col gap-4">
          <div className="max-w-3xl">
            <h2 id="case-design" className="text-h2">
              3. Design the system
            </h2>
            <p className="mt-2 leading-7">Pick one block for each part and watch the result. Try to meet every target.</p>
          </div>
          {builder}
          {!reached && (
            <button type="button" className={`${secondaryButton} self-start`} onClick={() => setMoveOn(true)}>
              Go on with this design
            </button>
          )}
        </section>
      )}
      {/* Once reached, the last two steps stay, even if the learner tries a design that misses the targets. */}
      {asked && reached && <TwistStep twist={mission.case.twist} onDone={() => setSettled(true)} />}
      {settled && <DefendStep mission={mission} expert={mission.case.expert} aiOn={aiOn} onDownload={download} />}
    </div>
  );
}
