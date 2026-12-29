// PF-3 (2026-12-28, site audit): the one place for what Xplaind is, what is free, what Pro adds, what it costs and how
// much there is of everything. Pages, FAQs, /llms.txt and structured data read these, so they cannot disagree.
// Prices come from billing/plans.ts and billing/offer.ts, counts from content/. Server only (it reads content).
import { offerPaise } from "@/lib/billing/offer";
import { ON_SALE_PLAN_IDS, PLANS, TIER_LIMITS, money } from "@/lib/billing/plans";
import { getContent, getPaths, getProjects, getStops, translationLangs } from "@/lib/content";
import { getInterviewViews } from "@/lib/content/interview";
import { isFreeLesson } from "@/lib/lesson-access";
import { siteUrl } from "@/lib/site";

const NUMBER = ["no", "one", "two", "three", "four", "five", "six"];
const word = (n: number) => NUMBER[n] ?? String(n);

/** The languages lessons are written in, with their web codes. */
export const LANGUAGES = [
  { name: "English", code: "en" },
  { name: "Tamil", code: "ta" },
  { name: "Hindi", code: "hi" },
  { name: "Tanglish", code: "ta-Latn" },
  { name: "Hinglish", code: "hi-Latn" },
] as const;

/** PO-1: what Xplaind does next to the big course sites, in one breath. On the home page, About and /compare. */
export const POSITION =
  "We don't compete with DeepLearning.AI or Hugging Face. We tell you which exact module to take, in what order, check that the project you built is good enough to show an employer, and mock-interview you out loud.";

/** What a free account may try of the AI helpers, in one phrase. */
export const FREE_TRIES = `${TIER_LIMITS.free.tutor} AI tutor questions a day, ${word(TIER_LIMITS.free.resume)} resume reviews, one 2-question AI mock interview and two tries of each other AI tool`;
/** CR-1: what a free account may try of "Study from my notes & books". */
export const NOTES_TRIES = `${word(TIER_LIMITS.free.book)} sets made from your files (a test, flashcards or notes) and ${word(TIER_LIMITS.free.notes)} questions about them`;
export const FREE_LINE = "The basics lessons, every roadmap, the videos, the practice cards and the project guides are free with an account.";
export const PRO_LINE = "A Pro pass opens every intermediate to expert lesson, on every role, with full mock interviews, resume reviews, the AI tutor and a certificate.";
export const TERMS_LINE = "A pass is one payment with no auto-renewal and a full refund within 7 days.";

/** Every pass and what a buyer in India pays now, in one line, with the full price where an offer is on. */
export function passLine(): string {
  return productFacts()
    .prices.map((p) => `${p.price} for ${p.length}${p.fullPrice ? ` (full price ${p.fullPrice})` : ""}`)
    .join(", ");
}

export function productFacts() {
  const stops = getStops();
  const free = stops.filter(isFreeLesson).length;
  return {
    name: "Xplaind",
    url: siteUrl(),
    counts: {
      lessons: stops.length,
      freeLessons: free,
      proLessons: stops.length - free,
      /** Lessons that can be read in every language in LANGUAGES. */
      translatedLessons: stops.filter((s) => translationLangs(s.id).length === LANGUAGES.length - 1).length,
      roles: getPaths().length,
      questions: getInterviewViews().length,
      projects: getProjects().length,
      courses: getContent().resources.length,
    },
    /** Each pass on sale: what a buyer in India pays now, and the full price where an offer is on (PAY-32). */
    prices: ON_SALE_PLAN_IDS.map((id) => {
      const p = PLANS[id];
      const paise = offerPaise(id);
      return { id, name: p.name, length: p.months > 1 ? `${p.months} months` : `${p.days} days`, paise, price: money(paise, "INR"), fullPrice: paise === p.paise ? null : money(p.paise, "INR") };
    }),
  };
}
