// /llms-full.txt: every lesson's plain answer, why it matters and its flashcards, so AI
// answer engines can quote Xplaind accurately and link to the lesson (SE-7). Prerendered.
import { getPaths, getStops } from "@/lib/content";
import { proOpen } from "@/lib/billing/config";
import { isBasicsLevel } from "@/lib/lesson-access";
import { siteUrl } from "@/lib/site";
import { themeOf } from "@/lib/themes";

export function GET(): Response {
  const base = siteUrl();
  const locked = proOpen(); // PAY-23: a Pro lesson gives its answer and why it matters, never its paid text.
  const roleOf = new Map<string, string[]>();
  for (const p of getPaths()) for (const st of p.stages) for (const id of st.lessons) roleOf.set(id, [...(roleOf.get(id) ?? []), p.name]);
  const blocks = getStops().map((s) =>
    [
      `## ${s.title}`,
      `URL: ${base}/stop/${s.id}`,
      `Topic: ${themeOf(s.theme).label}. Level: ${s.level}. Time: about ${s.hours} ${s.hours === 1 ? "hour" : "hours"}.${roleOf.get(s.id) ? ` Roadmaps: ${roleOf.get(s.id)!.join(", ")}.` : ""}`,
      "",
      `Answer: ${s.answer}`,
      "",
      `Why it matters: ${s.why_it_matters}`,
      ...(locked && !isBasicsLevel(s.level) ? ["", "The full lesson is part of Xplaind Pro."] : s.flashcards.length ? ["", "Questions and answers:", ...s.flashcards.map((c) => `- Q: ${c.q}\n  A: ${c.a}`)] : []),
    ].join("\n"),
  );
  const text = ["# Xplaind lessons", "", `> AI lessons in simple English from ${base}, with a quick answer for each${locked ? ", and flashcards for the free basics lessons" : " and flashcards"}.`, "", ...blocks].join("\n\n");
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
