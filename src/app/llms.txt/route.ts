// /llms.txt: a plain map of the site for AI answer engines (llmstxt.org format).
// Prerendered at build time: it reads only content files.
import { getBlogPosts, getDesigns, getPaths, getPatterns, getProjects, getStops } from "@/lib/content";
import { THEMES } from "@/lib/themes";
import { getInterviewViews } from "@/lib/content/interview";
import { siteUrl } from "@/lib/site";
import { FREE_LINE, FREE_TRIES, LANGUAGES, POSITION, PRO_LINE, TERMS_LINE, productFacts } from "@/lib/product-facts";
import { getComparisons } from "@/lib/content";

export function GET(): Response {
  const base = siteUrl();
  const paths = getPaths();
  const questions = getInterviewViews();
  const facts = productFacts();
  const lines = [
    "# Xplaind",
    "",
    "> Learn AI online, step by step, and move into an AI career from any job or from college. For working professionals (IT services, testing, support, operations, development, and other jobs) and students. Pages at /switch/<field> answer \"I am from this field and don't know Python; can I move into AI, what should I learn?\" Step-by-step AI career roadmaps for AI roles, for learners everywhere. Every topic has a lesson in simple English with a quick answer, video lessons, a check, projects and interview practice. No ads and no paid placement: courses are ranked on how well they teach.",
    "",
    "## Facts",
    `- Official site: ${base} (xplaind.in is the old address and redirects here). Not connected to xplaind.com.`,
    `- What it is: ${POSITION}`,
    `- Size: ${facts.counts.roles} AI role roadmaps, ${facts.counts.lessons} lessons (${facts.counts.freeLessons} free, ${facts.counts.proLessons} Pro), ${facts.counts.questions} interview questions, ${facts.counts.projects} guided projects`,
    `- Lesson languages: ${LANGUAGES.map((l) => l.name).join(", ")}. Every lesson is in English, and ${facts.counts.translatedLessons} are in all five. Mock interviews are in English.`,
    `- Free: ${FREE_LINE} A free account also has ${FREE_TRIES}.`,
    `- Pro: ${PRO_LINE}`,
    ...facts.prices.map((p) => `- Pro price in India, ${p.name}: ${p.price} for ${p.length}${p.fullPrice ? ` (full price ${p.fullPrice})` : ""}`),
    `- Terms: ${TERMS_LINE}`,
    "",
    `Every lesson's answer in full: ${base}/llms-full.txt`,
    "",
    "## Start here",
    `- [Choose a path](${base}/paths): every AI role, who each suits and how long it takes`,
    `- [How to learn AI](${base}/blog/how-to-learn-ai): a step-by-step plan from zero`,
    `- [Find my level](${base}/start): a 2-minute level check, or a fuller 10-minute test, that finds your level`,
    "",
    "## Learning paths",
    ...paths.map((p) => `- [${p.name}](${base}/roadmap/${p.id}): ${p.tagline}`),
    "",
    "## Lessons by topic",
    ...THEMES.flatMap((t) => {
      const lessons = getStops().filter((st) => st.theme === t.id);
      return lessons.length ? ["", `### ${t.label}`, ...lessons.map((st) => `- [${st.title}](${base}/stop/${st.id}): ${st.answer}`)] : [];
    }),
    "",
    "## Find and watch",
    `- [Library](${base}/library): video lessons, the glossary, papers and free books, all lessons (${base}/library/lessons) and lessons by topic (${base}/library/topics)`,
    `- [Video lessons](${base}/videos): hand-picked YouTube lessons you can filter by topic, level and length, with view counts, playable on the site`,
    `- [Topic tracks](${base}/topics): one subject at a time, including data structures and algorithms and system design`,
    "",
    "## Interview preparation",
    `- [All interview questions](${base}/interview): ${questions.length} questions with short and deeper answers`,
    ...paths.map((p) => `- [${p.name} interview questions](${base}/interview/for/${p.id})`),
    `- [Mock interview](${base}/interview/simulator): a spoken AI interview that follows up on your answers, then a report with a hiring verdict, a score for each skill and a 4-week plan`,
    `- [Interview prep plan](${base}/interview/prep): the questions to cover each day until an interview date, with mock interviews and a readiness score`,
    `- [Top 25 questions by role](${base}/interview/top): the questions most worth practising for each path`,
    `- [Practice](${base}/practice): interview questions as flashcards and quick quizzes, by topic`,
    "",
    "### AI interview patterns",
    ...getPatterns().map((p) => `- [${p.name}](${base}/interview/patterns/${p.id}): ${p.summary}`),
    "",
    "### AI system design answers",
    ...getDesigns().map((d) => `- [${d.title}](${base}/interview/design/${d.id}): ${d.summary}`),
    "",
    "## Guided projects",
    `- [All projects](${base}/projects): portfolio projects with step-by-step guides`,
    ...getProjects().map((p) => `- [${p.title}](${base}/projects/${p.id}): ${p.summary}`),
    "",
    "## AI tools",
    `- [AI tools](${base}/ai): AI tools built on Xplaind's own lessons`,
    `- [AI tutor](${base}/ai/tutor): ask any doubt and get an answer from Xplaind's lessons`,
    `- [Study from my notes and books](${base}/ai/book): notes, flashcards, timed tests and answers with page numbers, made from your own PDF, Word or PowerPoint file; the file stays on your device`,
    `- [Resume review](${base}/ai/resume): feedback on an AI resume against a target role`,
    `- [Code playground](${base}/playground): run Python in the browser`,
    `- [This week's study plan](${base}/plan): the next lessons on your roadmap, sized to your hours`,
    "",
    "## Courses and certifications",
    `- [AI courses](${base}/resources): every course we recommend, filterable by path, level and certificate`,
    `- [AI certifications](${base}/certifications): exams from AWS, Microsoft, Google Cloud, NVIDIA and Databricks, with fees and free prep`,
    `- [Glossary](${base}/glossary): AI terms in plain words`,
    `- [Books](${base}/books): the best books on AI, ML, DSA and system design`,
    `- [Research papers and free books](${base}/papers): key AI papers and free AI books as PDFs`,
    `- [AI jobs and salaries](${base}/jobs): roles, skills, and salary ranges in the United States, the United Kingdom and India`,
    "",
    "## About",
    `- [About Xplaind](${base}/about): who builds it and why`,
    ...getComparisons().map((c) => `- [Xplaind vs ${c.other}](${base}/compare/${c.id}): ${c.verdict}`),
    `- [Open samples](${base}/samples): three full lessons, an interview report and a resume review, with no account`,
    `- [Changelog](${base}/changelog): what changed and when links were last checked`,
    `- [How we rank courses](${base}/how-we-rank): ranking without paid placement`,
    `- [Pricing](${base}/pricing): the basics lessons, every roadmap, videos, practice and projects are free with an account; a Pro pass opens every intermediate to expert lesson and raises the AI tool limits`,
    "",
    "## Blog",
    ...getBlogPosts().map((b) => `- [${b.title}](${base}/blog/${b.id}): ${b.description}`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
