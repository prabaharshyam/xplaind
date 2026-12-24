import Link from "next/link";
import { Icon } from "@/components/art/icons";
import { DualPrice } from "@/components/billing/dual-price";
import { textLink } from "@/components/ui";
import { PLANS, money, priceMinor } from "@/lib/billing/plans";
import { getStops } from "@/lib/content";
import { isFreeLesson } from "@/lib/lesson-access";
import { levelWords } from "@/lib/levels";
import type { lessonData } from "./lesson-data";
import { ProCardActions } from "./pro-lesson";

/**
 * PAY-23: what stands in for the rest of a Pro lesson: what the lesson holds, part by part, and the way to a pass.
 * `xp-paywall` is the class the page's structured data names as the part that needs a pass (structured.ts).
 */
export function ProCard({ data, path }: { data: ReturnType<typeof lessonData>; path: string }) {
  const { stop, english, sections, minutes, check } = data;
  const free = getStops().filter(isFreeLesson).length;
  const extras = [
    english.code_task && "A coding task you run in the browser",
    check.type === "mcq" ? "A quick check" : "A small project",
    english.explain_in_interview && "How to explain it in an interview",
    stop.flashcards.length > 0 && `${stop.flashcards.length} flashcards`,
    "An AI tutor that has read this lesson",
  ].filter((x): x is string => Boolean(x));
  return (
    <section aria-labelledby="pro-lesson-h" id="full-lesson" className="xp-paywall nb-grid mt-6 scroll-mt-24 rounded-2xl bg-white px-5 py-8 ring-1 ring-zinc-900/10 md:px-8 md:py-10 dark:bg-zinc-900 dark:ring-white/10">
      <p className="font-mono text-xs text-brand-800 lowercase dark:text-brand-300">
        pro lesson · {stop.tier === "expert" ? "expert" : levelWords(stop.level)} · about {minutes} minutes
      </p>
      <h2 id="pro-lesson-h" className="mt-2 text-2xl font-semibold tracking-tight text-balance">
        The full lesson comes with Pro
      </h2>
      <p className="mt-2 max-w-xl leading-7 text-zinc-700 dark:text-zinc-300">The quick answer above is free. A pass opens the rest of this lesson, and every other intermediate to expert lesson.</p>
      <div className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold">Inside this lesson</h3>
          <ol className="mt-2 flex flex-col gap-1.5 text-card leading-6 text-zinc-800 dark:text-zinc-200">
            {sections.map((s, i) => (
              <li key={s.title} className="flex gap-3">
                <span aria-hidden="true" className="w-5 shrink-0 font-mono text-sm text-brand-800 tabular-nums dark:text-brand-300">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.title}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h3 className="text-sm font-semibold">Then practise it</h3>
          <ul className="mt-2 flex flex-col gap-1.5 text-card leading-6 text-zinc-800 dark:text-zinc-200">
            {extras.map((x) => (
              <li key={x} className="flex gap-2.5">
                <Icon name="tick" size={16} className="mt-1 shrink-0 text-brand-700 dark:text-brand-300" />
                {x}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-2 flex flex-col items-center text-center">
        <ProCardActions path={path} />
        <p className="mt-3 text-sm leading-6 text-zinc-700 dark:text-zinc-300">
          {/* VC-2: the smallest pass, a price no offer changes, so this card and /pricing always agree. */}
          From <DualPrice inr={money(PLANS.pass_month.paise, "INR")} usd={money(priceMinor(PLANS.pass_month, "USD"), "USD")} /> · No auto-renewal · Full refund within 7 days
        </p>
        <p className="mt-3 max-w-md text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          Starting out? The{" "}
          <Link href="/library/lessons?plan=free" className={textLink}>
            {free} free lessons
          </Link>{" "}
          need only an account. Passes are for people aged 18 and over.
        </p>
      </div>
    </section>
  );
}
