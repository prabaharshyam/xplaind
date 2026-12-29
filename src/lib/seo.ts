// SE-3: one way to describe a page to search engines, AI answer engines and link previews.
import type { Metadata } from "next";

/** Trims to a length search results show in full, ending on a whole word. */
export function clip(text: string, max = 155): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "")}…`;
}

/**
 * CR-2: a search description that ends on a whole sentence where it can, so results read as finished answers
 * instead of stopping mid-thought. Falls back to clip() when the first sentences are too short or too long.
 */
export function clipSentences(text: string, max = 155, min = 70): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  // A sentence ends at . ? ! or the Hindi danda, before a space and anything but a small letter ("e.g. rag" is no end).
  const ends = [...t.slice(0, max + 1).matchAll(/(?<!\b(?:e\.g|i\.e|vs|etc))[.?!।](?= [^\p{Ll}])/gu)].map((m) => m.index + 1);
  const end = ends.at(-1) ?? 0;
  return end >= min ? t.slice(0, end) : clip(t, max);
}

const BRAND = " | Xplaind";

/**
 * SE-8: picks the most descriptive title that still shows in full in a search result (about 60
 * characters). Give the variants longest-first: the first one that fits wins, because the words
 * people search with matter more than the brand; " | Xplaind" is added only when it still fits.
 */
export function fitTitle(variants: string[]): { text: string; brand: boolean } {
  const pick = variants.find((v) => v.length <= 60);
  if (pick) return { text: pick, brand: pick.length + BRAND.length <= 60 };
  return { text: clip(variants[variants.length - 1], 60), brand: false };
}

/** SE-8: a name in the middle of a sentence: "data structures and algorithms", but "AI basics" and "RAG" keep their capitals. */
export function inSentence(text: string): string {
  return /^[A-Z][a-z]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
}

const SMALL = new Set(["a", "an", "and", "as", "at", "by", "for", "from", "in", "of", "on", "or", "the", "to", "vs", "with"]);

/** SE-8: "Retrieval and RAG" from "Retrieval and RAG", "Data Structures and Algorithms" from "Data structures and algorithms", for titles. */
export function titleCase(text: string): string {
  return text
    .split(" ")
    .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

/** SE-8: title variants for a role roadmap, longest first. */
export function roadmapTitles(name: string, year: string): string[] {
  return [
    `${name} Roadmap ${year}: Step by Step to Job-Ready`,
    `${name} Roadmap ${year}: Step by Step`,
    `${name} Roadmap ${year}`,
    `${name} Roadmap`,
  ];
}

/** CR-2: title variants for a translated lesson, longest first. Each names its language, so no two pages share a title. */
export function translatedTitles(title: string, language: string): string[] {
  return [`${title}: explained in ${language}`, `${title} in ${language}`, `${title} (${language})`, `${clip(title, 57 - language.length)} (${language})`];
}

/**
 * Title, description, canonical address and share-preview tags for a page. `title` is the
 * page's own name, or several from longest to shortest (see fitTitle); the layout adds
 * " | Xplaind" unless the title would then be too long.
 */
export function pageMeta({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  modifiedTime,
  ownImage = false,
}: {
  title: string | string[];
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** SE-17: the page has its own opengraph-image file; leave the share picture to it. */
  ownImage?: boolean;
}): Metadata {
  const image = ownImage ? {} : { images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Xplaind" }] };
  const desc = clipSentences(description);
  // Search results show about 60 characters of a title; keep the brand only when it fits.
  const fit = fitTitle(Array.isArray(title) ? title : [title]);
  const share = Array.isArray(title) ? title[0] : title;
  return {
    title: fit.brand ? fit.text : { absolute: fit.text },
    description: desc,
    alternates: { canonical: path },
    openGraph: {
      title: share,
      description: desc,
      url: path,
      type,
      // SE-17 (2026-11-18, site review): setting openGraph here replaces the parent's, picture included, so a
      // page without its own opengraph-image file carries the site's share picture.
      ...image,
      ...(type === "article" ? { publishedTime, modifiedTime } : {}),
    },
    twitter: { card: "summary_large_image", title: share, description: desc, ...(ownImage ? {} : { images: ["/opengraph-image"] }) },
  };
}
