// Site search over a small prebuilt index. Pure, so it runs in the browser and in tests.
export type SearchKind = "page" | "path" | "topic" | "lesson" | "question" | "term" | "course" | "post";
export type SearchItem = { k: SearchKind; t: string; h: string; s?: string };

export const KIND_LABEL: Record<SearchKind, string> = {
  page: "Page",
  path: "Roadmap",
  topic: "Topic",
  lesson: "Lesson",
  question: "Interview question",
  term: "Glossary",
  course: "Course",
  post: "Guide",
};

/** Pages, roadmaps and topics first, then lessons; the order breaks ties between equal scores. */
const KIND_ORDER: SearchKind[] = ["page", "path", "topic", "lesson", "post", "question", "term", "course"];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Small words people type in a question ("how to start with no coding") that would rule out every result. */
const SMALL = new Set(["a", "an", "the", "how", "what", "which", "where", "do", "does", "can", "i", "is", "are", "to", "with", "for", "in", "of", "my", "me"]);

/** VC-2: words that say how someone wants to learn, not what. They lift a match but never rule one out ("python basics"). */
const SOFT = new Set(["learn", "basic", "basics", "beginner", "beginners", "course", "courses", "tutorial", "tutorials", "lesson", "lessons"]);

export function search(items: readonly SearchItem[], query: string, limit = 12): SearchItem[] {
  const typed = norm(query).split(" ").filter(Boolean);
  const meant = typed.filter((w) => !SMALL.has(w));
  const needed = meant.filter((w) => !SOFT.has(w));
  const words = needed.length ? needed : meant.length ? meant : typed;
  const soft = needed.length ? meant.filter((w) => SOFT.has(w)) : [];
  // VC-2: Xplaind's own pages and lessons come before other sites' courses, unless the search asks for a course.
  const coursesLast = !typed.some((w) => w === "course" || w === "courses");
  if (words.length === 0) return [];
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of items) {
    const title = ` ${norm(item.t)} `;
    const sub = ` ${norm(item.s ?? "")} `;
    let score = 0;
    let all = true;
    for (const w of words) {
      if (title.includes(` ${w} `)) score += 4;
      else if (title.includes(` ${w}`)) score += 3;
      else if (title.includes(w)) score += 1;
      else if (sub.includes(` ${w}`)) score += 1;
      else {
        all = false;
        break;
      }
    }
    if (!all) continue;
    for (const w of soft) score += title.includes(` ${w}`) ? 3 : sub.includes(` ${w}`) ? 1 : 0;
    if (title.trim() === typed.join(" ")) score += 6;
    scored.push({ item, score });
  }
  return scored
    .sort((a, b) => (coursesLast ? Number(a.item.k === "course") - Number(b.item.k === "course") : 0) || b.score - a.score || KIND_ORDER.indexOf(a.item.k) - KIND_ORDER.indexOf(b.item.k) || a.item.t.length - b.item.t.length)
    .slice(0, limit)
    .map((x) => x.item);
}

/** Where to send someone whose search found nothing: a way in to everything, and a person to ask. */
const FALLBACK = ["/paths", "/library", "/contact"];
export const whenNothingFound = (items: readonly SearchItem[]): SearchItem[] => FALLBACK.flatMap((h) => items.find((i) => i.k === "page" && i.h === h) ?? []);
