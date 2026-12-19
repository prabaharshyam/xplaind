import { LESSON_LANGS, type LessonLang } from "@/lib/content/schema";

/** AQ-6: one language of the hero's sample: the first lesson's quick answer, and where that lesson is in that language. */
export type HeroSample = { id: "en" | LessonLang; label: string; htmlLang: string; text: string; href: string };

/**
 * AQ-6 (2026-12-19, owner, MARKET = india-first): the hero shows the first lesson's quick answer in every language it
 * has been translated into. Pure: the caller passes the English answer and a lookup of the translations, so a language
 * without a translation (or with an empty answer) is simply left out and never shows a chip.
 */
export function heroSamples(id: string, englishAnswer: string, translated: (lang: LessonLang) => string | undefined): HeroSample[] {
  const english: HeroSample = { id: "en", label: "English", htmlLang: "en", text: englishAnswer, href: `/stop/${id}` };
  const others = LESSON_LANGS.flatMap((l): HeroSample[] => {
    const text = translated(l.id)?.trim();
    return text ? [{ id: l.id, label: l.label, htmlLang: l.htmlLang, text, href: `/stop/${id}/${l.id}` }] : [];
  });
  return englishAnswer.trim() ? [english, ...others] : others;
}
