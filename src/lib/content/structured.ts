// SE-5: schema.org structured data, so search engines and AI answer engines understand
// what a page teaches, at what level, who reviewed it and how it fits a roadmap. Node only.
import { getGlossary, getLevel, getPath, translationLangs, type ExplainerVideo } from "./index";
import { isHumanName } from "./review";
import { type Goal, LESSON_LANGS, type Stop } from "./schema";
import type { LevelId } from "@/lib/levels";
import { siteUrl } from "@/lib/site";
import { BRAND_PROFILES } from "@/lib/business";
import { productFacts } from "@/lib/product-facts";
import { isFreeLesson, isOpenLesson } from "@/lib/lesson-access";

const ORG = { "@type": "Organization", "@id": `${siteUrl()}/#org`, name: "Xplaind", url: siteUrl() };

/**
 * SE-8: who "Xplaind" is, for Google's site name and knowledge panel and for AI answers. Search
 * engines mixed the brand up with xplaind.com, an unrelated site, so the graph names the site,
 * its other spellings, its logo, founder and audience, and says what it teaches.
 */
export function siteGraph(): Record<string, unknown> {
  const base = siteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${base}/#website`,
        url: `${base}/`,
        name: "Xplaind",
        alternateName: ["Xplaind AI", "Xplaind.in"],
        description: "Learn AI online, step by step: an AI career path from any job or from college, with roadmaps, lessons in simple English, projects and AI interview practice, for learners everywhere.",
        // GL-1: the site is for learners everywhere, so its language names no country.
        inLanguage: "en",
        publisher: { "@id": `${base}/#org` },
      },
      {
        "@type": ["Organization", "EducationalOrganization"],
        "@id": `${base}/#org`,
        name: "Xplaind",
        alternateName: "Xplaind.in",
        url: `${base}/`,
        logo: { "@type": "ImageObject", url: `${base}/brand/xplaind-icon-512.png`, width: 512, height: 512 },
        image: `${base}/brand/xplaind-logo.png`,
        description:
          "Xplaind is a place to learn AI online, for learners everywhere. It helps people move into AI from any job, or from college: it shows which AI roles fit them and gives a step-by-step roadmap for each AI job, a lesson in simple English for every topic, the best course for it, guided projects and AI interview practice.",
        ...(BRAND_PROFILES.length ? { sameAs: BRAND_PROFILES } : {}),
        founder: { "@type": "Person", name: "Shyam Prabahar", sameAs: ["https://www.linkedin.com/in/shyam-prabahar/"] },
        // GL-1: learners everywhere, so no single country is named as the area served.
        knowsAbout: [
          "Artificial intelligence",
          "Generative AI",
          "Large language models",
          "Retrieval-augmented generation",
          "AI agents",
          "Machine learning",
          "MLOps",
          "Prompt engineering",
          "AI careers",
        ],
      },
    ],
  };
}

/** SE-22: a page's questions and answers, word for word as it shows them. */
export function faqPage(faq: { q: string; a: string }[]): Record<string, unknown> {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
}

/** SE-9: a lesson's explainer as a VideoObject, so Google can show it in video results. Needs a poster (Google requires a thumbnail). */
export function videoNode(video: ExplainerVideo, lessonUrl: string): Record<string, unknown> | null {
  if (!video.poster) return null;
  return {
    "@type": "VideoObject",
    "@id": `${lessonUrl}#video`,
    name: video.title,
    description: video.summary,
    thumbnailUrl: [video.poster],
    // Google wants a time and a zone (Search Console, 2026-12-22). We only keep the day, so it is the start of that day in India, as in the sitemap.
    uploadDate: `${video.date}T00:00:00+05:30`,
    contentUrl: video.url,
    ...(video.seconds ? { duration: `PT${Math.floor(video.seconds / 60)}M${video.seconds % 60}S` } : {}),
    inLanguage: "en-IN",
    isFamilyFriendly: true,
    publisher: ORG,
  };
}

/**
 * PAY-23: a Pro lesson's page says which part needs a pass, in the form Google asks for paid content, so the short
 * public page is never read as hiding text from visitors. Visitors and crawlers get the same page.
 */
export function lessonGraph(stop: Stop, paths: Goal[], video?: ExplainerVideo | null, pro = false): Record<string, unknown> {
  const url = `${siteUrl()}/stop/${stop.id}`;
  const terms = new Map(getGlossary().map((g) => [g.id, g.term]));
  const level = getLevel(stop.level);
  const reviewer = isHumanName(stop.reviewed_by) ? { "@type": "Person", name: stop.reviewed_by } : undefined;
  const home = paths[0];
  const videoLd = video ? videoNode(video, url) : null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": pro ? ["WebPage", "LearningResource"] : "LearningResource",
        "@id": `${url}#lesson`,
        name: stop.title,
        headline: stop.title,
        description: stop.answer,
        abstract: stop.outcome,
        url,
        learningResourceType: "lesson",
        educationalLevel: level ? `${stop.level} ${level.name}` : stop.level,
        teaches: stop.key_terms.map((t) => terms.get(t) ?? t),
        timeRequired: `PT${stop.hours}H`,
        inLanguage: "en",
        dateModified: stop.reviewed_on,
        publisher: ORG,
        ...(isOpenLesson(stop.id) ? { isAccessibleForFree: true } : {}),
        ...(pro ? { isAccessibleForFree: false, hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".xp-paywall" } } : {}),
        ...(reviewer ? { reviewedBy: reviewer, lastReviewed: stop.reviewed_on } : {}),
        isPartOf: paths.map((p) => ({ "@type": "Course", name: `${p.name} roadmap`, url: `${siteUrl()}/roadmap/${p.id}` })),
        ...(videoLd ? { video: { "@id": videoLd["@id"] } } : {}),
      },
      ...(videoLd ? [videoLd] : []),
      // PAY-23: a Pro lesson's flashcard answers are part of the paid text, so they are not in its page data.
      ...(stop.flashcards.length && !pro
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: stop.flashcards.map((c) => ({ "@type": "Question", name: c.q, acceptedAnswer: { "@type": "Answer", text: c.a } })),
            },
          ]
        : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Roadmaps", item: `${siteUrl()}/paths` },
          ...(home ? [{ "@type": "ListItem", position: 2, name: home.name, item: `${siteUrl()}/roadmap/${home.id}` }] : []),
          { "@type": "ListItem", position: home ? 3 : 2, name: stop.title, item: url },
        ],
      },
    ],
  };
}

export function roadmapGraph(pathId: string, lessons: { id: string; title: string; level: LevelId }[], faq: { q: string; a: string }[] = []): Record<string, unknown> {
  const p = getPath(pathId)!;
  const url = `${siteUrl()}/roadmap/${p.id}`;
  // SE-21: only languages some of its lessons really are in.
  const languages = ["en", ...new Set(lessons.flatMap((l) => translationLangs(l.id)).flatMap((id) => LESSON_LANGS.find((x) => x.id === id)?.htmlLang ?? []))];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Course",
        "@id": `${url}#course`,
        name: `${p.name} roadmap`,
        description: `${p.tagline} ${p.description}`.slice(0, 500),
        url,
        provider: ORG,
        inLanguage: languages,
        educationalLevel: "Beginner to professional",
        audience: { "@type": "EducationalAudience", educationalRole: "student", audienceType: p.who_for },
        // Google's own word for a course whose basics are free and whose deeper lessons are paid.
        offers: { "@type": "Offer", category: "Partially Free", url: `${siteUrl()}/pricing` },
        hasPart: lessons.map((l, i) => ({ "@type": "LearningResource", position: i + 1, name: l.title, url: `${siteUrl()}/stop/${l.id}`, isAccessibleForFree: isFreeLesson(l) })),
      },
      ...(faq.length ? [{ "@type": "FAQPage", "@id": `${url}#faq`, mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }] : []),
    ],
  };
}

/**
 * SE-21: the passes with the exact rupee prices a buyer pays now (PAY-32).
 */
export function pricingGraph(): Record<string, unknown> {
  const url = `${siteUrl()}/pricing`;
  const rupees = (paise: number) => (paise / 100).toFixed(2);
  const base = { "@type": "Offer", priceCurrency: "INR", availability: "https://schema.org/InStock", url, seller: ORG };
  return {
    "@context": "https://schema.org",
    "@graph": productFacts().prices.map((p) => ({
      "@type": "Product",
      "@id": `${url}#${p.id}`,
      name: `Xplaind Pro, ${p.name} (${p.length})`,
      description: `Every intermediate to expert AI lesson, full AI mock interviews, resume reviews and the AI tutor for ${p.length}. One payment, no auto-renewal.`,
      brand: { "@type": "Brand", name: "Xplaind" },
      image: `${siteUrl()}/brand/xplaind-logo.png`,
      offers: [{ ...base, price: rupees(p.paise) }],
    })),
  };
}
