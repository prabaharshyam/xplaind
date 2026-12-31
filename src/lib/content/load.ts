// Reads content/ from disk and checks each file against its schema.
// Node only. Never throws for bad content: problems come back as issues so the
// validator can list all of them at once.
import { SITE_FILES } from "./site-schema";
import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import type { z } from "zod";
import { Explainer,
  BlogFrontmatter,
  Book,
  CareerSwitch,
  Certification,
  Channel,
  GlossaryTerm,
  Cheatsheet,
  TestimonialsFile,
  VideoViewsFile,
  SampleReport,
  InterviewPattern,
  SystemDesign,
  GuidedProject,
  Drill,
  Lab,
  GuidedPaper,
  BuilderMission,
  CheckQuestion,
  Goal,
  InterviewQuestion,
  LevelsFile,
  PlacementQuestion,
  Resource,
  StopFrontmatter,
  StopTranslation,
} from "./schema";
import { type Bundle, type Entry, type Issue, emptyBundle } from "./types";

const RULE_PREFIX = /^([A-Z]{2}-\d+):\s*/;

export function zodToIssues(file: string, error: z.ZodError): Issue[] {
  return error.issues.map((i) => {
    const where = i.path.length ? `${i.path.join(".")}: ` : "";
    const rule = RULE_PREFIX.exec(i.message)?.[1];
    return {
      severity: "error" as const,
      file,
      rule,
      message: `${where}${i.message.replace(RULE_PREFIX, "")}`,
    };
  });
}

function listFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return (fs.readdirSync(dir, { recursive: true }) as string[])
    .filter((rel) => {
      const base = path.basename(rel);
      if (base.startsWith(".") || base.toLowerCase() === "readme.md") return false;
      return fs.statSync(path.join(dir, rel)).isFile();
    })
    .sort();
}

function readYaml(abs: string, rel: string, issues: Issue[]): unknown | undefined {
  try {
    return parseYaml(fs.readFileSync(abs, "utf8"));
  } catch (e) {
    issues.push({ severity: "error", file: rel, message: `YAML could not be read: ${(e as Error).message.split("\n")[0]}` });
    return undefined;
  }
}

function loadYamlDir<S extends z.ZodType<{ id: string }>>(
  root: string,
  sub: string,
  schema: S,
  issues: Issue[],
): Entry<z.output<S>>[] {
  const out: Entry<z.output<S>>[] = [];
  for (const rel of listFiles(path.join(root, sub))) {
    const file = `${sub}/${rel}`;
    if (!/\.ya?ml$/.test(rel)) {
      issues.push({ severity: "error", file, message: "unexpected file type here; use a .yaml file" });
      continue;
    }
    const raw = readYaml(path.join(root, file), file, issues);
    if (raw === undefined) continue;
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      issues.push(...zodToIssues(file, parsed.error));
      continue;
    }
    const stem = path.basename(rel).replace(/\.ya?ml$/, "");
    if (parsed.data.id !== stem) {
      issues.push({ severity: "error", file, message: `id "${parsed.data.id}" must match the file name "${stem}"` });
    }
    out.push({ file, data: parsed.data });
  }
  return out;
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/;

function loadStops(root: string, issues: Issue[]): Bundle["stops"] {
  const out: Bundle["stops"] = [];
  for (const rel of listFiles(path.join(root, "stops"))) {
    const file = `stops/${rel}`;
    if (!rel.endsWith(".mdx")) {
      issues.push({ severity: "error", file, message: "unexpected file type here; use a .mdx file" });
      continue;
    }
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const match = FRONTMATTER.exec(text);
    if (!match) {
      issues.push({ severity: "error", file, message: "no frontmatter found; the file must start with a --- block" });
      continue;
    }
    let raw: unknown;
    try {
      raw = parseYaml(match[1]);
    } catch (e) {
      issues.push({ severity: "error", file, message: `frontmatter YAML could not be read: ${(e as Error).message.split("\n")[0]}` });
      continue;
    }
    const parsed = StopFrontmatter.safeParse(raw);
    if (!parsed.success) {
      issues.push(...zodToIssues(file, parsed.error));
      continue;
    }
    const [dirLevel, ...restParts] = rel.split(/[\\/]/);
    const stem = path.basename(rel, ".mdx");
    if (restParts.length !== 1 || dirLevel !== parsed.data.level) {
      issues.push({ severity: "error", file, message: `a ${parsed.data.level} stop belongs at stops/${parsed.data.level}/${parsed.data.id}.mdx` });
    } else if (stem !== parsed.data.id) {
      issues.push({ severity: "error", file, message: `id "${parsed.data.id}" must match the file name "${stem}"` });
    }
    out.push({ file, data: { ...parsed.data, body: (match[2] ?? "").trim() } });
  }
  return out;
}

/** LT-1: content/translations/<lang>/<id>.mdx, a lesson in another language. */
function loadTranslations(root: string, issues: Issue[]): Bundle["translations"] {
  const out: Bundle["translations"] = [];
  const dir = path.join(root, "translations");
  if (!fs.existsSync(dir)) return out;
  for (const rel of listFiles(dir)) {
    const file = `translations/${rel}`;
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const match = FRONTMATTER.exec(text);
    if (!match) {
      issues.push({ severity: "error", file, message: "no frontmatter found; the file must start with a --- block" });
      continue;
    }
    let raw: unknown;
    try {
      raw = parseYaml(match[1]);
    } catch (e) {
      issues.push({ severity: "error", file, message: `frontmatter YAML could not be read: ${(e as Error).message.split("\n")[0]}` });
      continue;
    }
    const parsed = StopTranslation.safeParse(raw);
    if (!parsed.success) {
      issues.push(...zodToIssues(file, parsed.error));
      continue;
    }
    const [dirLang, ...restParts] = rel.split(/[\\/]/);
    if (restParts.length !== 1 || dirLang !== parsed.data.lang || path.basename(rel, ".mdx") !== parsed.data.id) {
      issues.push({ severity: "error", file, message: `a ${parsed.data.lang} translation of "${parsed.data.id}" belongs at translations/${parsed.data.lang}/${parsed.data.id}.mdx` });
    }
    out.push({ file, data: { ...parsed.data, body: (match[2] ?? "").trim() } });
  }
  return out;
}

function loadBlog(root: string, issues: Issue[]): Bundle["blog"] {
  const out: Bundle["blog"] = [];
  for (const rel of listFiles(path.join(root, "blog"))) {
    const file = `blog/${rel}`;
    if (!rel.endsWith(".mdx")) {
      issues.push({ severity: "error", file, message: "unexpected file type here; use a .mdx file" });
      continue;
    }
    const match = FRONTMATTER.exec(fs.readFileSync(path.join(root, file), "utf8"));
    if (!match) {
      issues.push({ severity: "error", file, message: "no frontmatter found; the file must start with a --- block" });
      continue;
    }
    let raw: unknown;
    try {
      raw = parseYaml(match[1]);
    } catch (e) {
      issues.push({ severity: "error", file, message: `frontmatter YAML could not be read: ${(e as Error).message.split("\n")[0]}` });
      continue;
    }
    const parsed = BlogFrontmatter.safeParse(raw);
    if (!parsed.success) {
      issues.push(...zodToIssues(file, parsed.error));
      continue;
    }
    const stem = path.basename(rel, ".mdx");
    if (stem !== parsed.data.id) issues.push({ severity: "error", file, message: `id "${parsed.data.id}" must match the file name "${stem}"` });
    out.push({ file, data: { ...parsed.data, body: (match[2] ?? "").trim() } });
  }
  return out;
}

function loadLevels(root: string, issues: Issue[]): Bundle["levels"] {
  const file = "levels/levels.yaml";
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) {
    issues.push({ severity: "error", file, message: "file is missing" });
    return [];
  }
  const raw = readYaml(abs, file, issues);
  if (raw === undefined) return [];
  const parsed = LevelsFile.safeParse(raw);
  if (!parsed.success) {
    issues.push(...zodToIssues(file, parsed.error));
    return [];
  }
  return parsed.data.levels.map((data) => ({ file, data }));
}

function loadTestimonials(root: string, issues: Issue[]): Bundle["testimonials"] {
  const file = "testimonials/testimonials.yaml";
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) return [];
  const raw = readYaml(abs, file, issues);
  if (raw === undefined) return [];
  const parsed = TestimonialsFile.safeParse(raw);
  if (!parsed.success) {
    issues.push(...zodToIssues(file, parsed.error));
    return [];
  }
  return parsed.data.testimonials.map((data) => ({ file, data }));
}

function loadVideoViews(root: string, issues: Issue[]): Bundle["videoViews"] {
  const file = "video-views.yaml";
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) return null;
  const raw = readYaml(abs, file, issues);
  if (raw === undefined) return null;
  const parsed = VideoViewsFile.safeParse(raw);
  if (!parsed.success) {
    issues.push(...zodToIssues(file, parsed.error));
    return null;
  }
  return parsed.data;
}

/** A set that lives in one file; null when the file is missing or wrong (the issue says why). */
function loadOne<T extends z.ZodType>(root: string, file: string, schema: T, issues: Issue[]): z.infer<T> | null {
  const abs = path.join(root, file);
  if (!fs.existsSync(abs)) return null;
  const raw = readYaml(abs, file, issues);
  if (raw === undefined) return null;
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    issues.push(...zodToIssues(file, parsed.error));
    return null;
  }
  return parsed.data;
}

export function loadContent(root: string): { bundle: Bundle; issues: Issue[] } {
  const issues: Issue[] = [];
  const bundle = emptyBundle();
  if (!fs.existsSync(root)) {
    issues.push({ severity: "error", file: root, message: "content folder not found" });
    return { bundle, issues };
  }
  bundle.goals = loadYamlDir(root, "goals", Goal, issues);
  bundle.levels = loadLevels(root, issues);
  bundle.stops = loadStops(root, issues);
  bundle.resources = loadYamlDir(root, "resources", Resource, issues);
  bundle.placement = loadYamlDir(root, "questions/placement", PlacementQuestion, issues);
  bundle.checks = loadYamlDir(root, "questions/checks", CheckQuestion, issues);
  bundle.interview = loadYamlDir(root, "questions/interview", InterviewQuestion, issues);
  bundle.books = loadYamlDir(root, "books", Book, issues);
  bundle.glossary = loadYamlDir(root, "glossary", GlossaryTerm, issues);
  bundle.certifications = loadYamlDir(root, "certifications", Certification, issues);
  bundle.switches = loadYamlDir(root, "switch", CareerSwitch, issues);
  bundle.channels = loadYamlDir(root, "channels", Channel, issues);
  bundle.blog = loadBlog(root, issues);
  bundle.projects = loadYamlDir(root, "projects", GuidedProject, issues);
  bundle.drills = loadYamlDir(root, "drills", Drill, issues);
  bundle.labs = loadYamlDir(root, "labs", Lab, issues);
  bundle.papers = loadYamlDir(root, "papers", GuidedPaper, issues);
  bundle.missions = loadYamlDir(root, "builder", BuilderMission, issues);
  bundle.cheatsheets = loadYamlDir(root, "cheatsheets", Cheatsheet, issues);
  bundle.explainers = loadYamlDir(root, "explainers", Explainer, issues);
  bundle.testimonials = loadTestimonials(root, issues);
  bundle.videoViews = loadVideoViews(root, issues);
  bundle.sampleReport = loadOne(root, "interview/sample-report.yaml", SampleReport, issues);
  bundle.site = {
    capstones: loadOne(root, SITE_FILES.capstones.file, SITE_FILES.capstones.schema, issues),
    comparisons: loadOne(root, SITE_FILES.comparisons.file, SITE_FILES.comparisons.schema, issues),
    resumeSample: loadOne(root, SITE_FILES.resumeSample.file, SITE_FILES.resumeSample.schema, issues),
    changelog: loadOne(root, SITE_FILES.changelog.file, SITE_FILES.changelog.schema, issues),
    answers: loadOne(root, SITE_FILES.answers.file, SITE_FILES.answers.schema, issues),
  };
  bundle.patterns = loadYamlDir(root, "interview/patterns", InterviewPattern, issues);
  bundle.designs = loadYamlDir(root, "interview/designs", SystemDesign, issues);
  bundle.translations = loadTranslations(root, issues);
  return { bundle, issues };
}
