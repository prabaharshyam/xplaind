import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Callout, Field, Panel, fieldControl } from "@/components/app";
import { ZarinaOrb, type ZarinaSize, type ZarinaState } from "@/components/interview/zarina";
import { Skeleton } from "@/components/skeleton";
import {
  card,
  choice,
  primaryButton,
  primaryButtonLg,
  primaryButtonSm,
  quietButton,
  secondaryButton,
  secondaryButtonLg,
  secondaryButtonSm,
} from "@/components/ui";
import { ToastDemo } from "./toast-demo";

// AQ-8 (2026-12-19): the live design system on one page, drawn with the real components, for the team and for a
// buyer's designer. Hidden on purpose: noindex and nofollow, not in the sitemap or /explore, linked from nowhere.
export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

type Swatch = { name: string; hex: string; className: string };

const BRAND: Swatch[] = [
  { name: "brand-50", hex: "#eef6f5", className: "bg-brand-50" },
  { name: "brand-100", hex: "#d9ebe8", className: "bg-brand-100" },
  { name: "brand-200", hex: "#b5d8d3", className: "bg-brand-200" },
  { name: "brand-300", hex: "#7fd1c7", className: "bg-brand-300" },
  { name: "brand-400", hex: "#4cb3a7", className: "bg-brand-400" },
  { name: "brand-500", hex: "#2a9488", className: "bg-brand-500" },
  { name: "brand-600", hex: "#1b7a72", className: "bg-brand-600" },
  { name: "brand-700", hex: "#0e4a50", className: "bg-brand-700" },
  { name: "brand-800", hex: "#0c3f44", className: "bg-brand-800" },
  { name: "brand-900", hex: "#0a2e33", className: "bg-brand-900" },
  { name: "brand-950", hex: "#061f22", className: "bg-brand-950" },
];

const BRASS: Swatch[] = [
  { name: "brass-50", hex: "#fbf6ea", className: "bg-brass-50" },
  { name: "brass-100", hex: "#f4e8cb", className: "bg-brass-100" },
  { name: "brass-200", hex: "#ead3a1", className: "bg-brass-200" },
  { name: "brass-300", hex: "#d9b26a", className: "bg-brass-300" },
  { name: "brass-400", hex: "#c99a4a", className: "bg-brass-400" },
  { name: "brass-500", hex: "#ad8238", className: "bg-brass-500" },
  { name: "brass-600", hex: "#8c6829", className: "bg-brass-600" },
  { name: "brass-700", hex: "#73541f", className: "bg-brass-700" },
  { name: "brass-800", hex: "#5c431a", className: "bg-brass-800" },
  { name: "brass-900", hex: "#4a3615", className: "bg-brass-900" },
];

/** Semantic tokens, shown with their light-mode value (the dark page swaps background and foreground). */
const SEMANTIC: Swatch[] = [
  { name: "background", hex: "#f8f8f6", className: "bg-background ring-1 ring-inset ring-zinc-200" },
  { name: "foreground (ink)", hex: "#0a2e33", className: "bg-foreground" },
  { name: "banner", hex: "#efefec", className: "bg-banner ring-1 ring-inset ring-zinc-200" },
  { name: "page-deep", hex: "#071a1d", className: "bg-page-deep" },
];

const WHITE = "#ffffff";
const INK = "#0a2e33";

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The better text colour on a swatch, white or ink. Under 4.5:1 it passes AA for large text (3:1) only. */
function textOn(hex: string) {
  const white = contrast(hex, WHITE);
  const ink = contrast(hex, INK);
  return white >= ink ? { label: "white", ratio: white, className: "text-white" } : { label: "ink", ratio: ink, className: "text-brand-900" };
}

function Swatches({ title, items }: { title: string; items: Swatch[] }) {
  return (
    <div>
      <h3 className="text-lg font-bold">{title}</h3>
      <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-4">
        {items.map((s) => {
          const t = textOn(s.hex);
          return (
            <li key={s.name} className="text-sm">
              <div className={`flex h-16 w-24 items-end rounded-2xl p-2 ${s.className} ${t.className}`}>
                <span className="text-xs font-semibold">Aa</span>
              </div>
              <p className="mt-2 font-medium">{s.name}</p>
              <p className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{s.hex}</p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {t.ratio >= 4.5 ? "AA" : "Large text only"} with {t.label}, {t.ratio.toFixed(1)}:1
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const TYPE = [
  { step: "Display", className: "text-5xl leading-[1.04] sm:text-7xl", size: "48 to 72 px, line 1.04 (home hero)" },
  { step: "H1", className: "text-3xl leading-tight md:text-h1", size: "30 to 44 px, line 1.25" },
  { step: "H2", className: "text-2xl leading-tight md:text-h2", size: "24 to 28 px, line 1.25" },
  { step: "H3", className: "text-xl leading-7", size: "20 px, line 28 px" },
  { step: "Lesson body", className: "text-lg leading-7", size: "18 px, line 28 px" },
  { step: "Body", className: "text-base leading-6", size: "16 px, line 24 px" },
  { step: "Card", className: "text-card", size: "15 px, line 24 px" },
  { step: "Small", className: "text-sm", size: "14 px, line 20 px" },
  { step: "Caption", className: "text-xs", size: "12 px, line 16 px (dates and sources)" },
];

const SIZES = [
  { name: "Small, 44 px", primary: primaryButtonSm, secondary: secondaryButtonSm },
  { name: "Normal, 48 px", primary: primaryButton, secondary: secondaryButton },
  { name: "Large, 56 px", primary: primaryButtonLg, secondary: secondaryButtonLg },
];

/** Hover, focus and pressed forced with classes, so every state shows at once. */
const STATES = [
  { name: "Default", primary: "", secondary: "", quiet: "", disabled: false },
  { name: "Hover", primary: "bg-brand-800", secondary: "bg-brand-950/10 dark:bg-white/15", quiet: "bg-brand-50 dark:bg-brand-950/60", disabled: false },
  { name: "Focus", primary: "outline-2 outline-offset-2 outline-brand-700", secondary: "outline-2 outline-offset-2 outline-brand-700", quiet: "outline-2 outline-offset-2 outline-brand-700", disabled: false },
  { name: "Pressed", primary: "scale-[0.97] bg-brand-800", secondary: "scale-[0.97]", quiet: "scale-[0.97] bg-brand-50 dark:bg-brand-950/60", disabled: false },
  { name: "Disabled", primary: "", secondary: "", quiet: "", disabled: true },
];

const ORB_SIZES: ZarinaSize[] = ["sm", "md", "lg", "xl"];
const ORB_STATES: ZarinaState[] = ["idle", "speaking", "listening", "thinking"];

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-zinc-200 py-10 dark:border-zinc-800">
      <h2 id={id} className="text-2xl md:text-h2">
        {title}
      </h2>
      <p className="mt-1 max-w-2xl text-zinc-600 dark:text-zinc-400">{note}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export default function DesignPage() {
  return (
    <main className="mx-auto max-w-page px-4 py-10 md:px-8">
      <h1 className="text-3xl leading-tight md:text-h1">Xplaind design system</h1>
      <p className="mt-2 max-w-2xl text-lg text-zinc-700 dark:text-zinc-300">
        Colours from tokens, one type scale, three corner sizes, one selected style and one display face. The rules are in docs/brand.md; the class names live in src/components/ui.ts.
      </p>

      <Section id="colour" title="Colour" note="Deep teal for action and selection, brass only for what a learner earns, zinc for everything else.">
        <div className="flex flex-col gap-8">
          <Swatches title="Brand (deep teal)" items={BRAND} />
          <Swatches title="Brass" items={BRASS} />
          <Swatches title="Semantic" items={SEMANTIC} />
        </div>
      </Section>

      <Section id="type" title="Type" note="Cabinet Grotesk 800 for headings, Geist Sans for text, Anek for Tamil and Hindi.">
        <ul className="flex flex-col gap-6">
          {TYPE.map((t) => (
            <li key={t.step} className="grid gap-2 md:grid-cols-[10rem_1fr]">
              <div className="text-sm">
                <p className="font-semibold">{t.step}</p>
                <p className="text-zinc-600 dark:text-zinc-400">{t.size}</p>
              </div>
              <div className="min-w-0">
                <p className={`font-display font-extrabold tracking-tight ${t.className}`}>Learn AI, step by step</p>
                <p className={`font-sans ${t.className}`}>Learn AI, step by step</p>
              </div>
            </li>
          ))}
          <li className="grid gap-2 md:grid-cols-[10rem_1fr]">
            <p className="text-sm font-semibold">Tamil and Hindi</p>
            <div className="text-lg leading-8">
              <p lang="ta">AI-ஐ படிப்படியாகக் கற்றுக்கொள்ளுங்கள்</p>
              <p lang="hi">AI को कदम दर कदम सीखिए</p>
            </div>
          </li>
        </ul>
      </Section>

      <Section id="corners" title="Corners" note="Three sizes and no others: full for buttons, chips and avatars; 2xl (16 px) for cards, inputs and tiles; 3xl (24 px) for large panels.">
        <div className="flex flex-wrap items-end gap-6 text-sm">
          <div>
            <div className="h-12 w-32 rounded-full bg-brand-100 dark:bg-brand-900" />
            <p className="mt-2">rounded-full</p>
          </div>
          <div>
            <div className="size-24 rounded-2xl bg-brand-100 dark:bg-brand-900" />
            <p className="mt-2">rounded-2xl, 16 px</p>
          </div>
          <div>
            <div className="h-24 w-40 rounded-3xl bg-brand-100 dark:bg-brand-900" />
            <p className="mt-2">rounded-3xl, 24 px</p>
          </div>
        </div>
      </Section>

      <Section id="buttons" title="Buttons" note="Primary is the one main action of a screen. Secondary is the alternative. Quiet is for everything else. Hover, focus and pressed are forced here so every state shows at once.">
        <div className="flex flex-col gap-8">
          {SIZES.map((size) => (
            <div key={size.name}>
              <h3 className="text-lg font-bold">{size.name}</h3>
              <div className="mt-3 overflow-x-auto">
                <table className="text-left text-sm">
                  <thead>
                    <tr>
                      <th scope="col" className="pr-4 pb-2 font-medium text-zinc-600 dark:text-zinc-400">
                        State
                      </th>
                      <th scope="col" className="pr-4 pb-2 font-medium text-zinc-600 dark:text-zinc-400">
                        Primary
                      </th>
                      <th scope="col" className="pr-4 pb-2 font-medium text-zinc-600 dark:text-zinc-400">
                        Secondary
                      </th>
                      <th scope="col" className="pb-2 font-medium text-zinc-600 dark:text-zinc-400">
                        Quiet
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {STATES.map((s) => (
                      <tr key={s.name}>
                        <th scope="row" className="pr-4 py-2 font-medium">
                          {s.name}
                        </th>
                        <td className="pr-4 py-2">
                          <button type="button" disabled={s.disabled} className={`${size.primary} ${s.primary}`}>
                            Start the lesson
                          </button>
                        </td>
                        <td className="pr-4 py-2">
                          <button type="button" disabled={s.disabled} className={`${size.secondary} ${s.secondary}`}>
                            See the roadmap
                          </button>
                        </td>
                        <td className="py-2">
                          <button type="button" disabled={s.disabled} className={`${quietButton} ${s.quiet}`}>
                            Skip for now
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Quiet buttons come in one size, 44 px.</p>
        </div>
      </Section>

      <Section id="choices" title="Choice controls" note="A choice you picked is filled deep teal (sea glass on dark). Where you are in the top menu is an underline instead.">
        <div className="flex flex-col gap-8">
          <div>
            <h3 className="text-lg font-bold">Segmented control</h3>
            <div role="radiogroup" aria-label="Interview length" className="mt-3 inline-flex gap-1 rounded-full bg-zinc-100 p-1 dark:bg-zinc-800">
              {["10 minutes", "20 minutes", "30 minutes"].map((l, i) => (
                <button key={l} type="button" role="radio" aria-checked={i === 1} className={`min-h-11 rounded-full px-4 text-sm font-medium ${choice(i === 1)}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold">Chips</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {["All topics", "Agents", "RAG", "Evals"].map((l, i) => (
                <button key={l} type="button" aria-pressed={i === 0} className={`min-h-11 rounded-full px-4 text-sm font-medium ${choice(i === 0)}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold">Radio cards</h3>
            <div role="radiogroup" aria-label="Weekly hours" className="mt-3 grid max-w-xl gap-3 sm:grid-cols-2">
              {[
                { t: "5 hours a week", d: "About 9 months to job-ready" },
                { t: "10 hours a week", d: "About 5 months to job-ready" },
              ].map((o, i) => (
                <button key={o.t} type="button" role="radio" aria-checked={i === 0} className={`rounded-2xl p-4 text-left ${choice(i === 0)}`}>
                  <span className="block font-semibold">{o.t}</span>
                  <span className="mt-1 block text-sm opacity-90">{o.d}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </Section>

      <Section id="surfaces" title="Cards, inputs and feedback" note="Solid white cards on the warm page, one input shape, a callout said once, a page-shaped placeholder and a toast.">
        <div className="grid gap-6 md:grid-cols-2">
          <div className={card}>
            <p className="font-semibold">Card</p>
            <p className="mt-1 text-card text-zinc-600 dark:text-zinc-400">Solid white with a zinc-200 edge, rounded-2xl. Description text is 15 px.</p>
          </div>
          <Panel title="Panel">
            <p className="text-card text-zinc-600 dark:text-zinc-400">The app&apos;s titled panel, from src/components/app.</p>
          </Panel>
          <Field id="design-email" label="Email" hint="We send one email a week.">
            <input id="design-email" type="email" placeholder="you@example.com" aria-describedby="design-email-hint" className={fieldControl} />
          </Field>
          <Field id="design-goal" label="Goal" error="Pick a goal to go on.">
            <select id="design-goal" aria-invalid="true" aria-describedby="design-goal-error" className={fieldControl} defaultValue="">
              <option value="" disabled>
                Choose a role
              </option>
              <option>AI Engineer</option>
            </select>
          </Field>
          <div className="flex flex-col gap-3">
            <Callout kind="info">Your progress is saved on this device until you sign in.</Callout>
            <Callout kind="warn">Prices were checked on 19 Dec 2026 and may have changed.</Callout>
            <Callout kind="paused">Mock interviews are paused for maintenance.</Callout>
          </div>
          <div className="flex flex-col gap-4">
            <Skeleton label="Loading the example" rows={2} />
            <ToastDemo />
          </div>
        </div>
      </Section>

      <Section id="zarina" title="Zarina" note="The AI interviewer's orb in its four sizes and four states. It is always decoration; the words beside it carry the meaning.">
        <div className="flex flex-col gap-8">
          <div className="flex flex-wrap items-end gap-8 text-sm">
            {ORB_SIZES.map((s) => (
              <div key={s} className="flex flex-col items-center gap-2">
                <ZarinaOrb size={s} />
                <p>{s}</p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-8 text-sm">
            {ORB_STATES.map((s) => (
              <div key={s} className="flex flex-col items-center gap-2">
                <ZarinaOrb size="lg" state={s} />
                <p>{s}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </main>
  );
}
