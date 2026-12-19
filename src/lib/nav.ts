// NV-1 and NV-2: the main menu's groups and "you are here". Type-only imports, so it is safe anywhere.
import type { IconName } from "@/lib/themes";
import type { Tone } from "@/lib/tones";

/** UX-3, UX-13: each menu item has an icon on a soft tile in its tool's colour (src/lib/tones.ts). */
export type NavTone = Tone;
type Item = {
  href: string;
  label: string;
  note: string;
  icon: IconName;
  tone: NavTone;
};
type Group = { id: string; label: string; items: Item[] };

/** NV-1: the main menu, grouped by what the visitor wants to do. */
/* AQ-3 (2026-12-19, owner: "Yes, build AQ-3"): two menus and Pricing, one story. Learn the role with a roadmap, then
   get ready for the interview with Zarina. Xplorables is a card on Library; the plan, Proof Sprint, jobs, certifications
   and the AI Studio tools left the menu but keep their pages, the footer or /explore, search and the signed-in app rail.
   Earlier: NV-13 (fewer entries), LY-4 (Xplorables in Learn), NV-10 (four groups). */
export const NAV_GROUPS: Group[] = [
  {
    id: "roadmaps",
    label: "Roadmaps",
    items: [
      // SW-2 (2026-12-01): working professionals start from their current field.
      { href: "/switch", label: "Switch to AI", note: "From the job you have now", icon: "compass", tone: "teal" },
      { href: "/paths", label: "All roadmaps", note: "A step-by-step path for each AI role", icon: "map", tone: "teal" },
      // LY-2: Library and Topics are one page; "By topic" is a view inside it. AQ-3: Xplorables is a card on it.
      { href: "/library", label: "Library", note: "Videos, glossary, papers and Xplorables", icon: "table", tone: "sky" },
      { href: "/projects", label: "Projects", note: "Guided builds for your portfolio", icon: "rocket", tone: "amber" },
    ],
  },
  {
    // IP-3, PS-1: the mock interview and the resume review are what people pay for.
    id: "interview",
    label: "Interview",
    items: [
      { href: "/interview/simulator", label: "Mock interview with Zarina", note: "Answer out loud, get a scored report", icon: "mic", tone: "rose" },
      { href: "/ai/resume", label: "Resume review", note: "Fixes that get you shortlisted", icon: "cert", tone: "emerald" },
      { href: "/interview", label: "Question bank", note: "Questions with model answers", icon: "search", tone: "sky" },
      { href: "/interview/prep", label: "Prep plan", note: "A daily plan and your saved reports", icon: "map", tone: "emerald" },
    ],
  },
];

/* AQ-3: the pages that left the top menu. The signed-in app rail and tab bar still group them as before (APP-1), the
   footer and /explore list them, and toolTone() keeps their colours, so nothing falls back to teal by accident. */
const LEARN_ITEMS: Item[] = [
  ...NAV_GROUPS[0].items.slice(0, 3),
  // XP-1 (2026-12-09): interactive explainers.
  { href: "/xplorables", label: "Xplorables", note: "AI ideas you can move and try", icon: "bolt", tone: "sky" },
  NAV_GROUPS[0].items[3],
  { href: "/plan", label: "Stay on track", note: "Your weekly plan and reminders", icon: "target", tone: "amber" },
];
const CAREER_ITEMS: Item[] = [
  // SP-2 (2026-12-15): the monthly Proof Sprint.
  { href: "/sprint", label: "Proof Sprint", note: "Ship one AI project in 30 days", icon: "trophy", tone: "rose" },
  { href: "/jobs", label: "Jobs and salaries", note: "Pay, skills and live openings", icon: "star", tone: "amber" },
  { href: "/certifications", label: "Certifications", note: "Exam fees and prep courses", icon: "cert", tone: "sky" },
];
// NV-7 (owner request, 2026-11-13): the AI tools are part of Pro, so the group reads as a studio.
const AI_ITEMS: Item[] = [
  { href: "/ai/book", label: "Study from my notes & books", note: "Tests and flashcards from a PDF", icon: "book", tone: "amber" },
  { href: "/ai/tutor", label: "AI tutor", note: "Ask anything about AI", icon: "robot", tone: "teal" },
  { href: "/playground", label: "Code playground", note: "Run Python in your browser", icon: "code", tone: "sky" },
  { href: "/ai", label: "All AI tools and guides", note: "Every tool and guide", icon: "sparkles", tone: "teal" },
];
/** The app's sections (rail, tab bar, page names): the menu's two groups plus the pages that left it. */
const SECTIONS: Group[] = [
  { id: "learn", label: "Learn", items: LEARN_ITEMS },
  NAV_GROUPS[1],
  { id: "career", label: "Career", items: CAREER_ITEMS },
  { id: "ai", label: "AI Studio", items: AI_ITEMS },
];
/** Every named page, the menu's and the ones that left it, once each. */
export const MENU_ITEMS: Item[] = SECTIONS.flatMap((g) => g.items);

/**
 * NV-7: Pro has its own place, not inside a group: a link in the desktop bar and a card at the foot
 * of the phone menu. NV-8 (owner request, 2026-11-16): it is called "Pricing", not "Pro", and has no
 * dot, because "Pro" with a dot made learners think they were already subscribed. BIZ-1: prices are always public, so gateways and visitors see what is sold.
 */
export const PRO_LINK = {
  href: "/pricing",
  label: "Pricing",
  title: "Plans and pricing",
  note: "Mock interviews and resume reviews",
} as const;

/** UX-13: a tool's colour is the one its menu item has. */
export const toolTone = (href: string): Tone =>
  MENU_ITEMS.find((i) => i.href === href)?.tone ?? "teal";

export const under = (path: string, href: string) =>
  path === href || path.startsWith(`${href}/`);

/** Which app section the current page belongs to (rail, tab bar). Pure, for tests. */
export function activeSection(path: string): string | null {
  if (under(path, "/ai/resume")) return "interview";
  if (under(path, "/ai")) return "ai";
  if (
    under(path, "/roadmap") ||
    under(path, "/stop") ||
    under(path, "/start") ||
    under(path, "/resources") ||
    ["/videos", "/glossary", "/papers", "/topics"].some((h) =>
      under(path, h),
    )
  )
    return "learn";
  // IP-6: the flashcards and quick quiz are part of Interview → Questions now.
  if (under(path, "/interview") || under(path, "/practice")) return "interview";
  for (const g of SECTIONS)
    if (g.items.some((i) => under(path, i.href))) return g.id;
  return null;
}

/** Which top-menu group the current page belongs to, so the menu can say "you are here". Pure, for tests. */
export function activeGroup(path: string): string | null {
  const s = activeSection(path);
  return s === "learn" ? "roadmaps" : s === "interview" ? "interview" : null;
}

/**
 * NV-11: the phone tab bar for signed-in learners. APP-1 (2026-11-27): five places, matching the app rail; the menu
 * keeps the rest. Icons use the menu's own set.
 */
export const TABS = [
  { id: "home", href: "/dashboard", label: "Home", icon: "compass" },
  { id: "learn", href: "/paths", label: "Learn", icon: "map" },
  { id: "practice", href: "/practice", label: "Practice", icon: "check" },
  {
    id: "interview",
    href: "/interview/simulator",
    label: "Interview",
    icon: "mic",
  },
  { id: "ai", href: "/ai", label: "AI", icon: "sparkles" },
] as const satisfies readonly {
  id: string;
  href: string;
  label: string;
  icon: IconName;
}[];

/** Which tab the page belongs to, or null; and whether the bar stays out of the way on this page. Pure, for tests. */
export function activeTab(path: string): (typeof TABS)[number]["id"] | null {
  if (under(path, "/dashboard") || under(path, "/settings")) return "home";
  if (under(path, "/practice")) return "practice";
  const g = activeSection(path);
  return g === "learn" || g === "interview" || g === "ai" ? g : null;
}

/**
 * APP-1: the app rail (signed in, from 640 px). Each place opens its page; on hover or focus it also shows the
 * place's pages, taken from the menu so the two never disagree.
 */
type RailPage = {
  href: string;
  label: string;
  note: string;
  icon: IconName;
  tone: Tone;
};
type RailItem = {
  id: string;
  href: string;
  label: string;
  icon: IconName;
  tone: Tone;
  items: RailPage[];
};
const groupItems = (id: string): RailPage[] =>
  (SECTIONS.find((g) => g.id === id)?.items ?? []).map(
    ({ href, label, note, icon, tone }) => ({ href, label, note, icon, tone }),
  );
export const RAIL: RailItem[] = [
  {
    id: "home",
    href: "/dashboard",
    label: "Home",
    icon: "compass",
    tone: "teal",
    items: [],
  },
  {
    id: "learn",
    href: "/paths",
    label: "Learn",
    icon: "map",
    tone: "teal",
    items: groupItems("learn"),
  },
  {
    id: "practice",
    href: "/practice",
    label: "Practice",
    icon: "check",
    tone: "emerald",
    items: [
      {
        href: "/practice",
        label: "Flashcards and quizzes",
        note: "Answer, check yourself, rate it",
        icon: "check",
        tone: "emerald",
      },
      {
        href: "/interview",
        label: "Questions",
        note: "500 questions with answers",
        icon: "search",
        tone: "sky",
      },
      {
        href: "/playground",
        label: "Code playground",
        note: "Run Python in your browser",
        icon: "code",
        tone: "sky",
      },
    ],
  },
  {
    id: "interview",
    href: "/interview/simulator",
    label: "Interview",
    icon: "mic",
    tone: "rose",
    items: groupItems("interview"),
  },
  {
    id: "ai",
    href: "/ai",
    label: "AI Studio",
    icon: "sparkles",
    tone: "sky",
    items: groupItems("ai"),
  },
  {
    id: "career",
    href: "/jobs",
    label: "Career",
    icon: "star",
    tone: "amber",
    items: groupItems("career"),
  },
];

/** Which rail place the page belongs to. Pure, for tests. */
export function activeRail(path: string): string | null {
  if (under(path, "/dashboard") || under(path, "/settings")) return "home";
  if (under(path, "/practice") || under(path, "/playground")) return "practice";
  return activeSection(path);
}

/** The mock interview has its own controls at the bottom of a phone, and a lesson its Track bar (RM-7). */
export const tabBarHidden = (path: string) =>
  under(path, "/interview/simulator") || under(path, "/stop") || under(path, "/ai/tutor"); // AT-1: the chat's composer sits at the foot
