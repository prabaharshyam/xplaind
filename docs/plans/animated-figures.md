# Animated figures in lessons ("Watch it work"): plan

Status: approved by the owner on 2026-12-12 (English figure on translated pages until FG-4, a six-lesson pilot, auto-play). FG-1 and FG-2 built; the owner approved the pilot the same day and FG-3 put a figure in all 206 roadmap lessons. FG-4 (translated captions) pending.

## What the reference does (log2base2.com/ai-visualized, studied 2026-12-12)

The visual on the right of their page is one 45 KB SVG animated with plain CSS keyframes: no video, canvas,
Lottie or script. It loops every 24 seconds through three 8-second scenes, each labelled "FIG. 0n" with three
progress dots:

1. **How a chat assistant replies.** A question bubble, then the question split into token boxes, each with a
   number under it, an attention arc from "capital" to "Italy", a small neural network with signals moving
   through it, next-word probability bars filling (Rome 82%, Milan 9%, Paris 4%), and the reply with the
   chosen word in colour.
2. **How a network learns.** A photo goes in ("is it a mountain?"), the network guesses ("mountain: 31%,
   real answer: yes → error"), orange error dashes flow backwards, a weight label changes (0.42 → 0.47), a loss
   curve draws itself downwards, a Guess → Check → Adjust strip lights up in turn, and the guess ends at 97%.
3. **Build your own AI agent.** A code panel (agent.py) whose lines highlight one by one, kept in step with a
   Think → Act → Observe → Answer loop, a tool-call card (`search_flights(to="Rome")` → "3 flights found,
   cheapest $249"), and the final answer.

Their lesson thumbnails show the same style for single ideas, for example a forward pass worked by hand
(inputs, weights, `0.5×2 + 0×1.5 − 0.2 = 0.8`, a 69% output).

What makes it work: **every step is shown, with real numbers that change on screen**, several views kept in
step (code ↔ diagram, network ↔ chart), one idea per step, and it plays by itself.

What we do differently: it lives *inside* our lessons next to the text that explains it, the learner can
pause and step through it, it works at 360 px, it has captions and a text version for screen readers, and it
respects reduced motion. We draw our own scenes from each lesson's own worked example in our own look; we do
not copy their SVG, examples or layout (and their monospace "FIG." labels clash with our HD-3 rule).

## Options weighed

| Option | Cost | Scales to 231 lessons and 4 languages | Verdict |
|---|---|---|---|
| A. New lesson block: a figure written as a short YAML spec in the lesson file, drawn by one player from a kit of moving parts | ₹0 to run (runs in the browser) | Yes: content only, text is translatable | **Recommended** |
| B. Remotion animations rendered to video | Render time, Vercel Blob storage and bandwidth per view | Poorly: re-render for every fix and every language | No (we already have explainer videos for the long form) |
| C. A hand-written React component per figure | ₹0 | No: code change per lesson, breaks "editorial content is files" | Only for one-off showpieces |

## Design (option A)

### Authoring: a ```figure block in the lesson MDX

YAML inside the fence, validated by Zod in `content:validate`. Panels are the moving parts; steps say what
changes and carry a one-line caption. The draft example below shows the idea; the built syntax (`do:` maps a panel id to
its changes) is in the header of `src/lib/figure/figure.ts`, and content/stops/I3/agent-loop.mdx has a full figure.

```figure
title: One turn of the agent loop
takeaway: The model never books anything itself; it asks for a tool, reads the result and decides again.
numbers: illustrative        # or: real, with a source: line
panels:
  - id: code
    kind: code
    lang: python
    lines: |
      tools = [search_orders, refund]
      while not done:
          step = model.think(goal, history)
          result = run(step.tool, step.args)
          history.append(result)
  - id: loop
    kind: cycle
    nodes: [Think, Act, Observe, Answer]
  - id: call
    kind: card
steps:
  - caption: The agent starts with a goal and a list of tools.
    do: [{ highlight: code, lines: [1] }]
  - caption: The model thinks and picks a tool.
    do: [{ highlight: code, lines: [3] }, { activate: loop, node: Think }]
  - caption: Our code, not the model, runs the tool.
    do: [{ highlight: code, lines: [4] }, { activate: loop, node: Act }, { show: call, text: 'search_orders(id="A-1042")' }]
  # …
```

### The kit of moving parts (first version: 12)

`chat` (bubble that types), `tokens` (boxes with values and attention arcs), `vector` (a row or grid of numbers,
cells light up), `calc` (arithmetic written out line by line: `0.5×2 + 0×1.5 − 0.2 = 0.8`), `network` (layers
of neurons, signals forward, errors backward, a weight that changes), `bars` (probabilities that fill and
count up), `line` (a curve that draws itself, such as loss), `scatter` (2-D points, a query, nearest
neighbours, for embeddings and search), `code` (lines that highlight), `cycle` (a loop with the active
step lit), `pipeline` (boxes with a packet moving along, for RAG and inference), `card` (a tool call, a
result, a note). New kinds are added only when a lesson needs one.

Step actions: `show`, `hide`, `highlight`, `activate`, `set` (a number changes and counts to its new value),
`pulse` (signal along a path), `draw` (a line draws to a point), `arc`, `fill`.

### The player

- Plays by itself when the figure is half in view, pauses when it scrolls away or the tab is hidden.
- Controls: Play/Pause, Back, Next, Replay, and "Step 3 of 6" dots you can tap. 44 px targets, keyboard usable.
- The caption for the current step sits under the figure (polite live region, so screen readers hear it).
- "Read the steps" opens the whole step list as text: the figure's text alternative (WCAG 1.1.1, 2.2.2).
- Reduced motion: no auto-play, no tweening; each Next shows the finished step.
- Layout: panels in a two-column grid on desktop that restacks into one column at 360 px, like DG-1.
  Each panel draws its own small SVG, so text stays readable on a phone.
- Motion: opacity, transform and stroke-dashoffset only (composite-friendly), CSS transitions, no new
  dependency; GSAP is already installed if a part needs a timeline.
- Server-rendered at the final step so readers without JavaScript and search engines see the whole picture;
  in the browser it resets to step 1 before it comes into view.
- Our look: site fonts and colours, light and dark, one accent for "what changed in this step".

### Honesty and the PRD rules

- `numbers: illustrative` shows a small "Illustrative numbers" label; `numbers: real` needs a `source:`.
  (Same rule as Xplorables: made-up data is labelled.) Any price needs its check date (RM-6).
- No model calls (Release 1), nothing stored, no tracking, no account needed.
- Figure blocks do not count towards a lesson's word limits (same as DG-1 diagrams).

### Code shape

- `src/lib/figure/`: Zod schema, parser, and a pure `stateAt(figure, step)` reducer (no React, no DOM), with
  unit tests. `content:validate` runs both, so a step that points at token 9 of 7 fails the build.
- `src/components/figure/`: the player and one file per part.
- `lesson-view.tsx`: `language-figure` goes to the player, beside `flow` and the DG-1 kinds.
- Playwright: a figure plays, pauses, steps, and has no axe errors at 360 px.

## Rollout

| Phase | What | Lessons |
|---|---|---|
| FG-1 | Engine, 12 parts, validator, tests, accessibility | — |
| FG-2 | Pilot: 6 lessons, one figure each, preview link for the owner | how-llm-inference-works (a reply, token by token), tokens-and-context, embeddings (scatter + nearest), transformers-explained (attention worked out), neural-networks (forward pass by hand, then learning), agent-loop (code ↔ loop) |
| FG-3 | After the owner approves the look: the 40 DG-2 lessons (most roadmaps), then the rest in batches of about 40 | 1 to 2 figures each, drawn from each lesson's own worked example |
| FG-4 | Translations: captions and labels in ta, hi, tanglish, hinglish | Same lessons, same places |

## Cost

₹0 to run: figures are drawn in the learner's browser, with no video rendering, no Blob storage or
bandwidth and no API calls. The only spend is Vercel build minutes: one preview build per batch pull request
(engine + pilot together in one PR), and one production build per merge.

## Owner decisions (2026-12-12)

1. Translated pages show the English figure until FG-4.
2. A six-lesson pilot first.
3. Auto-play when in view. It stops at the last step rather than looping.
