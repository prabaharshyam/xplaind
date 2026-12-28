// PF-3 (2026-12-28, site audit): the one place for what Xplaind is, what is free, what Pro adds, what it costs and how
// much there is of everything. Pages, FAQs, /llms.txt and structured data read these, so they cannot disagree.
// Prices come from billing/plans.ts, dates from billing/offer.ts, counts from content/. Server only (it reads content).
import { FIRST_PASS_LINE, OFFER, offerCovers, passMinor } from "@/lib/billing/offer";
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
export const FREE_LINE = "The basics lessons, every roadmap, the videos, the practice cards and the project guides are free with an account.";
export const PRO_LINE = "A Pro pass opens every intermediate to expert lesson, on every role, with full mock interviews, resume reviews, the AI tutor and a certificate.";
export const TERMS_LINE = "A pass is one payment with no auto-renewal and a full refund within 7 days.";

/** Every pass and its price in one line, with the introductory price and the date it ends. True after that date too. */
export function passLine(): string {
  return productFacts()
    .prices.map((p) => `${p.price} for ${p.length}${p.introPrice ? ` (${p.introPrice} through ${OFFER.endsLabel})` : ""}`)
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
    /** Each pass on sale: the full price, and the introductory price where there is one. */
    prices: ON_SALE_PLAN_IDS.map((id) => {
      const p = PLANS[id];
      const intro = offerCovers(id, "INR") ? passMinor(id, "INR", OFFER.percentOff) : null;
      return { id, name: p.name, length: p.months > 1 ? `${p.months} months` : `${p.days} days`, paise: p.paise, price: money(p.paise, "INR"), introPaise: intro, introPrice: intro === null ? null : money(intro, "INR") };
    }),
    offer: { endsAt: OFFER.endsAt, endsLabel: OFFER.endsLabel, after: `After that date, a first pass is ${FIRST_PASS_LINE}.` },
  };
}
