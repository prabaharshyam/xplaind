// SE-21 (2026-12-28, site audit): the questions people ask before starting a roadmap, answered from its own content, so
// the page and its FAQPage data always match and never go stale. Node only.
import { roleCapstones, translationLangs } from "@/lib/content";
import { proOpen } from "@/lib/billing/config";
import { isFreeLesson } from "@/lib/lesson-access";
import type { PathView } from "@/lib/paths";
import { passLine } from "@/lib/product-facts";
import { SWITCH_HOURS, roughly } from "@/lib/switch";

const CODING = {
  none: "No. This role has no coding track.",
  some: "A little. You will read and change small pieces of code, and the roadmap links to free Python lessons.",
  yes: "Yes, in Python. If you are new to it, take the free Python lessons first. The roadmap lists them at the top.",
} as const;

export function roadmapFaq(view: PathView): { q: string; a: string }[] {
  const lessons = view.stages.flatMap((s) => s.lessons);
  const free = lessons.filter((l) => isFreeLesson(l)).length;
  const translated = lessons.filter((l) => translationLangs(l.id).length > 0).length;
  const capstones = roleCapstones(view.id);
  return [
    {
      q: `How long does the ${view.name} roadmap take?`,
      a: `At ${SWITCH_HOURS} hours a week, ${roughly(Math.ceil(view.counts.hours / SWITCH_HOURS))} for the main stages if you start from zero. You can skip what you already know.`,
    },
    { q: "Do I need to know coding?", a: CODING[view.coding] },
    {
      q: "What does it cost?",
      a: proOpen()
        ? `The roadmap itself is free to see. ${free} of its ${lessons.length} main lessons are free with an account. The rest come with a Pro pass: ${passLine()}. One payment, no auto-renewal, and a full refund within 7 days.`
        : "Every lesson on it is open.",
    },
    {
      q: "Which languages are the lessons in?",
      a: translated > 0 ? `All in English. ${translated} of the ${lessons.length} main lessons are also in Tamil, Hindi, Tanglish and Hinglish.` : "English.",
    },
    ...(capstones.length ? [{ q: "What will I build?", a: `Three projects to show an employer: ${capstones.map((c) => c.title).join("; ")}.` }] : []),
  ];
}
