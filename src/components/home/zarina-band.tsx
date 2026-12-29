import Image from "next/image";
import Link from "next/link";
import { ZarinaOrb } from "@/components/interview/zarina";
import { FigNo, Figure, NbSection } from "@/components/notebook";
import { Roll } from "@/components/motion/roll";
import { goButtonLgOnDark, secondaryButtonLgOnDark } from "@/components/ui";
import { PRODUCT_SHOTS } from "@/lib/product-shots";

/** Bar heights of the still voice line under the interviewer's question (decoration). */
const WAVE = [8, 14, 22, 12, 28, 18, 34, 20, 26, 12, 30, 16, 22, 10, 18, 8];

/**
 * HD-6: section 04, the notebook's one dark page (grid on page-deep). The mock interview is the product people pay for
 * (owner's focus point 3). Owner, 2026-12-20: "Don't mention 'Talk to Zarina' - nobody knows what/who is Zarina", so the
 * heading says what it is. HD-11 (owner, 2026-12-24): it says AI and mock in the heading itself, because "Practise a real
 * interview" read as if a person takes it, and most people don't read the text below. The report
 * figure starts at 768 px, so the phone page stays short (home.spec: under 10.5 screens at 360 px).
 */
export function ZarinaBand() {
  const report = PRODUCT_SHOTS.report;
  return (
    <NbSection id="interview" labelledBy="interview-heading" n={4} eyebrow="mock interview" dark>
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
        <div>
          <h2 id="interview-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-balance text-white md:text-5xl">
            An AI mock interview that gets you ready for the real one
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-brand-100 md:text-lg md:leading-8">
            {/* CR-1: the problem first, from 768 px; phones keep the page short. */}
            <span className="max-md:hidden">Knowing an answer and saying it out loud are different skills. </span>Zarina asks, follows up and scores your answers. Then you get a detailed report: a hiring verdict, a score for each skill and a 4-week plan.
          </p>
          <div aria-hidden="true" className="mt-7 flex items-center gap-4 rounded-3xl bg-white/5 p-4 ring-1 ring-white/10 md:p-5">
            <ZarinaOrb size="md" state="speaking" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-xs text-brand-200 md:text-sm">zarina asks</p>
              <p className="mt-1 font-semibold text-white md:text-lg">How do you evaluate a RAG system?</p>
              <span className="mt-3 flex h-9 items-center gap-1">
                {WAVE.map((h, i) => (
                  <span key={i} className="nb-wave w-1 rounded-full bg-brand-300/70" style={{ height: h, animationDelay: `${(i % 8) * 90}ms` }} />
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
        <Figure caption={<><FigNo below={4} md={4} lg={5} /> a sample interview report: 72 out of 100, hire</>} dark className="hidden md:block">
          <div className="aspect-[4/3] overflow-hidden md:aspect-[7/6]">
            <Image src={report.dark} alt={report.alt} width={report.width} height={report.height} sizes="(min-width: 1024px) 36rem, 100vw" unoptimized className="block h-full w-full object-cover object-top" />
          </div>
        </Figure>
      </div>
    </NbSection>
  );
}
