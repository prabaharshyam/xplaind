import Link from "next/link";
import { ZarinaOrb } from "@/components/interview/zarina";
import { LineSection, Stop } from "@/components/home/line";
import { MiniResume } from "@/components/home/showcase";
import { Shot } from "@/components/home/shot";
import { Roll } from "@/components/motion/roll";
import { goButtonLgOnDark, secondaryButtonLgOnDark } from "@/components/ui";

/** Bar heights of the still voice line under Zarina's question (decoration). */
const WAVE = [8, 14, 22, 12, 28, 18, 34, 20, 26, 12, 30, 16, 22, 10, 18, 8];

/**
 * HD-5 (owner, 2026-12-20, the career line): stop 4, the page's one dark band. Zarina, the AI interviewer, is the
 * product people pay for (owner's focus point 3), so she gets the deepest section: her question, a real interview
 * report and the resume review beside it. The rail turns sea glass here. Phones keep the words, the question and the
 * buttons; the pictures start at 768 px, so the phone page stays short.
 */
export function ZarinaBand() {
  return (
    <LineSection id="interview" labelledBy="interview-heading" dark>
      <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:items-center md:gap-14">
        <div>
          <Stop n={4} label="Mock interview" deep />
          <h2 id="interview-heading" className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-white md:text-4xl">
            Rehearse the real interview with Zarina
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-8 text-brand-100">
            She asks, follows up and scores you like a real interview. Then you get a detailed report: a hiring verdict, a score for each skill and a
            4-week plan.
          </p>
          <div aria-hidden="true" className="mt-7 flex items-center gap-4 rounded-3xl bg-white/5 p-4 ring-1 ring-white/10 md:p-5">
            <ZarinaOrb size="md" state="speaking" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-brand-200">Zarina asks</p>
              <p className="mt-0.5 font-semibold text-white md:text-lg">How do you evaluate a RAG system?</p>
              <span className="mt-3 flex h-9 items-center gap-1">
                {WAVE.map((h, i) => (
                  <span key={i} className="w-1 rounded-full bg-brand-300/70" style={{ height: h }} />
                ))}
              </span>
            </div>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/interview/simulator" className={goButtonLgOnDark}>
              <Roll text="Try 2 questions" />
            </Link>
            <Link href="/interview/sample-report" className={secondaryButtonLgOnDark}>
              <Roll text="See a sample report" />
            </Link>
          </div>
          <p className="mt-4 text-sm text-brand-200">Mock interviews are in English, as at work.</p>
        </div>
        <div className="relative hidden pb-24 md:block">
          <Shot name="report" device="desktop" className="w-[88%]" sizes="(min-width: 1280px) 32rem, 42vw" />
          <div className="absolute right-0 bottom-0 w-[58%] max-w-[20rem] rounded-2xl shadow-2xl ring-1 ring-white/10">
            <MiniResume />
          </div>
        </div>
      </div>
    </LineSection>
  );
}
