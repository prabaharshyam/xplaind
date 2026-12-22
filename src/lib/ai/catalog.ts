// The lessons the model may link to, from the content files. Node only.
import { getContent, getStops } from "@/lib/content";
import type { LevelId } from "@/lib/levels";
import type { CatalogLesson, ChatReply } from "./features";

export const aiCatalog = (): CatalogLesson[] => getStops().map((s) => ({ id: s.id, title: s.title, level: s.level }));
export const lessonIds = (): Set<string> => new Set(getStops().map((s) => s.id));

/**
 * A lesson's title, goal and full text, for the learning companion. PAY-23: without a pass, a Pro lesson gives the tutor
 * only its open preview, so asking the tutor to read the lesson out is not a way round the pass.
 */
export function lessonForTutor(id: string, preview = false): { title: string; outcome: string; body: string; level: LevelId } | null {
  const s = getContent().stops.find((x) => x.data.id === id)?.data;
  return s ? { title: s.title, outcome: s.outcome, body: preview ? `${s.answer}\n\n${s.why_it_matters}` : s.body, level: s.level } : null;
}

/** A chat reply for the browser: lesson ids become links with titles. */
export function withTitles(r: ChatReply): { reply: string; follow_ups: string[]; lessons: { id: string; title: string }[] } {
  const stops = getStops();
  return {
    reply: r.reply,
    follow_ups: r.follow_ups,
    lessons: r.lesson_ids.flatMap((id) => {
      const s = stops.find((x) => x.id === id);
      return s ? [{ id, title: s.title }] : [];
    }),
  };
}
