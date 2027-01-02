import type { SiteContent } from "./site-schema";
import type { Explainer, CareerSwitch,
  BlogPost,
  Book,
  Certification,
  Channel,
  CheckQuestion,
  Goal,
  GlossaryTerm,
  Cheatsheet,
  Testimonial,
  VideoViews,
  SampleReport,
  InterviewPattern,
  SystemDesign,
  GuidedProject,
  Drill,
  Lab,
  GuidedPaper,
  BuilderMission,
  InterviewQuestion,
  LevelDefinition,
  PlacementQuestion,
  Resource,
  Stop,
  StopTranslation,
} from "./schema";

export type Severity = "error" | "warning";

export type Issue = {
  severity: Severity;
  /** Path relative to the content root, or a short label such as "levels". */
  file: string;
  message: string;
  /** Requirement ID from the PRD when the message carries one, for example "ED-1". */
  rule?: string;
};

export type Entry<T> = { file: string; data: T };

export type Bundle = {
  goals: Entry<Goal>[];
  levels: Entry<LevelDefinition>[];
  stops: Entry<Stop>[];
  resources: Entry<Resource>[];
  placement: Entry<PlacementQuestion>[];
  checks: Entry<CheckQuestion>[];
  interview: Entry<InterviewQuestion>[];
  books: Entry<Book>[];
  glossary: Entry<GlossaryTerm>[];
  certifications: Entry<Certification>[];
  switches: Entry<CareerSwitch>[];
  channels: Entry<Channel>[];
  blog: Entry<BlogPost>[];
  projects: Entry<GuidedProject>[];
  /** EX-2, EX-3: practice for the expert tier. */
  drills: Entry<Drill>[];
  labs: Entry<Lab>[];
  /** EX-7, EX-8 */
  papers: Entry<GuidedPaper>[];
  missions: Entry<BuilderMission>[];
  cheatsheets: Entry<Cheatsheet>[];
  explainers: Entry<Explainer>[];
  testimonials: Entry<Testimonial>[];
  /** VD-1: view counts for video lessons, or null when the file is missing. */
  videoViews: VideoViews | null;
  /** AQ-2: the labelled sample interview report, or null when the file is missing. */
  sampleReport: SampleReport | null;
  /** CP-1, CP-3, OL-1, CL-1: the one-file sets under content/site. */
  site: SiteContent;
  patterns: Entry<InterviewPattern>[];
  designs: Entry<SystemDesign>[];
  /** LT-1: translated lessons. */
  translations: Entry<StopTranslation>[];
};

export const emptyBundle = (): Bundle => ({
  goals: [],
  levels: [],
  stops: [],
  resources: [],
  placement: [],
  checks: [],
  interview: [],
  books: [],
  glossary: [],
  certifications: [],
  switches: [],
  channels: [],
  blog: [],
  projects: [],
  drills: [],
  labs: [],
  papers: [],
  missions: [],
  cheatsheets: [],
  explainers: [],
  testimonials: [],
  videoViews: null,
  sampleReport: null,
  site: { capstones: null, comparisons: null, resumeSample: null, changelog: null, answers: null },
  patterns: [],
  designs: [],
  translations: [],
});
