# Xplaind brand sheet

One page that every new screen follows, so the site looks like one product. The shared class names live in `src/components/ui.ts`.

## Promise and voice

- **Promise:** the AI career path, mapped, from first lesson to first offer.
- **Mission:** help India learn AI faster.
- **Voice (BR-10, 2026-11-14): calm authority.** A senior mentor who has hired AI engineers, not a marketer. Specific over superlative ("22 guided projects reviewed against a rubric", not "tons of projects"). Outcomes before features: what the learner can do or show afterwards. Confident, not loud: no hype words, no countdowns (one exception: a live offer, below), no "Hurry", no exclamation marks anywhere in the interface, no "Hi!". Plain English and short sentences stay; premium means precise, not complicated. Say what happens next ("Take the 2-minute level check", not "Get started"). No claims without a source and a date.

## Logo

- The wordmark is `public/brand/xplaind-wordmark.png` (with `-dark` for dark pages); the version with the tagline "AI, explained simply." is `xplaind-logo.png`.
- "XPL" and "ND" are ink (#111111 on light, #FAFAFA on dark). "AI" is brand teal: #0E4A50 on light, sea glass #7FD1C7 on dark.
- Square (1:1) versions for profile pictures, app stores and sign-in screens: `xplaind-logo-square.png` (1024 px, white), `-dark` (1024 px, near-black), `-transparent`, and `xplaind-icon-512.png`, the X mark with its teal bar on a dark tile. The browser-tab favicon is separate (FA-1): `src/app/icon.svg`, the bare mark with no tile, which changes colour for light and dark tabs. The dark square sits on deep teal ink (#0A2E33).
- Keep clear space of at least the height of the "X" around it. Never recolour, stretch, outline or put it on a busy picture.

## Colour

Deep teal and brass (BR-10, owner decision 2026-11-14, replacing violet). Low-saturation colour reads as established and premium, and no Indian AI ed-tech brand owns deep teal. One accent does the work; everything else is neutral.

| Role | Tailwind family | Use it for |
| --- | --- | --- |
| Primary | `brand` (deep teal: 700 #0E4A50 for buttons, 800 for links on light; 300 #7FD1C7 "sea glass" for links on dark) | Main buttons, every text link, active and selected states, focus rings |
| Achievement | `brass` (300 #D9B26A on dark or as a fill; 700 for text on light) | Only what a learner earns: readiness scores, certificates, finished roles. Never for buttons or links, never small brass text on white. One exception (PAY-22, owner 2026-12-22): a live offer sits on solid `brass-300` with `brand-950` text and teal buttons, and may count down, but only to an end time the server enforces |
| Success | `emerald` | Done, correct. Never for links or buttons |
| Warning | `amber` | In progress, price notes |
| Error | `rose` | Errors, wrong answers, destructive buttons, recording |
| Information | `sky` | Neutral tags such as "worked example" or "docs" |
| Neutral | `zinc` | Text, borders, surfaces |

- Ink (body text and headings) is #0A2E33 on light and #E6EFED on dark. Pages are a warm off-white (#FAF8F4, since UX-19 on 2026-11-27; page banners #F3F0E8) or deep teal-black (#071A1D); cards and product frames stay white, so they stand on the page without lines. The hero sky is a soft mist (#E8F1EF to white). Colour washes never sit behind reading text.
- Lesson headers are one deep teal gradient (#0A2E33 to #0E4A50) for every topic.
- Cards are solid white (`bg-white`, dark `bg-zinc-900`) with a `zinc-200` border. No see-through cards over content.
- Every tool has one soft colour of its own (UX-13, 2026-11-27): teal, sky, emerald, amber or rose, set on its menu item in `src/lib/nav.ts` and drawn from `src/lib/tones.ts`. It colours the icon tile, the product frame and the Explore more tools tile, never the background behind reading text. Topic art (`src/lib/themes.ts`) keeps a hue per topic, but every hue is muted to low saturation so the family sits quietly beside the teal.
- Contrast: teal on white 9.9:1, link teal on white 11.6:1, sea glass on the dark page 10.1:1, brass-700 on white 7.0:1.
- **Tokens only (AQ-8, 2026-12-19).** Components never write a literal colour in a class: no `#hex` in a className and no arbitrary colour class such as `bg-[#071a1d]`. Use the `brand`, `brass` and `zinc` steps, or a semantic token from `src/app/globals.css`: `background` and `foreground` (the page and ink, which swap in dark mode), `banner` (page heroes, the footer and the app rail, #EFEFEC) and `page-deep` (the dark page, #071A1D). A value that equals a step uses the step (ink is `brand-900`). Literals stay only in SVG art and figures, Open Graph images, the three.js scenes and the splash script; `src/lib/design-tokens.test.ts` lists the exceptions and fails on any other.
- The live system, every token with its hex and the text colour it passes AA with, is at `/design` (hidden: noindex, linked from nowhere).
- **3D role scenes (HD-13, 2026-12-29)** are solid isometric objects drawn as SVG (`src/components/art/iso.tsx`, no WebGL). Every scene shares one mist floor with fading grid paper, light from the upper left, ink outlines (#0A2E33) and soft shadows. Materials: teal (always the AI or the thing being built), sea glass, white, sky and grey; sand is the person or the choice that matters; rose is trouble. Labels are notebook labels: lowercase Geist Mono on white with a teal block behind, 15.5 units or more. Solids land, wires draw and packets run along them. A scene tells its story again and again while it is on screen, on phones too, and rests off screen; a pause button stops it, and with reduced motion it waits for play. This is the one exception to "never a loop that runs for ever" (owner, 29 and 30 Dec).

## Blog covers

- Every guide's cover is typographic (BL-2): deep teal ground, a two-line cover line (white, then sea glass) in Bricolage Grotesque (covers made before BR-12; new ones should use Unbounded), "Xplaind guide" small at the bottom left, and one simple line drawing for the topic on the right, with exactly one brass element. No AI-generated illustrations, stock people or gradients.
- Add a row to `scripts/blog-covers.ts` and run `npm run covers` (set `PW_CHROMIUM_PATH` if a browser is pre-installed). Keep the cover line short: cards crop the top and bottom.

## Type

- Headings (h1 to h3) use **Cabinet Grotesk**, a bold grotesque from the owner's CV Tweak site (Indian Type Foundry, Fontshare, free ITF Free Font License), and body text and interface use **Geist Sans**, the site's original text font (SIL Open Font License) (BR-14, 13 Dec 2026; before it Newsreader and Hanken Grotesk, BR-13). Page and section titles (h1, h2) are always weight 800 with tight tracking; h3 renders at 700. Tamil and Hindi use **Anek Tamil** and **Anek Devanagari**. Cabinet Grotesk is self-hosted from `src/fonts/`, Geist from the `geist` package, Anek from `@fontsource-variable/*`. Code uses Geist Mono, and so do the notebook's labels everywhere (HD-6 on the home page, HD-7 across the app, owner 2026-12-21): eyebrows, crumbs, margin numbers, figure captions, stat figures and the app rail's labels, always lowercase. Headings and body text never use it.
- One scale: display 42 to 68 px (home hero), h1 30 to 44 px, h2 24 to 30 px, h3 18 to 20 px, body 16 px (lessons 18 px), card text 15 px (`text-card`), small 14 px, caption 12 px for dates and sources only.
- Headings are semibold with slightly tight tracking and balanced line breaks. Small labels are sentence case, never capitals.
- **Nothing under 12 px (AQ-8).** 12 px (`text-xs`) is the smallest size anywhere, labels inside figures included; if a label no longer fits, shorten its words. Other small labels use 14 px (`text-sm`) where they fit. The two heading steps used across the app are tokens: `text-h1` (44 px) and `text-h2` (28 px), beside `text-card` (15 px). Other sizes come from the Tailwind scale; a one-off arbitrary size must sit inside a step's range above.

## Shape

- Three corner sizes: `rounded-full` for buttons, chips and avatars; `rounded-2xl` (16 px) for cards, inputs and tiles; `rounded-3xl` (24 px) for large panels and hero blocks. No arbitrary radius such as `rounded-[1.75rem]` (AQ-8); the header pill, menus, dialogs and sheets are `rounded-3xl`. Zarina's orb keeps its ellipses (art).

## One selected style

Two kinds of "on", and they never look alike (AQ-8, 2026-12-19):

- **Choices you pick** (segmented controls, tabs, chips, radio cards): selected is `bg-brand-700 text-white` (dark: `bg-brand-300 text-brand-950`); unselected is `bg-white ring-1 ring-zinc-200 text-zinc-800` (dark: `bg-zinc-900 ring-zinc-700 text-zinc-100`). Use `choice(on)`, `choiceOn` and `choiceOff` from `ui.ts`. Never black (`bg-zinc-900 text-white`) for a selected state. A moving indicator under a selected tab is `brand-700` (dark `brand-300`).
- **Where you are** (the top menu): the section's label turns semibold `brand-900` (white on dark) with a 2 px underline in `brand-700` (sea glass on dark), never a pill, and keeps `aria-current` or its "(current section)" label.
- Primary buttons keep their own style; a selected choice is not a button.

## Buttons

- Every button is a pill from `ui.ts` in one of three sizes: small 44 px (`…Sm`), normal 48 px, large 56 px (`…Lg`).
- `primaryButton` (filled deep teal) is the one main action on a screen. `secondaryButton` (white with a neutral edge) is the alternative. `quietButton` and `textLink` are for everything else.
- Nothing a finger taps is under 44 px tall on a phone. Header controls on large screens may be 40 px, and small tag chips inside cards may be smaller as long as they keep space between them.
- Video buttons are secondary with a play icon. Red is never used for a normal action.

## Videos

- Explainer videos use the site's display face for their title cards, posters and big statements: Cabinet Grotesk 800 (AQ-8, from `src/fonts/`), with Onest for captions and Geist Mono for code. Videos rendered before AQ-8 keep Unbounded until they are rendered again.

## Motion

- GSAP for choreography, Lenis as the only smooth-scroll engine, CSS for hover and focus.
- Motion moves position and angle, never the opacity of text. Everything has a still version under `prefers-reduced-motion`.
- Headings are never animated (AQ-7, 2026-12-19): they are whole at first paint, with JavaScript off and in a full-page screenshot.
- The engineer's notebook is the whole product's look (home, HD-6, 20 Dec; every other page, HD-7, 21 Dec). The pieces, all in `src/components/notebook.tsx` and the `nb-*` classes in globals.css: `NbSection` (a framed page with a margin number and note), `Figure` (a white plate with an ink frame on a teal block and a "fig. n" caption), `Mark` (the hand-drawn teal line), `NbLabel` (a lowercase mono note after the margin's short teal rule, `nb-rule`), `nb-grid` (grid paper) and `nb-grid-dark` (the dark grid page). Page banners (`PageHero`) are grid paper with the page's icon in the margin and the particle sculpture as `fig. 1`; app headers (`AppPageHeader`) carry the teal rule and a mono note; the footer is the notebook's index; the app rail's right edge is the teal margin line and the app sits on faint grid paper. Link cards lift off a teal block on hover; the page's main card can wear the figure frame (`nb-card`). Dark bands are the dark grid page, never a flat teal fill.
- Motion is soft and brief everywhere: figures land or settle from a slight 3D angle, plates and link cards lift on hover, marks draw in once; position and angle only, never a loop that runs for ever, and still under reduced motion. The particle sculptures sit inside their figure, never behind body text, and are hidden on phones so content starts on the first screen.

## Navigation

- The top menu has three entries (AQ-3, 19 Dec): Roadmaps and Interview open short menus of four links, each with a one-line note, and Pricing is a direct link. Search is an icon button. The section you are in is underlined and announced to screen readers (AQ-8). On phones the same two groups and a Pricing card fill the screen below the top bar, with the main action first, and Sign up also sits in the bar.
- Pages that are not in the menu (Career, AI Studio, Xplorables, the plan) stay reachable from the footer, /explore, search and the signed-in app rail. Don't add a menu entry without the owner's word.
- Copy never asks a visitor to "prove" anything: say what gets them ready and confident ("walk into the interview ready").

## Mascot

- X Bot is deep teal with sea-glass details, a dark face screen and light eyes. It greets a visitor once, ever, and is 48 px on phones so it never covers buttons.
