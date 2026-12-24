import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { Callout, IconTile, List, ListRow } from "@/components/app";
import { levelText } from "@/lib/levels";
import { LocalTime } from "@/components/local-time";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { MiniStudio } from "@/components/home/showcase";
import { toolTone } from "@/lib/nav";
import type { Tone } from "@/lib/tones";
import { getStops } from "@/lib/content";
import { aiEnabled } from "@/lib/ai/settings";
import type { IconName } from "@/lib/themes";
import { studyTime } from "@/lib/text";
import { ProTag } from "@/components/pro-tag";

export const metadata: Metadata = pageMeta({
  // SE-8: search-led title and description.
  title: ["AI Tools for Learning AI: Tutor, Resume Review and More", "AI Tools for Learning AI"],
  description:
    "AI tools that help you learn AI and get hired: an AI tutor that knows your progress, AI resume review, interview feedback, and tests and flashcards from your notes.",
  path: "/ai",
});

type Tool = { href: string; title: string; text: string; icon: IconName; ai: boolean };

/**
 * AI-1: the tools, shown like apps in a launcher: an app icon, the name, a status tag and what it does in one line;
 * the whole card is the link. Grouped by the job the learner is doing.
 */
const GROUPS: { id: string; title: string; lead: string; tools: Tool[] }[] = [
  {
    id: "study",
    title: "Study",
    lead: "Understand topics faster and know what to learn next.",
    tools: [
      { href: "/ai/book", title: "Study from my notes & books", text: "Tests, flashcards and notes from your own files.", icon: "book", ai: true },
      { href: "/ai/tutor", title: "AI tutor", text: "Any AI topic, explained plainly, in your language.", icon: "chat", ai: true },
    ],
  },
  {
    id: "practice",
    title: "Practice",
    lead: "Write real code and answer out loud before the real thing.",
    tools: [
      { href: "/playground", title: "Code playground", text: "Run Python with NumPy and pandas in your browser.", icon: "code", ai: false },
      { href: "/interview/simulator", title: "AI mock interviewer", text: "A spoken interview that follows up and scores you.", icon: "mic", ai: true },
    ],
  },
  {
    id: "hired",
    title: "Get hired",
    lead: "Get past the recruiter and into the interview.",
    tools: [
      { href: "/ai/resume", title: "Resume review", text: "Ranked fixes and the keywords recruiters search for.", icon: "star", ai: true },
      { href: "/interview", title: "Interview questions and answers", text: "Every question for your role, with answers.", icon: "target", ai: false },
    ],
  },
];

/** UX-28 row 8: each guide gets its own icon, so the list does not repeat one picture six times. */
const GUIDE_ICON: { match: string; icon: IconName; tone: Tone }[] = [
  { match: "image", icon: "sparkles", tone: "rose" },
  { match: "n8n", icon: "flow", tone: "amber" },
  { match: "vibe-coding", icon: "code", tone: "sky" },
  { match: "animation", icon: "play", tone: "teal" },
  { match: "cinematic", icon: "play", tone: "emerald" },
  { match: "voice", icon: "mic", tone: "rose" },
];
const guideIcon = (id: string) => GUIDE_ICON.find((g) => id.includes(g.match)) ?? { icon: "sparkles" as IconName, tone: "teal" as Tone };

const tag = "inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-xs font-medium";

export default function AiToolsPage() {
  const on = aiEnabled();
  // Complete guides to the AI tools people use at work (the "ai-tools" topic).
  const guides = getStops()
    .filter((s) => s.theme === "ai-tools")
    .map((s) => ({ id: s.id, title: s.title, outcome: s.outcome, hours: s.hours, level: s.level, theme: s.theme }));
  return (
    <main>
      <PageHero
        demo={<ProductFrame tone={toolTone("/ai")} label="AI Studio"><MiniStudio /></ProductFrame>}
        shape="brain"
        theme="llm"
        seed="ai-tools"
        icon="sparkles"
        eyebrow="AI tools"
        title="Learn faster with AI that knows our lessons"
        lead="AI helpers built on Claude, from Anthropic, for studying, interviews and your resume."
      />
      {/* UX-28 row 8 (2026-12-16): an app screen. One state callout, a real heading per section, one compact tool card,
          the guides as a list and the fair-use notes as one footnote. Headings are simply there (no scroll wipe). */}
      <div data-no-motion className="mx-auto flex w-full max-w-page flex-col gap-10 px-4 pt-6 pb-24 md:px-6 md:pt-8">
        {!on && (
          <Callout kind="paused">
            The AI-powered tools are paused right now. The tools marked &ldquo;No AI needed&rdquo;, and all roadmaps and lessons, work as usual.
          </Callout>
        )}
        {GROUPS.map((g) => (
          <section key={g.id} aria-labelledby={`tools-${g.id}`} className="min-w-0">
            <h2 id={`tools-${g.id}`} className="text-lg font-semibold">
              {g.title}
            </h2>
            <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{g.lead}</p>
            {/* SE-15: two tools a group, so two columns that fill the width. */}
            <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
              {g.tools.map((t) => {
                const paused = t.ai && !on;
                return (
                  <li key={t.href} className="min-w-0">
                    <Link
                      href={t.href}
                      className="group flex h-full min-h-20 items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-zinc-900/10 transition-[transform,box-shadow] duration-150 hover:ring-brand-300 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 dark:bg-zinc-900 dark:ring-white/10 dark:hover:ring-brand-800"
                    >
                      <IconTile icon={t.icon} tone={toolTone(t.href)} size="lg" />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="text-card leading-6 font-semibold">{t.title}</span>
                          {paused ? (
                            <span className={`${tag} bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200`}>Paused</span>
                          ) : t.ai ? (
                            <span className={`${tag} bg-brand-50 text-brand-900 dark:bg-brand-950/60 dark:text-brand-200`}>Uses AI</span>
                          ) : (
                            <span className={`${tag} bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300`}>No AI needed</span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-sm leading-5 text-zinc-600 dark:text-zinc-400">{t.text}</span>
                      </span>
                      <span aria-hidden="true" className="shrink-0 text-lg text-zinc-400 transition-transform group-hover:translate-x-0.5">
                        ›
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        {guides.length > 0 && (
          <section aria-labelledby="guides-h" className="min-w-0">
            <h2 id="guides-h" className="text-lg font-semibold">
              Complete guides to the AI tools people use at work
            </h2>
            <p className="mt-0.5 max-w-3xl text-sm leading-6 text-zinc-600 dark:text-zinc-400">
              Step-by-step lessons with the most watched video tutorials and a real project: vibe coding with Claude Code, automation with n8n, voice
              agents with Vapi, animated and cinematic AI video, and AI images.
            </p>
            <div className="mt-4">
              <List label="Guides to AI tools">
                {guides.map((l) => {
                  const gi = guideIcon(l.id);
                  return (
                    <ListRow
                      key={l.id}
                      href={`/stop/${l.id}`}
                      leading={<IconTile icon={gi.icon} tone={gi.tone} />}
                      title={
                        <>
                          {l.title} <ProTag id={l.id} level={l.level} />
                        </>
                      }
                      meta={`${levelText(l.level)} · ${studyTime(l.hours)} · ${l.outcome}`}
                    />
                  );
                })}
              </List>
            </div>
          </section>
        )}
        <section aria-labelledby="fair-use">
          <h2 id="fair-use" className="sr-only">
            How the AI tools work
          </h2>
          {/* UX-22, UX-28: the three notes as one footnote line. */}
          <p className="text-sm leading-6 text-zinc-600 dark:text-zinc-400">
            A daily allowance that resets at <LocalTime utc="18:30" />, your time. Your words go to Anthropic only to answer you, and are never sold. AI can
            be wrong: check anything important against a trusted source.
          </p>
        </section>
      </div>
    </main>
  );
}
