import { Icon } from "@/components/art/icons";
import { Shot } from "@/components/home/shot";
import { TRIAL_QUESTIONS } from "@/lib/ai/voice-interview";

/**
 * AQ-11: what a free account opens. The promises match the lesson gate (CG-1) and the sign-up form's own list: every
 * roadmap and full lesson, one short practice interview with a full report, and progress saved across devices.
 */
export const ACCOUNT_OPENS = [
  "Every roadmap and every full lesson",
  `A free ${TRIAL_QUESTIONS}-question practice interview with Zarina and a full report`,
  "Your progress and streak, saved on your phone and laptop",
];

/** The three rows, as a plain list: under the form on phones and tablets. */
export function AccountOpensList() {
  return (
    <section aria-labelledby="opens-h" className="mt-10 border-t border-zinc-200 pt-6 lg:hidden dark:border-zinc-800">
      <h2 id="opens-h" className="text-lg font-semibold">
        What you get
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {ACCOUNT_OPENS.map((row) => (
          <li key={row} className="flex items-start gap-3 leading-7">
            <span aria-hidden="true" className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-800 dark:bg-brand-950/60 dark:text-brand-300">
              <Icon name="tick" size={14} strokeWidth={2.5} />
            </span>
            {row}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** AQ-11: the product panel beside the form from 1024 px: the promise, three rows and a sample report. */
export function SignupPanel() {
  return (
    <aside aria-labelledby="panel-h" data-signup-panel className="sticky top-24 hidden min-h-[36rem] flex-col gap-8 overflow-hidden rounded-3xl bg-brand-950 p-10 text-white lg:flex">
      <h2 id="panel-h" className="font-display text-[2rem] leading-tight font-extrabold tracking-tight">
        Your free account opens
      </h2>
      <ul className="flex flex-col gap-4">
        {ACCOUNT_OPENS.map((row) => (
          <li key={row} className="flex items-start gap-3 text-lg leading-7">
            <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10">
              <Icon name="tick" size={20} />
            </span>
            {row}
          </li>
        ))}
      </ul>
      {/* The top of the sample report: the score and the verdict, which is what the trial interview ends with. */}
      <div className="mt-auto max-h-80 overflow-hidden rounded-2xl">
        <Shot name="report" device="desktop" sizes="34rem" />
      </div>
    </aside>
  );
}
