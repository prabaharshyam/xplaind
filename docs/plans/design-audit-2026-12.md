# Design audit: the signed-in app (December 2026)

16 Dec 2026. Status: **proposal, nothing built yet.** Owner's request: "this page doesn't look like an app interface… make it look like a top 1% app design… audit all other pages… collect the suggestions and implement one by one."

How it was checked: 24 pages captured at 1280 and 390 px wide on the local dev server, with the app frame forced on (`html[data-frame=app]`). Accounts are off locally, so the signed-in states of /settings, /interview/reports and /sprint/me, and the phone tab bar, could not be seen. Judged against Duolingo, Brilliant, Linear, Notion, Khan Academy, Coursera, Headspace and Superhuman, using the repo's `design-taste-frontend` (app-screens chapter), `impeccable` and `unslop` skills. /interview/prep and /ai/tutor are being redesigned separately and are not covered here.

## 1. Why it feels like a website, not an app

1. **Website page headers inside the app.** 13 pages use `PageHero`: a grey band, an eyebrow, a 30 px title, a two-line lead and a row of check chips. The others each have their own header. /interview/simulator and /switch keep a 64 px marketing headline ("Rehearse your AI interview before the real one"). /stop/* has a dark teal band with a particle sculpture. /dashboard and /interview/reports have no band at all. The eyebrow repeats the top bar: on /paths the top bar says "Learn / Roadmaps" and the eyebrow says "Role roadmaps". Good apps have one quiet header pattern, and the content starts on the first screen.
2. **No shared canvas.** Pages use six content widths (`max-w-xl`, `2xl`, `3xl`, `5xl`, `page` and none). On /practice the header is left-aligned at x=104 but the content is a centred 736 px column. /dashboard is centred at 976 px, /settings at 560 px, /interview/reports at 720 px. Moving between pages makes the left edge jump.
3. **Progress you can't see.** This is the biggest gap against Duolingo, Brilliant and Khan. The dashboard's stats are three flat grey boxes reading "1 day / 0 / 0", with a paragraph under them. On a phone, the roadmap's progress bar sits about 1,000 px down. Role cards on /paths and rows on /projects show no status. The week plan's "0 of 3" is a thin grey bar. Nowhere does progress use a ring, a filled stage or the brass "earned" colour the brand reserves for it.
4. **Weak empty and blocked states.** /interview/reports is one line ("Sign in to see…") on a blank screen. /settings is one sentence. /ai/resume is a bordered box saying "AI features are not switched on yet". /sprint/me shows "Loading your sprint…" as plain text with no skeleton. /ai/book reads "No study sets yet. Dangerous." None of them shows what the page will look like or offers a next step.
5. **Five card styles and too many cards.** Cards come as white with a border (dashboard tiles), grey-filled (stat boxes, "What you will show"), yellow-tinted (today's drill, "Try this", the sprint project, the project submit box, the AI-paused banner), dashed (the practice row on /plan, the upload box on /ai/book), and picture-on-top (/paths; /ai, where six guides share the same sparkle drawing). Lists are drawn as stacks of separate cards: each of the six project steps is a 190 px bordered card, and the same goes for the roadmap's "next five" and /jobs' role picker. Amber is spread so widely that it no longer means "streak" or "warning".
6. **Long text and link dumps.** /jobs puts about 40 underlined source links under the tool. /certifications ends in a two-column link dump. The dashboard ends with two paragraphs that each hide a link ("Interview readiness…", "Sign-ups are paused…"). /projects lists 26 rows, each with a three-line description. The roadmap header carries two paragraphs before the main button.
7. **Controls that don't match.** /practice opens with a wall of 19 topic chips, each 44 px tall. Filters are pills on /interview, rounded rectangles on /interview/simulator and filled pills on /jobs. /library stacks two tab rows: five tile-tabs, then underline tabs. Headers repeat check-chips ("Short lesson ✓ Best course ✓…") as decoration. On a phone, /library's tile-tabs run off the edge.
8. **Marketing motion and AI-looking details in work screens.** Headings use the word-by-word reveal (`Words`/`[data-word]`), so full-page captures of /xplorables, /paths and /ai show sections with no headings. Grids use the scroll-driven 3D "deal" (`lx-deal`, rotateX 14°), which leaves cards skewed mid-scroll on /ai. Cards tilt toward the pointer (`data-tilt`). /interview/drill uses tiny tracked capitals ("DAILY DRILL · ABOUT 10 MINUTES", "MOST LIKE THE REAL THING").

Wayfinding bugs found along the way:
- The top bar shows "Interview / Questions" on /interview/reports and /interview/drill.
- /settings shows "Home".
- /ai/resume sits under the Interview rail item but its header says "AI tools".
- /ai/book sits under AI Studio but its breadcrumb says "Practice".
- The rail's "?" help button collides with the avatar at the foot of the rail.
- The comment in `src/components/ui.ts` still says the action colour is violet; it is teal.

## 2. A shared app design system

Build these in `src/components/app/`. Every one is an addition, so marketing pages stay as they are. They reuse the existing tokens: `--background` #f8f8f6, the `brand-*` and `brass-*` scales, `TILE` from `src/lib/tones.ts`, `AppTabs`, and the buttons in `ui.ts`. The pill buttons stay, because that is a brand decision.

**Canvas (`AppPage`).** One wrapper per app page: `mx-auto w-full max-w-[72rem] px-4 pt-6 pb-24 md:px-8 md:pt-8`. Reading pages (lesson body, question detail) add an inner `max-w-3xl` but keep the same left edge as the header. Sections are `space-y-10`; inside a section, gaps are `gap-4`. Everything sits on the 4 px grid.

**Page header (`AppPageHeader`).**
- Props: `title`, `subtitle` (one line, at most about 90 characters), `actions`, `meta`, `tabs`.
- Title: `font-display text-[1.75rem] leading-9 font-extrabold tracking-tight`, 24 px on phones.
- Subtitle: `mt-1 text-[0.9375rem] text-zinc-600`.
- Actions sit right-aligned on desktop and go below on phones, with at most one primary button.
- `meta` is a quiet `text-sm text-zinc-600` line (for example "70 lessons · 7 stages"), never chips.
- `tabs` go under the header (`mt-6`), using `AppTabs`.
- No band background, no bottom border, no eyebrow, no breadcrumb (the top bar has the place). No sculpture and no check-chips.
- In the app frame, `PageHero` renders `AppPageHeader`, so all 13 pages change at once. Marketing keeps `PageHero`.

**Panel (`Panel`).** The one card: `rounded-2xl bg-white ring-1 ring-zinc-900/[0.06] p-5 md:p-6 dark:bg-zinc-900 dark:ring-white/10`, with no shadow at rest. It takes an optional `title` (`text-base font-semibold`) and a right-side `action` link. Grey-filled, yellow-tinted and dashed cards all go. Exceptions: `Callout` (below) and a dashed drop zone for real file upload only.

**Callout.** Used for states only. `info` is brand-50 with brand-900 text; `warn` is amber-50 with amber-900 text; `paused` is zinc-100. Each has a 16 px icon and one sentence plus a link. Amber is reserved for warnings and the streak flame.

**Stat (`StatRow`).** One Panel split into cells with `divide-x divide-zinc-100` (they stack on phones). Each cell has a label (`text-sm text-zinc-600`), a figure (`text-3xl font-semibold tabular-nums`) and a context line that names its baseline ("Best: 4 days"). A zero is written with what to do next: "0 lessons · start one today". No icons in tinted circles, no sparklines.

**Progress.**
- `ProgressBar`: `h-2 rounded-full bg-zinc-200`, filled `bg-brand-600`, turning `bg-brass-400` at 100%. The width tweens (transform only).
- `ProgressRing`: 40 px and 72 px sizes, 6 px stroke, the same colours, with the percentage inside.
- `StageTrack`: a row of stage dots (done, current, to do) for roadmaps.
- Use them on role cards, the roadmap header, project rows, the plan and the dashboard.

**List row (`ListRow` inside `List`).** `List` is one Panel with `divide-y divide-zinc-100` and `p-0`. Each row:
- `flex min-h-14 items-center gap-3 px-4 py-3 md:px-5`, with `hover:bg-zinc-50` when it is a link.
- Leading: a 40 px thumb, `TILE` icon or `ProgressRing`.
- Middle: the title (`text-[0.9375rem] font-medium`) and meta below it (`text-sm text-zinc-600`, one line, truncated).
- Trailing: a status tag or chevron.
- Replaces the stacked cards on /plan, the project steps, the roadmap's next five, /jobs roles, /projects and /interview.

**Empty state (`EmptyState`).** A Panel with `py-12 text-center`: a 48 px `TILE` icon or a small piece of existing art, a title (`text-lg font-semibold`), one sentence and one primary action. When accounts or AI are paused, add a muted preview of a filled state (the sample report, a ghost list) and an honest label. Loading uses `skeleton.tsx`, never bare text.

**Forms (`Field`, `FormSection`).**
- Label above the control (`text-sm font-medium`), then the control, then a hint or error tied with `aria-describedby`.
- Inputs and selects: one shape, `min-h-11 rounded-xl bg-white ring-1 ring-zinc-300 px-3 focus:ring-2 focus:ring-brand-600`. Pill-shaped inputs go.
- Fields are grouped in a Panel per `FormSection` with a title, laid out `grid gap-4 md:grid-cols-2`.
- On-off choices use a switch row (label and description on the left, switch on the right) instead of a bare checkbox with a long sentence.
- Long forms get a sticky footer with the primary action.

**Tabs and filters.**
- Page sections use `AppTabs` (underline).
- A mode or view switch uses a segmented control: `inline-flex rounded-full bg-zinc-100 p-1`, with the active item `bg-white shadow-sm ring-1 ring-black/5`.
- Filters sit in a `FilterBar`: search plus up to three selects on one line, a result count on the left and sort on the right.
- More than six options go behind a select or a "More" popover. No chip walls.
- Only one tab row per page.

**Colour, elevation, type.**
- Colour on data, not chrome. Brand-700 goes only on the primary action, the active tab and the progress fill. Brass is for earned things. `TILE` tones are for tool icons only.
- Elevation has three levels: the page, a Panel (a ring, no shadow), and a floating layer (menus, dialogs, toasts: `shadow-lg`).
- Type uses four sizes on an app screen: 28, 18, 15 and 13 px, with figures in `tabular-nums`. No tracked capitals and no monospace outside code.

**Motion in the app.** Under `html[data-frame=app]`, switch off `[data-word]` reveals, `lx-deal`, `lx-rise`, `data-tilt` and `lx-bob`. Keep `transition-colors` on hover, `active:scale-[0.97]` on press, progress tweens and the pass badge. This follows the `emil-design-eng` advice: motion should give feedback, not decorate.

## 3. Ranked backlog

Worst and most visited first. **[S]** means the item depends on the shared components in section 2. Effort: S under half a day, M a day or two, L three days or more.

| # | Page | Changes | Effort |
|---|---|---|---|
| 0 | **Foundation** | Build `AppPage`, `AppPageHeader`, `Panel`, `Callout`, `StatRow`, `ProgressBar`, `ProgressRing`, `List`/`ListRow`, `EmptyState`, `Field`, segmented control and `FilterBar`. Make `PageHero` render `AppPageHeader` in the app frame. Turn off marketing motion in the app frame. Fix the top-bar crumbs for reports, drill and settings and the resume/book rail placement in `src/lib/nav.ts`. Fix the "?" and avatar overlap. | L |
| 1 | /dashboard | Header: today's date and the role, no greeting line. One "Continue" hero Panel: the next lesson with a `ProgressRing` for the role, a `StageTrack` and one button. `StatRow` (streak, lessons, questions) with baselines, instead of the grey boxes. Shrink the 8 action tiles to a 4-up "Tools" row and move the rest to the rail. The drill card becomes a `ListRow` in a "Today" list (drill, week plan, flashcards due). Remove the closing paragraphs. [S] | M |
| 2 | /roadmap/[role] | Compact header: title, meta line, `ProgressRing` and the "Continue" button on the right. Fold "Who it is for" into a disclosure. Put progress and filters in one sticky bar above the map. Make the PDF download a header action, not a card. Show the next five as a `List` with status. Remove the empty "Make this my path" box. On a phone the main button must be above the fold. [S] | L |
| 3 | /paths | `AppPageHeader` without check-chips. Role cards get the existing art at reduced height, a `ProgressBar` if started, and meta as text instead of three chips. Mark the learner's role "Your path". [S] | S |
| 4 | /stop/[slug] (lesson) | Replace the dark band and sculpture with a light lesson header: crumbs, title, meta and a reading-progress ring. The lesson toolbar must not overlap the video (it does at 1280). The right "Watch & learn" column becomes one Panel. Keep the reading column. [S] | M |
| 5 | /practice | Header with the progress ("0 of 500 practised") as `StatRow`. Two big mode Panels (flashcards, quiz) with a count and an estimated time. Topics become one select or a horizontal scroller with counts, not 19 chips. Use the page width. [S] | M |
| 6 | /interview (questions) | Move the "Daily drill · My interviews" links into header actions. Use the `FilterBar`. Make the question list a `List` with level tags; selection is a surface step, not grey. The answer pane becomes a Panel with section labels in sentence case. [S] | M |
| 7 | /interview/simulator | Replace the marketing hero with `AppPageHeader` and keep the sample transcript as a small preview on the right. The setup form becomes `FormSection`s; "Tough interviewer" becomes a switch row. The consent copy moves into a `Callout`. Remove the blank band and the empty white card below the form (about 1,000 px of nothing at 1280). [S] | M |
| 8 | /ai (AI Studio) | Use a `Callout` (paused) for the banner. Each section gets a real heading (one is missing today). Tool cards become one compact card style: icon, name, a status tag and the whole card as the link, with no "You give / You get" rows. The six guides need their own thumbnails, or become a `List`. Turn the three trust boxes into one footnote line. [S] | M |
| 9 | /library | Replace tile-tabs plus underline tabs with one tab row (Videos, Courses, Glossary, Papers, Lessons). Use the `FilterBar`. Video cards: one height, the title always shown, and "Watch here" as an icon button on the thumbnail. [S] | M |
| 10 | /projects and /projects/[slug] | The list becomes a `List` with a difficulty tag, hours and status; the description drops to one line. On the detail page: a progress header, the steps as a checklist `List` (each row expands to its hint), the rubric as a compact table of strong and weak per criterion, and the submit form as a sticky `FormSection`. [S] | M |
| 11 | /plan | The week becomes a `List` with checkboxes and a `ProgressRing` in the header. Settings and reminder become one Panel. The interview-prep upsell becomes a `ListRow`. [S] | S |
| 12 | /interview/drill | Remove the tracked capitals. The streak strip becomes week dots with today marked. The two options become one segmented choice plus one primary button. Fix the crumb. | S |
| 13 | /jobs | Country becomes a segmented control and role a `List` (or a select on phones). The salary bands are good; label the range ends. Move the sources into a "Sources and check dates" disclosure (RM-6: keep the check date visible next to the figures). [S] | S |
| 14 | /certifications | Filter by provider and role with a `FilterBar`. Cards become a `List` with the price and check date in the trailing column. The free courses become a second tab instead of a link dump. [S] | M |
| 15 | /interview/reports, /settings, /sprint/me, /ai/resume, /ai/book | Proper `EmptyState`s with a preview: a sample report card, settings sections drawn disabled with a "Sign-ups paused" `Callout`, a skeleton for loading, a resume tool preview, and better copy for book ("No study sets yet"). Settings, once signed in, uses `FormSection`s. [S] | M |
| 16 | /switch, /sprint | /switch: an app header instead of the 64 px hero. Field rows stay; they are the best-built list here. /sprint: the five "week" cards become a `StageTrack`; field chips become a segmented grid; the disabled button needs a hint. Rewrite the Pro trial line for Pro users (the owner has already flagged it as confusing). [S] | S |
| 17 | /xplorables, /playground | /xplorables: section headings always visible (no word reveal), a topic `FilterBar`, and cards with a small live preview or thumbnail instead of identical text boxes. /playground: the warm-up list becomes a `List` in a Panel with a scroll area; the "Try this" yellow bar becomes an `info` `Callout`; the trust chips become one line. [S] | S |

Suggested order: item 0, then 1 to 4 in one batch (one PR, one production build, per the cost rule), then 5 to 10, then the rest.
