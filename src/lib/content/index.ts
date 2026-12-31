// The only way pages read editorial content (ED-8: content reaches the site only
// through the build). Loads once per process and throws if anything is invalid,
// so a bad file fails `next build` instead of reaching a visitor.
import fs from "node:fs";
import path from "node:path";
import { todayInIST } from "@/lib/dates";
import type { LevelId } from "@/lib/levels";
import { CONTENT_BUNDLE, TRANSLATIONS_BUNDLE } from "./bundle-file";
import { loadContent } from "./load";
import { isHumanName } from "./review";
import type { Bundle } from "./types";
import { validateBundle } from "./validate";
import type { SampleReport, BlogPost, CareerSwitch, Certification, Cheatsheet, InterviewPattern, SystemDesign, Testimonial, Channel, Goal, GlossaryTerm, GuidedProject, Drill, Lab, GuidedPaper, BuilderMission, LevelDefinition, PathStage, Resource, Stop, StageProject, StopTranslation, LessonLang } from "./schema";
import { LESSON_LANGS } from "./schema";
import type { Changelog, Comparison, ResumeSample, SearchAnswer, SearchAnswers } from "./site-schema";

let cached: Bundle | undefined;

/**
 * PAY-23: on the running server, the content this build already checked, as one file. Never during the build (which must
 * read and validate the files themselves), in development or in tests; without the file, the content is read as before.
 */
function builtBundle(): Bundle | undefined {
  if (process.env.NODE_ENV !== "production" || process.env.NEXT_PHASE === "phase-production-build" || !process.env.NEXT_RUNTIME) return undefined;
  const file = (name: string) => path.join(/* turbopackIgnore: true */ process.cwd(), name);
  try {
    if (!fs.existsSync(file(TRANSLATIONS_BUNDLE))) return undefined;
    const rest = JSON.parse(fs.readFileSync(file(CONTENT_BUNDLE), "utf8")) as Omit<Bundle, "translations">;
    let translations: Bundle["translations"] | undefined;
    return {
      ...rest,
      get translations() {
        return (translations ??= JSON.parse(fs.readFileSync(file(TRANSLATIONS_BUNDLE), "utf8")) as Bundle["translations"]);
      },
    };
  } catch {
    return undefined;
  }
}

export function getContent(): Bundle {
  if (cached) return cached;
  cached = builtBundle();
  if (cached) return cached;
  const root = path.join(/* turbopackIgnore: true */ process.cwd(), "content");
  const { bundle, issues } = loadContent(root);
  const launch = process.env.CONTENT_LAUNCH === "1";
  const all = [...issues, ...validateBundle(bundle, { today: todayInIST(), launch })];
  const errors = all.filter((i) => i.severity === "error");
  if (errors.length) {
    const lines = errors.map((e) => `  ${e.file}: ${e.message}`).join("\n");
    throw new Error(`Content is invalid (run "npm run content:validate"):\n${lines}`);
  }
  // IQ-6: a question no person has signed off is validated but never built into the site.
  cached = { ...bundle, interview: bundle.interview.filter((q) => isHumanName(q.data.reviewed_by)) };
  return cached;
}

export const getStops = (): Stop[] => getContent().stops.map((s) => s.data);
export const getStop = (id: string): Stop | undefined => getStops().find((s) => s.id === id);
/** LT-1: a lesson in another language, if there is one. */
export const getTranslation = (id: string, lang: string): StopTranslation | undefined =>
  getContent().translations.find((t) => t.data.id === id && t.data.lang === lang)?.data;
/**
 * BC-1: a lesson's idea in plain words in every language it is written in, English first, for the bridge card.
 * `full` adds text from inside the lesson (PAY-23: only LessonBody may ask for it; other pages are public).
 */
export function lessonBridge(id: string, full = false): { id: string; label: string; htmlLang: string; text: string; trapAnswer?: string }[] {
  const stop = getStop(id);
  if (!stop) return [];
  return [
    { id: "en", label: "English", htmlLang: "en", text: stop.answer },
    ...LESSON_LANGS.flatMap((l) => {
      const t = getTranslation(id, l.id);
      return t ? [{ id: l.id, label: l.label, htmlLang: l.htmlLang, text: (full && t.explain_in_interview?.answer) || t.answer, ...(full && t.explain_in_interview ? { trapAnswer: t.explain_in_interview.follow_up_answer } : {}) }] : [];
    }),
  ];
}

/** LT-1: the languages a lesson can be read in besides English. */
export const translationLangs = (id: string): LessonLang[] => getContent().translations.filter((t) => t.data.id === id).map((t) => t.data.lang);

/**
 * LT-1 and SE-9 (2026-11-18, site review): the language versions of a lesson for search engines, keyed by
 * a valid language code (ta, hi, ta-Latn, hi-Latn; "tanglish" and "hinglish" are not codes search
 * engines know), with the English lesson as x-default. Empty when the lesson has no translation.
 */
export function lessonAlternates(id: string): Record<string, string> {
  const langs = translationLangs(id);
  if (!langs.length) return {};
  const code = (l: LessonLang) => LESSON_LANGS.find((x) => x.id === l)!.htmlLang;
  return Object.fromEntries([["en", `/stop/${id}`], ["x-default", `/stop/${id}`], ...langs.map((l) => [code(l), `/stop/${id}/${l}`])]);
}
export const getResource = (id: string): Resource | undefined =>
  getContent().resources.find((r) => r.data.id === id)?.data;
export const getLevel = (id: LevelId): LevelDefinition | undefined =>
  getContent().levels.find((l) => l.data.id === id)?.data;

export const GENAI_PATH_ID = "genai-engineer";

/** GP-3: guided projects, in path order then file order. */
export const getProjects = (): GuidedProject[] => getContent().projects.map((p) => p.data);
export const getProject = (id: string): GuidedProject | undefined => getProjects().find((p) => p.id === id);
/** EX-2, EX-3: the expert tier's drills and labs. */
export const getDrills = (): Drill[] => getContent().drills.map((d) => d.data);
export const getDrill = (id: string): Drill | undefined => getDrills().find((d) => d.id === id);
export const getLabs = (): Lab[] => getContent().labs.map((l) => l.data);
export const getLab = (id: string): Lab | undefined => getLabs().find((l) => l.id === id);
/** EX-7, EX-8: guided papers and builder missions. */
export const getGuidedPapers = (): GuidedPaper[] => getContent().papers.map((p) => p.data);
export const getGuidedPaper = (id: string): GuidedPaper | undefined => getGuidedPapers().find((p) => p.id === id);
export const getMissions = (): BuilderMission[] => getContent().missions.map((m) => m.data);
export const getMission = (id: string): BuilderMission | undefined => getMissions().find((m) => m.id === id);

/** The path stages that link a guided project (GP-4). */
export const stagesWithGuide = (projectId: string): { path: Goal; stageId: string; stageTitle: string }[] =>
  getPaths().flatMap((path) =>
    pathStages(path)
      .filter((st) => st.guide === projectId)
      .map((st) => ({ path, stageId: st.id, stageTitle: st.title })),
  );

/** Paths in the order the chooser shows them. */
export const getPaths = (): Goal[] => getContent().goals.map((g) => g.data).sort((a, b) => a.rank - b.rank);
export const getPath = (id: string): Goal | undefined => getPaths().find((g) => g.id === id);

/** A stage with its name filled in from levels.yaml on a path laid out by level. */
export type ResolvedStage = Omit<PathStage, "title" | "summary"> & { title: string; summary: string; project?: StageProject };

export function pathStages(path: Goal): ResolvedStage[] {
  return path.stages.map((st) => {
    const level = path.layout === "levels" ? getLevel(st.id as LevelId) : undefined;
    return { ...st, title: st.title ?? level?.name ?? st.id, summary: st.summary ?? level?.can_do ?? "" };
  });
}

/** Every lesson on a path, in the order a learner takes them. */
export function pathLessons(pathId: string): Stop[] {
  const path = getPath(pathId);
  if (!path) return [];
  const byId = new Map(getStops().map((s) => [s.id, s]));
  return path.stages.flatMap((st) => st.lessons.map((id) => byId.get(id)!));
}

/** The paths a lesson sits on, in chooser order. */
export const pathsWithLesson = (lessonId: string): Goal[] =>
  getPaths().filter((p) => p.stages.some((st) => st.lessons.includes(lessonId)));

/** The Generative AI & LLM Engineer path's lessons, in ladder order. */
export const getStopsInOrder = (): Stop[] => pathLessons(GENAI_PATH_ID);

/** Glossary terms, A to Z. */
export const getGlossary = (): GlossaryTerm[] =>
  getContent()
    .glossary.map((g) => g.data)
    .sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));

/** Lessons that list a term among their key terms, in library order. */
export const lessonsWithTerm = (termId: string): Stop[] => getStops().filter((s) => s.key_terms.includes(termId));

/** SW-1: moving into AI from a current field. IT fields first, then other jobs, students last (SW-3: the secondary audience). */
const SWITCH_LAST = ["other-jobs", "student"];
export const getSwitches = (): CareerSwitch[] =>
  getContent()
    .switches.map((w) => w.data)
    .sort((a, b) => SWITCH_LAST.indexOf(a.id) - SWITCH_LAST.indexOf(b.id) || a.id.localeCompare(b.id));
export const getSwitch = (id: string): CareerSwitch | undefined => getSwitches().find((w) => w.id === id);

/** Certifications, entry level first, then by provider. */
export const getCertifications = (): Certification[] =>
  getContent()
    .certifications.map((c) => c.data)
    .sort((a, b) => a.level.localeCompare(b.level) || a.provider.localeCompare(b.provider));

/** Featured YouTube channels, in the order the editor set. */
export const getChannels = (): Channel[] => getContent().channels.map((c) => c.data).sort((a, b) => a.rank - b.rank);

/** Blog posts, newest first. */
export const getBlogPosts = (): BlogPost[] =>
  getContent()
    .blog.map((b) => b.data)
    .sort((a, b) => b.published_on.localeCompare(a.published_on) || a.title.localeCompare(b.title));
export const getBlogPost = (id: string): BlogPost | undefined => getBlogPosts().find((b) => b.id === id);

/** SE-2: the newest review date across lessons: the site's "last updated", and its year. */
export const contentUpdatedOn = (): string => getStops().reduce((m, s) => (s.reviewed_on > m ? s.reviewed_on : m), "2026-01-01");

/** CS-1: cheatsheets, by title. */
export const getCheatsheets = (): Cheatsheet[] =>
  getContent()
    .cheatsheets.map((c) => c.data)
    .sort((a, b) => a.title.localeCompare(b.title, "en"));
export const getCheatsheet = (id: string): Cheatsheet | undefined => getCheatsheets().find((c) => c.id === id);

/** SO-1: what real users said, in file order. */
export const getTestimonials = (): Testimonial[] => getContent().testimonials.map((t) => t.data);

/** VD-1: public view counts by YouTube video id, with the day they were read. */
export const getVideoViews = (): { checkedOn: string; views: Record<string, number> } | null => {
  const v = getContent().videoViews;
  return v ? { checkedOn: v.checked_on, views: v.views } : null;
};

/** AQ-2: the labelled sample interview report (content/interview/sample-report.yaml). */
export const getSampleReport = (): SampleReport | null => getContent().sampleReport;

/** IP-1: interview patterns, in file order within each category. */
export const getPatterns = (): InterviewPattern[] => getContent().patterns.map((p) => p.data);
export const getPattern = (id: string): InterviewPattern | undefined => getPatterns().find((p) => p.id === id);
/** IP-2: worked system design answers. */
export const getDesigns = (): SystemDesign[] => getContent().designs.map((d) => d.data);
export const getDesign = (id: string): SystemDesign | undefined => getDesigns().find((d) => d.id === id);

/** VID-1: a lesson's own explainer video (the platform cut, hosted by us), once it is uploaded. */
export type ExplainerVideo = { url: string; poster?: string; seconds?: number; title: string; summary: string; date: string };
export const getExplainerVideo = (lessonId: string): ExplainerVideo | null => {
  const e = getContent().explainers.find((x) => x.data.id === lessonId)?.data;
  // The lesson plays the platform cut; it has no "start free" end card, since the learner is already here.
  return e?.video ? { ...e.video, title: e.title, summary: e.summary, date: e.reviewed_on } : null;
};

// ---- content/site (2026-12-28) ----
/** CP-1: a role's three flagship capstones, in order. */
export const roleCapstones = (pathId: string): GuidedProject[] => (getContent().site.capstones?.roles[pathId] ?? []).flatMap((id) => getProject(id) ?? []);
/** CP-1: what "production-ready" means for a capstone; empty for the other guided projects. */
export const acceptanceFor = (projectId: string): string[] => getContent().site.capstones?.acceptance[projectId] ?? [];
export const getComparisons = (): Comparison[] => getContent().site.comparisons?.pages ?? [];
export const getResumeSample = (): ResumeSample | null => getContent().site.resumeSample;
export const getChangelog = (): Changelog["entries"] => getContent().site.changelog?.entries ?? [];
/** SE-22: the answers for a page people reach from a search. */
export const getSearchAnswer = (page: keyof SearchAnswers["pages"]): SearchAnswer | null => getContent().site.answers?.pages[page] ?? null;
